import { NavLink } from 'react-router-dom';
import { Activity, Files, LayoutDashboard, Lock, Settings, ShieldCheck, ShieldAlert, Upload, Users } from 'lucide-react';

export default function Sidebar({ user }) {
  const isAdmin = user?.role === 'admin';

  return (
    <aside className="sidebar">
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
            <NavLink to="/admin" className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
              <ShieldAlert size={18} /> Admin Dashboard
            </NavLink>
          ) : (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={18} /> Overview
              </NavLink>
              <NavLink to="/my-files" className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Files size={18} /> Files
              </NavLink>
              <NavLink to="/encrypt" className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Upload size={18} /> Upload
              </NavLink>
              <span className="side-link side-link-disabled" aria-disabled="true"><Users size={18} /> Shared <span className="nav-soon">Soon</span></span>
              <NavLink to="/history" className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Activity size={18} /> Activity
              </NavLink>
              <span className="side-link side-link-disabled" aria-disabled="true"><Settings size={18} /> Settings <span className="nav-soon">Soon</span></span>
              <NavLink to="/decrypt" className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                <Lock size={18} /> Decrypt
              </NavLink>
            </>
          )}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="vault-status"><span className="status-dot" /> Vault protected</div>
        <div className="sidebar-user">
          <span className="avatar">{user?.email?.[0]?.toUpperCase() || 'U'}</span>
          <div className="sidebar-user-copy">
            <strong>{user?.email?.split('@')[0]}</strong>
            <span>{user?.email}</span>
          </div>
          <ShieldCheck className="user-shield" size={17} />
        </div>
      </div>
    </aside>
  );
}