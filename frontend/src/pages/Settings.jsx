import { useEffect, useState } from 'react';
import { Camera, Eye, EyeOff, KeyRound, UserRound } from 'lucide-react';
import api, { apiOrigin } from '../services/api';

const initialsFor = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';

export default function Settings({ user, setUser }) {
  const [name, setName] = useState(user?.name || '');
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const newPasswordRules = {
    length: passwords.newPassword.length >= 6,
    uppercase: /[A-Z]/.test(passwords.newPassword),
    lowercase: /[a-z]/.test(passwords.newPassword),
    number: /\d/.test(passwords.newPassword),
    special: /[^A-Za-z0-9]/.test(passwords.newPassword),
  };

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const currentAvatar = removePhoto ? '' : previewUrl || (user?.avatar ? `${apiOrigin}${user.avatar}` : '');

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    if (!name.trim()) {
      setProfileError('Full name is required.');
      return;
    }
    const formData = new FormData();
    formData.append('name', name.trim());
    if (photo) formData.append('avatar', photo);
    if (removePhoto) formData.append('removeAvatar', 'true');

    setProfileLoading(true);
    try {
      const { data } = await api.put('/auth/profile', formData);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setName(data.user.name);
      setPhoto(null);
      setPreviewUrl('');
      setRemovePhoto(false);
      setProfileSuccess(data.message);
    } catch (requestError) {
      setProfileError(requestError.response?.data?.message || 'Could not update your profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (!Object.values(newPasswordRules).every(Boolean)) {
      setPasswordError('New password must be at least 6 characters and include uppercase and lowercase letters, a number, and a symbol.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordLoading(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswordSuccess(data.message);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (requestError) {
      setPasswordError(requestError.response?.data?.message || 'Could not change your password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const toggleVisible = (field) => setVisiblePasswords((visible) => ({ ...visible, [field]: !visible[field] }));

  return (
    <div className="settings-page">
      <header className="settings-heading">
        <div className="hero-tag">ACCOUNT</div>
        <h1>Settings</h1>
        <p>Manage your profile and account security.</p>
      </header>

      <div className="settings-grid">
        <section className="card settings-card">
          <div className="settings-card-heading">
            <div className="settings-card-icon"><UserRound size={19} /></div>
            <div><h2>Profile settings</h2><p>Update your name and profile photo.</p></div>
          </div>
          {profileError && <div className="alert alert-error" role="alert">{profileError}</div>}
          {profileSuccess && <div className="alert alert-success" role="status">{profileSuccess}</div>}
          <form onSubmit={saveProfile}>
            <div className="profile-photo-row">
              <div className="settings-avatar">
                {currentAvatar ? <img src={currentAvatar} alt="Profile preview" /> : <span>{initialsFor(name)}</span>}
              </div>
              <div className="profile-photo-actions">
                <label className="btn btn-outline photo-picker" htmlFor="profile-photo"><Camera size={16} /> Choose photo</label>
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(event) => {
                    const selectedPhoto = event.target.files?.[0] || null;
                    setPhoto(selectedPhoto);
                    setPreviewUrl(selectedPhoto ? URL.createObjectURL(selectedPhoto) : '');
                    setRemovePhoto(false);
                    setProfileError('');
                    setProfileSuccess('');
                  }}
                />
                {(user?.avatar || photo) && !removePhoto && (
                  <button type="button" className="btn btn-outline" onClick={() => { setPhoto(null); setPreviewUrl(''); setRemovePhoto(Boolean(user?.avatar)); }}>
                    Remove photo
                  </button>
                )}
                {removePhoto && (
                  <button type="button" className="btn btn-outline" onClick={() => setRemovePhoto(false)}>Undo removal</button>
                )}
                <span className="settings-hint">JPEG, PNG, WebP, or GIF. Maximum 2 MB.</span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="settings-name">Full name</label>
              <input id="settings-name" type="text" autoComplete="name" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} required />
            </div>
            <div className="settings-details">
              <div><span>Email</span><strong>{user?.email}</strong></div>
              <div><span>Role</span><strong>{user?.role}</strong></div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={profileLoading}>
              {profileLoading ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </section>

        <section className="card settings-card">
          <div className="settings-card-heading">
            <div className="settings-card-icon"><KeyRound size={19} /></div>
            <div><h2>Change password</h2><p>Use 6+ characters with uppercase, lowercase, a number, and a symbol.</p></div>
          </div>
          {passwordError && <div className="alert alert-error" role="alert">{passwordError}</div>}
          {passwordSuccess && <div className="alert alert-success" role="status">{passwordSuccess}</div>}
          <form onSubmit={changePassword}>
            {[
              ['currentPassword', 'Current password', 'current-password'],
              ['newPassword', 'New password', 'new-password'],
              ['confirmPassword', 'Confirm new password', 'new-password'],
            ].map(([field, label, autoComplete]) => (
              <div className="form-group" key={field}>
                <label htmlFor={`settings-${field}`}>{label}</label>
                <div className="input-wrap">
                  <input
                    id={`settings-${field}`}
                    type={visiblePasswords[field] ? 'text' : 'password'}
                    autoComplete={autoComplete}
                    minLength={field === 'currentPassword' ? undefined : 6}
                    required
                    value={passwords[field]}
                    onChange={(event) => setPasswords((values) => ({ ...values, [field]: event.target.value }))}
                  />
                  <button type="button" className="eye-btn" aria-label={visiblePasswords[field] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} onClick={() => toggleVisible(field)}>
                    {visiblePasswords[field] ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {field === 'newPassword' && passwords.newPassword && (
                  <div className="password-rules">
                    <span className={newPasswordRules.length ? 'rule-valid' : ''}>6+ characters</span>
                    <span className={newPasswordRules.uppercase ? 'rule-valid' : ''}>Uppercase</span>
                    <span className={newPasswordRules.lowercase ? 'rule-valid' : ''}>Lowercase</span>
                    <span className={newPasswordRules.number ? 'rule-valid' : ''}>Number</span>
                    <span className={newPasswordRules.special ? 'rule-valid' : ''}>Symbol</span>
                  </div>
                )}
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={passwordLoading}>
              {passwordLoading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}