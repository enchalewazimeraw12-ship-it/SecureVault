import { v4 as uuidv4 } from 'uuid';
import { db, useFirebase, readLocal, writeLocal } from '../services/firebaseService.js';

const DAY_MS = 86400000;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const FIRESTORE_BATCH_SIZE = 500;
let lastCleanupAt = 0;
let cleanupPromise = null;

const deleteFirestoreDocs = async (docs) => {
  for (let i = 0; i < docs.length; i += FIRESTORE_BATCH_SIZE) {
    const batch = db.batch();
    docs.slice(i, i + FIRESTORE_BATCH_SIZE).forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }
};

const cleanupHistoryForRead = async () => {
  if (Date.now() - lastCleanupAt < CLEANUP_INTERVAL_MS) return;
  if (!cleanupPromise) {
    cleanupPromise = HistoryLogModel.cleanupOlderThan()
      .catch((err) => {
        console.warn('History retention cleanup failed:', err.message);
      })
      .finally(() => {
        lastCleanupAt = Date.now();
        cleanupPromise = null;
      });
  }
  await cleanupPromise;
};

export const HistoryLogModel = {
  async add({ userId, userEmail, action, fileName, status, details }) {
    const id = uuidv4();
    const log = {
      id,
      userId,
      userEmail,
      action,
      fileName,
      status,
      details,
      timestamp: new Date().toISOString(),
    };
    if (useFirebase) {
      await db.collection('history').doc(id).set(log);
      return log;
    }
    const data = readLocal();
    data.history.push(log);
    writeLocal(data);
    return log;
  },

  async cleanupOlderThan(days = 7) {
    if (!Number.isFinite(days) || days < 0) {
      throw new RangeError('History retention days must be a non-negative number.');
    }
    const cutoffTime = Date.now() - days * DAY_MS;
    const cutoff = new Date(cutoffTime).toISOString();
    if (useFirebase) {
      const snap = await db.collection('history').where('timestamp', '<', cutoff).get();
      await deleteFirestoreDocs(snap.docs);
      return snap.size;
    }

    const data = readLocal();
    const history = Array.isArray(data.history) ? data.history : [];
    const retainedHistory = history.filter((log) => {
      const timestamp = Date.parse(log.timestamp);
      return !Number.isFinite(timestamp) || timestamp >= cutoffTime;
    });
    const deletedCount = history.length - retainedHistory.length;
    if (deletedCount > 0) {
      data.history = retainedHistory;
      writeLocal(data);
    }
    return deletedCount;
  },

  async findByUser(userId) {
    await cleanupHistoryForRead();
    if (useFirebase) {
      const snap = await db.collection('history').where('userId', '==', userId).get();
      return snap.docs.map((d) => d.data()).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    }
    return (readLocal().history || [])
      .filter((h) => h.userId === userId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  async getAll() {
    await cleanupHistoryForRead();
    if (useFirebase) {
      const snap = await db.collection('history').get();
      return snap.docs.map((d) => d.data()).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    }
    return (readLocal().history || []).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  async deleteById(id, userId) {
    if (useFirebase) {
      const docRef = db.collection('history').doc(id);
      const doc = await docRef.get();
      if (!doc.exists || doc.data().userId !== userId) return false;
      await docRef.delete();
      return true;
    }

    const data = readLocal();
    const history = Array.isArray(data.history) ? data.history : [];
    const matchingLog = history.find((log) => log.id === id && log.userId === userId);
    if (!matchingLog) return false;
    data.history = history.filter((log) => log !== matchingLog);
    writeLocal(data);
    return true;
  },

  async clearByUser(userId) {
    if (useFirebase) {
      const snap = await db.collection('history').where('userId', '==', userId).get();
      await deleteFirestoreDocs(snap.docs);
      return snap.size;
    }

    const data = readLocal();
    const history = Array.isArray(data.history) ? data.history : [];
    const retainedHistory = history.filter((log) => log.userId !== userId);
    const deletedCount = history.length - retainedHistory.length;
    if (deletedCount > 0) {
      data.history = retainedHistory;
      writeLocal(data);
    }
    return deletedCount;
  },
};