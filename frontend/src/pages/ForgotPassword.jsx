import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Moon, ShieldCheck, Sun } from 'lucide-react';
import api from '../services/api';

export default function ForgotPassword({ theme, toggleTheme }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!success) return undefined;
    const timeout = setTimeout(() => navigate('/login', { replace: true }), 1800);
    return () => clearTimeout(timeout);
  }, [success, navigate]);

  const requestOtp = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setStep(2);
      setNotice(data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not request a password reset.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { email, otp, newPassword });
      setNotice(data.message);
      setSuccess(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not reset your password.');
    } finally {
      setLoading(false);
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
          <div className="auth-brand">
            <div className="brand-icon"><ShieldCheck size={18} /></div>
            SecureVault
          </div>
          <button type="button" className="btn btn-outline" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
        </div>

        <div className="auth-form-wrap">
          <h1 className="auth-title">Reset your password</h1>
          <p className="auth-sub">
            {step === 1 ? 'Enter your account email to receive a reset code.' : `Enter the code sent to ${email}.`}
          </p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {notice && <div className="alert alert-success" role="status">{notice}</div>}

          {step === 1 ? (
            <form onSubmit={requestOtp}>
              <div className="form-group">
                <label htmlFor="reset-email">Email</label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={loading}>
                {loading ? 'Sending code...' : 'Send reset code'}
              </button>
            </form>
          ) : (
            <form onSubmit={resetPassword}>
              <div className="form-group">
                <label htmlFor="reset-otp">6-digit OTP</label>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="new-password">New password</label>
                <div className="input-wrap">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                  <button type="button" className="eye-btn" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="confirm-new-password">Confirm new password</label>
                <div className="input-wrap">
                  <input
                    id="confirm-new-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                  <button type="button" className="eye-btn" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'} onClick={() => setShowConfirmPassword((visible) => !visible)}>
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={loading || success}>
                {loading ? 'Resetting password...' : 'Reset password'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
                onClick={() => {
                  setStep(1);
                  setError('');
                  setNotice('');
                }}
              >
                Use a different email
              </button>
            </form>
          )}

          <p className="auth-back-link"><Link to="/login">Back to sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
