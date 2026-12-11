import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, LayoutDashboard, Lock, Unlock,
  FolderLock, History, Sun, Moon, LogOut, ShieldAlert, Menu, X, Info,
  Settings as SettingsIcon,
} from 'lucide-react';
import { apiOrigin } from '../services/api';

export default function Sidebar({ user, setUser, theme, toggleTheme }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const closeSidebar = () => setIsOpen(false);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <>
      <header className={`mobile-header ${isOpen ? 'mobile-header-open' : ''}`}>
        <div className="mobile-brand">
          <div className="brand-icon"><ShieldCheck size={18} /></div>
          <span>SecureVault</span>
        </div>
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      {isOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}
      <aside id="primary-navigation" className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div>
        <div className="brand-box">
          <div className="brand-icon"><ShieldCheck size={20} /></div>
          <div>
            <div className="brand-title">SecureVault</div>
            <div className="brand-sub">{isAdmin ? 'ADMIN PORTAL' : 'AES-256-GCM'}</div>
          </div>
        </div>

        <nav className="side-nav">
          {isAdmin ? (
            <NavLink to="/admin" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
              <ShieldAlert size={18} /> Admin Dashboard
            </NavLink>
          ) : (
            <>
              <NavLink to="/dashboard" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={18} /> Dashboard
              </NavLink>
              <NavLink to="/encrypt" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Lock size={18} /> Encrypt File
              </NavLink>
              <NavLink to="/decrypt" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Unlock size={18} /> Decrypt File
              </NavLink>
              <NavLink to="/my-files" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <FolderLock size={18} /> My Files
              </NavLink>
              <NavLink to="/history" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <History size={18} /> History
              </NavLink>
              <NavLink to="/security-info" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Info size={18} /> Security Info
              </NavLink>
            </>
          )}
          <NavLink to="/settings" onClick={closeSidebar} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
            <SettingsIcon size={18} /> Settings
          </NavLink>
        </nav>
      </div>

      <div>
        <div className="side-info-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#16a34a', fontWeight: 600, marginBottom: 4 }}>
            <Lock size={14} /> {isAdmin ? 'Admin Control' : 'AES-256-GCM Vault'}
          </div>
          {isAdmin
            ? 'Manage registered users, encrypted vault stats, and audit logs.'
            : 'Files are encrypted with AES-256-GCM and stored safely in your vault.'}
        </div>

        <div className="side-footer">
          <button className="side-btn" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
          <button className="side-btn" onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
          <div className="sidebar-profile">
            <div className="sidebar-avatar">
              {user?.avatar ? <img src={`${apiOrigin}${user.avatar}`} alt="" /> : (user?.name || '?').trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
            </div>
            <div className="sidebar-profile-copy">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
        </div>
      </div>
      </aside>
    </>
  );
}