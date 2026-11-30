import { useState } from 'react';
import { Lock, Download, Eye, EyeOff } from 'lucide-react';
import api, { downloadBlobResponse } from '../services/api';

export default function EncryptFile() {
  const [file, setFile] = useState(null);
  const [secretKey, setSecretKey] = useState('');
  const [confirmSecretKey, setConfirmSecretKey] = useState('');
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showConfirmSecretKey, setShowConfirmSecretKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [savedFile, setSavedFile] = useState(null);
  const keyChecks = [
    secretKey.length >= 8,
    secretKey.length >= 12,
    /[a-z]/.test(secretKey),
    /[A-Z]/.test(secretKey),
    /\d/.test(secretKey),
    /[^A-Za-z0-9]/.test(secretKey),
  ];
  const keyStrengthScore = keyChecks.filter(Boolean).length;
  const keyStrength = keyStrengthScore >= 5 ? 'Strong' : keyStrengthScore >= 3 ? 'Medium' : 'Weak';

  const handleEncrypt = async (e) => {
    e.preventDefault();
    if (!file) return setMsg({ type: 'error', text: 'Please select a file first.' });
    if (secretKey !== confirmSecretKey) {
      return setMsg({ type: 'error', text: 'Encryption keys do not match.' });
    }
    setLoading(true);
    setMsg({ type: '', text: '' });
    setSavedFile(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('secretKey', secretKey);

      const { data } = await api.post('/files/encrypt', formData);
      setSavedFile(data.file);
      setMsg({ type: 'success', text: `Successfully encrypted "${file.name}" using AES-256-GCM!` });
      setSecretKey('');
      setConfirmSecretKey('');
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Encryption failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadEnc = async () => {
    const res = await api.get(`/files/download/${savedFile.id}`, { responseType: 'blob' });
    downloadBlobResponse(res, `${savedFile.originalName}.enc`);
  };

  return (
    <div>
      <div className="card">
        <h2><Lock size={20} /> Encrypt a File (AES-256-GCM)</h2>
        {msg.text && <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>{msg.text}</div>}

        <form onSubmit={handleEncrypt}>
          <div className="form-group">
            <label>Select File (PDF, Image, Text, Doc, Zip, etc.)</label>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} required />
          </div>
          <div className="form-group">
            <label>Secret Encryption Key (Remember this key to decrypt later!)</label>
            <div className="input-wrap">
              <input
                type={showSecretKey ? 'text' : 'password'}
                placeholder="Enter strong AES key (min 4 chars)"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                required
              />
              <button type="button" className="eye-btn" aria-label={showSecretKey ? 'Hide encryption key' : 'Show encryption key'} onClick={() => setShowSecretKey((visible) => !visible)}>
                {showSecretKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>Confirm Encryption Key</label>
            <div className="input-wrap">
              <input
                type={showConfirmSecretKey ? 'text' : 'password'}
                placeholder="Re-enter the same encryption key"
                value={confirmSecretKey}
                onChange={(e) => setConfirmSecretKey(e.target.value)}
                required
              />
              <button type="button" className="eye-btn" aria-label={showConfirmSecretKey ? 'Hide confirmation key' : 'Show confirmation key'} onClick={() => setShowConfirmSecretKey((visible) => !visible)}>
                {showConfirmSecretKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className={`key-strength strength-${secretKey ? keyStrength.toLowerCase() : 'empty'}`} aria-live="polite">
              <div className="key-strength-heading">
                <span>Key strength</span>
                <strong>{secretKey ? keyStrength : 'Not entered'}</strong>
              </div>
              <div className="key-strength-track" role="meter" aria-label="Encryption key strength" aria-valuemin="0" aria-valuemax="6" aria-valuenow={keyStrengthScore}>
                {keyChecks.map((_, index) => (
                  <span key={index} className={index < keyStrengthScore ? 'strength-segment active' : 'strength-segment'} />
                ))}
              </div>
              <small>Use 12+ characters with uppercase, lowercase, numbers, and symbols.</small>
            </div>
          </div>
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Encrypting...' : 'Encrypt & Save File'}
          </button>
        </form>

        {savedFile && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #334155' }}>
            <p style={{ marginBottom: 10, color: '#cbd5e1' }}>Encrypted file saved on server vault.</p>
            <button className="btn btn-success" onClick={handleDownloadEnc}>
              <Download size={16} /> Download Encrypted File (.enc)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}