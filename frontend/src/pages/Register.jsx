import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Sun, Moon, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

export default function Register({ setUser, theme, toggleTheme }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const passwordRules = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
    special: /[^A-Za-z0-9]/.test(form.password),
  };

  const isPasswordValid = Object.values(passwordRules).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const namePattern = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    if (!namePattern.test(form.name.trim())) {
      return setError('Name must contain only letters and spaces.');
    }

    const gmailPattern = /^[A-Za-z0-9._%+-]+@gmail\.com$/i;
    if (!gmailPattern.test(form.email.trim())) {
      return setError('Email must be a valid Gmail address ending in @gmail.com.');
    }

    if (!isPasswordValid) {
      return setError('Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }
    try {
      await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      navigate('/login', { state: { message: 'Account created successfully. Please sign in.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-visual">
        <img src="/auth-bg.jpg" alt="SecureVault AES Security" />
        <div className="auth-visual-overlay">
          <div className="auth-visual-copy">
            <span className="auth-visual-badge">SECUREVAULT</span>
            <h2>AES-256-GCM Security</h2>
            <p>Strong, authenticated encryption keeps your files protected.</p>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <div className="brand-icon" style={{ width: 32, height: 32 }}><ShieldCheck size={18} /></div>
            SecureVault
          </div>
          <button type="button" className="btn btn-outline" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
        </div>

        <div className="auth-form-wrap">
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-sub">Start encrypting files in seconds.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="input-wrap">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.password && (
                <div className="password-rules">
                  <span className={passwordRules.length ? 'rule-valid' : ''}>8+ characters</span>
                  <span className={passwordRules.uppercase ? 'rule-valid' : ''}>Uppercase</span>
                  <span className={passwordRules.lowercase ? 'rule-valid' : ''}>Lowercase</span>
                  <span className={passwordRules.number ? 'rule-valid' : ''}>Number</span>
                  <span className={passwordRules.special ? 'rule-valid' : ''}>Special character</span>
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Confirm password</label>
              <div className="input-wrap">
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                />
                <button type="button" className="eye-btn" onClick={() => setShowConfirmPw(!showConfirmPw)}>
                  {showConfirmPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
              Create account
            </button>
            {error && <div className="alert alert-error" style={{ marginTop: 10 }}>{error}</div>}
          </form>

          <p style={{ marginTop: 18, fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}