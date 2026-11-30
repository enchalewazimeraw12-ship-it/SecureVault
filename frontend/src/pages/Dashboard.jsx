import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive, ArrowDownToLine, ArrowRight, Check, Clock3, File, FileImage, FileSpreadsheet,
  FileText, Film, LockKeyhole, MoreHorizontal, Plus, Search, Share2, ShieldCheck, Trash2,
  UploadCloud, X
} from 'lucide-react';
import api, { downloadBlobResponse } from '../services/api';

const formatBytes = (bytes = 0) => {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index ? 1 : 0)} ${units[index]}`;
};

const fileIcon = (name = '') => {
  const extension = name.split('.').pop()?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return FileImage;
  if (['xls', 'xlsx', 'csv'].includes(extension)) return FileSpreadsheet;
  if (['mp4', 'mov', 'avi'].includes(extension)) return Film;
  if (['zip', 'rar', '7z'].includes(extension)) return Archive;
  if (['pdf', 'doc', 'docx', 'txt'].includes(extension)) return FileText;
  return File;
};

export default function Dashboard({ searchQuery = '' }) {
  const [files, setFiles] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [secretKey, setSecretKey] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState('');
  const [now] = useState(() => Date.now());

  const loadData = async () => {
    try {
      const [fileResponse, historyResponse] = await Promise.all([
        api.get('/files/my-files'),
        api.get('/files/history'),
      ]);
      setFiles(fileResponse.data.files || []);
      setHistory(historyResponse.data.history || []);
    } catch {
      setToast('Could not load your vault right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/files/my-files'), api.get('/files/history')])
      .then(([fileResponse, historyResponse]) => {
        if (!active) return;
        setFiles(fileResponse.data.files || []);
        setHistory(historyResponse.data.history || []);
      })
      .catch(() => {
        if (active) setToast('Could not load your vault right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(''), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredFiles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return query ? files.filter((file) => file.originalName.toLowerCase().includes(query)) : files;
  }, [files, searchQuery]);
  const storageUsed = files.reduce((total, file) => total + (Number(file.encryptedSize) || 0), 0);
  const recentUploads = files.filter((file) => now - new Date(file.createdAt).getTime() < 7 * 86400000).length;
  const encryptedFiles = files.length;
  const storageProgress = Math.min(100, (storageUsed / (1024 ** 3)) * 100);

  const chooseFile = (file) => {
    if (file) setSelectedFile(file);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) return setToast('Choose a file to encrypt first.');
    if (secretKey.length < 4) return setToast('Your encryption key must be at least 4 characters.');
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('secretKey', secretKey);
    setUploading(true);
    setProgress(0);
    try {
      await api.post('/files/encrypt', formData, {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) setProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
        },
      });
      setSelectedFile(null);
      setSecretKey('');
      setToast('File encrypted and added to your vault.');
      await loadData();
    } catch (error) {
      setToast(error.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const downloadFile = async (file) => {
    try {
      const response = await api.get(`/files/download/${file.id}`, { responseType: 'blob' });
      downloadBlobResponse(response, `${file.originalName}.enc`);
      setToast('Encrypted file downloaded.');
    } catch {
      setToast('Download failed. Please try again.');
    }
  };

  const deleteFile = async (file) => {
    if (!window.confirm(`Delete "${file.originalName}" from your vault?`)) return;
    try {
      await api.delete(`/files/${file.id}`);
      setFiles((currentFiles) => currentFiles.filter((entry) => entry.id !== file.id));
      setToast('File deleted from your vault.');
    } catch {
      setToast('Could not delete this file.');
    }
  };

  const shareFile = () => setToast('File sharing is not available yet.');
  const stats = [
    { label: 'Total files', value: files.length, icon: FileText, tone: 'blue', note: 'In your vault' },
    { label: 'Storage used', value: formatBytes(storageUsed), icon: Archive, tone: 'teal', note: '1 GB display scale', progress: storageProgress },
    { label: 'Encrypted files', value: encryptedFiles, icon: LockKeyhole, tone: 'green', note: 'AES-256-GCM protected' },
    { label: 'Recent uploads', value: recentUploads, icon: Clock3, tone: 'amber', note: 'Added in the last 7 days' },
  ];

  return (
    <div className="dashboard-page">
      {toast && <div className="toast-message" role="status"><Check size={17} />{toast}<button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={15} /></button></div>}
      <section className="dashboard-heading">
        <div>
          <div className="eyebrow"><ShieldCheck size={14} /> PRIVATE FILE VAULT</div>
          <h1>Your vault</h1>
          <p>Manage your encrypted files and keep everything in one secure place.</p>
        </div>
        <Link to="/decrypt" className="btn btn-outline dashboard-decrypt"><LockKeyhole size={16} /> Decrypt a file</Link>
      </section>

      <section className="dashboard-stats" aria-label="Vault statistics">
        {stats.map(({ label, value, icon: Icon, tone, note, progress: bar }) => (
          <article className="dashboard-stat" key={label}>
            <div className="stat-topline"><span className={`stat-icon ${tone}`}><Icon size={18} /></span><MoreHorizontal size={18} className="muted-icon" /></div>
            {loading ? <div className="skeleton stat-skeleton" /> : <div className="dashboard-stat-value">{value}</div>}
            <div className="dashboard-stat-label">{label}</div>
            {label === 'Storage used' && <div className="storage-meter"><span style={{ width: `${bar}%` }} /></div>}
            <div className="dashboard-stat-note">{note}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-content-grid">
        <article className={`upload-panel ${dragging ? 'is-dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files[0]); }}>
          <div className="upload-panel-heading"><div><h2>Upload a file</h2><p>Encrypt it before it enters your vault.</p></div><span className="upload-shield"><ShieldCheck size={19} /></span></div>
          <label className="dropzone">
            <input type="file" onChange={(event) => chooseFile(event.target.files?.[0])} />
            <span className="upload-cloud"><UploadCloud size={23} /></span>
            <strong>{selectedFile ? selectedFile.name : 'Drop a file here, or browse'}</strong>
            <span>{selectedFile ? formatBytes(selectedFile.size) : 'Your file is encrypted with AES-256-GCM'}</span>
          </label>
          {selectedFile && (
            <form className="quick-upload-form" onSubmit={handleUpload}>
              <input type="password" value={secretKey} onChange={(event) => setSecretKey(event.target.value)} placeholder="Encryption key (4+ characters)" aria-label="Encryption key" minLength={4} required />
              <button type="submit" className="btn btn-primary" disabled={uploading}>{uploading ? 'Encrypting...' : <><Plus size={16} /> Encrypt & save</>}</button>
              {uploading && <div className="upload-progress" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }} /></div>}
            </form>
          )}
          {!selectedFile && <Link to="/encrypt" className="upload-browse-link">Use the full encryption form <ArrowRight size={14} /></Link>}
        </article>

        <article className="activity-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest changes in your vault</p></div><Link to="/history" aria-label="View activity"><ArrowRight size={18} /></Link></div>
          {loading ? <div className="activity-skeletons"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div> : history.slice(0, 4).length ? (
            <div className="activity-list">{history.slice(0, 4).map((entry, index) => <div className="activity-row" key={`${entry.action}-${entry.fileName}-${index}`}><span className="activity-marker"><Check size={13} /></span><div><strong>{entry.action === 'ENCRYPT' ? 'File encrypted' : entry.action === 'DELETE' ? 'File deleted' : 'File decrypted'}</strong><span>{entry.fileName}</span></div><time>{entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : entry.status}</time></div>)}</div>
          ) : <div className="activity-empty">Your file activity will appear here.</div>}
          <Link className="activity-link" to="/history">View all activity <ArrowRight size={14} /></Link>
        </article>
      </section>

      <section className="files-panel">
        <div className="panel-heading files-heading"><div><h2>Your files</h2><p>{loading ? 'Loading your vault...' : `${files.length} ${files.length === 1 ? 'file' : 'files'} stored securely`}</p></div><Link to="/my-files" className="view-all-link">View all <ArrowRight size={15} /></Link></div>
        {loading ? <div className="file-skeleton-list">{[1, 2, 3].map((item) => <div className="file-skeleton-row" key={item}><span className="skeleton file-skeleton-icon" /><span className="skeleton file-skeleton-name" /><span className="skeleton file-skeleton-meta" /><span className="skeleton file-skeleton-meta" /></div>)}</div> : filteredFiles.length ? (
          <div className="file-table-scroll"><table className="vault-file-table"><thead><tr><th>Name</th><th>Size</th><th>Added</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {filteredFiles.slice(0, 6).map((file) => {
              const Icon = fileIcon(file.originalName);
              return <tr key={file.id}><td><div className="file-name-cell"><span className="file-type-icon"><Icon size={18} /></span><span><strong>{file.originalName}</strong><small>{file.algorithm || 'Encrypted file'}</small></span></div></td><td>{formatBytes(file.encryptedSize)}</td><td>{file.createdAt ? new Date(file.createdAt).toLocaleDateString() : '—'}</td><td><span className="encrypted-status"><span /> Encrypted</span></td><td><div className="file-actions"><button onClick={() => downloadFile(file)} title="Download encrypted file" aria-label={`Download ${file.originalName}`}><ArrowDownToLine size={16} /></button><button onClick={shareFile} title="Share file" aria-label={`Share ${file.originalName}`}><Share2 size={16} /></button><button onClick={() => deleteFile(file)} title="Delete file" aria-label={`Delete ${file.originalName}`}><Trash2 size={16} /></button></div></td></tr>;
            })}
          </tbody></table></div>
        ) : <div className="files-empty"><span className="empty-file-icon"><Search size={22} /></span><h3>{searchQuery ? 'No matching files' : 'Your vault is ready'}</h3><p>{searchQuery ? 'Try another file name.' : 'Upload your first file to see it here, protected with AES-256-GCM.'}</p>{!searchQuery && <Link to="/encrypt" className="btn btn-primary"><Plus size={16} /> Upload your first file</Link>}</div>}
      </section>
      <div className="dashboard-footnote"><ShieldCheck size={15} /> Files are encrypted before they are stored.</div>
    </div>
  );
}