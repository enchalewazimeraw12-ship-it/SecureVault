import { v4 as uuidv4 } from 'uuid';
import { db, useFirebase, readLocal, writeLocal } from '../services/firebaseService.js';

const normalizeEmail = (email) => email.trim().toLowerCase();

export const OtpResetModel = {
  async save({ email, otpHash, expiresAt, attempts = 0 }) {
    const normalizedEmail = normalizeEmail(email);
    const record = { email: normalizedEmail, otpHash, expiresAt, attempts };
    await OtpResetModel.deleteByEmail(normalizedEmail);

    if (useFirebase) {
      await db.collection('otp_resets').doc(uuidv4()).set(record);
      return record;
    }

    const data = readLocal();
    data.otpResets = data.otpResets || [];
    data.otpResets.push(record);
    writeLocal(data);
    return record;
  },

  async findByEmail(email) {
    const normalizedEmail = normalizeEmail(email);
    if (useFirebase) {
      const snap = await db.collection('otp_resets')
        .where('email', '==', normalizedEmail)
        .limit(1)
        .get();
      return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() };
    }

    return (readLocal().otpResets || []).find((record) => record.email === normalizedEmail) || null;
  },

  async incrementAttempts(email) {
    const normalizedEmail = normalizeEmail(email);
    if (useFirebase) {
      const snap = await db.collection('otp_resets')
        .where('email', '==', normalizedEmail)
        .limit(1)
        .get();
      if (snap.empty) return null;
      const doc = snap.docs[0];
      const attempts = Number(doc.data().attempts || 0) + 1;
      await doc.ref.update({ attempts });
      return attempts;
    }

    const data = readLocal();
    data.otpResets = data.otpResets || [];
    const record = data.otpResets.find((entry) => entry.email === normalizedEmail);
    if (!record) return null;
    record.attempts = Number(record.attempts || 0) + 1;
    writeLocal(data);
    return record.attempts;
  },

  async deleteByEmail(email) {
    const normalizedEmail = normalizeEmail(email);
    if (useFirebase) {
      const snap = await db.collection('otp_resets')
        .where('email', '==', normalizedEmail)
        .get();
      await Promise.all(snap.docs.map((doc) => doc.ref.delete()));
      return snap.size;
    }

    const data = readLocal();
    data.otpResets = data.otpResets || [];
    const remaining = data.otpResets.filter((record) => record.email !== normalizedEmail);
    const deletedCount = data.otpResets.length - remaining.length;
    if (deletedCount > 0) {
      data.otpResets = remaining;
      writeLocal(data);
    }
    return deletedCount;
  },
};
