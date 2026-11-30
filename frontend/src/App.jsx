import { cloneElement, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Moon, Search, Sun } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EncryptFile from './pages/EncryptFile';
import DecryptFile from './pages/DecryptFile';
import MyFiles from './pages/MyFiles';
import History from './pages/History';
import AdminDashboard from './pages/AdminDashboard';

function AppLayout({ children, user, setUser, theme, toggleTheme }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <Sidebar user={user} />
      <main className="main-area">
        <header className="topbar">
          {location.pathname === '/dashboard' ? (
            <label className="topbar-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search files..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search files"
              />
              <kbd>⌘ K</kbd>
            </label>
          ) : <div />}
          <div className="topbar-actions">
            <button type="button" className="theme-toggle" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
            </button>
            <div className="profile-menu-wrap">
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
              >
                <span className="avatar">{user?.email?.[0]?.toUpperCase() || 'U'}</span>
                <span className="profile-trigger-name">{user?.email?.split('@')[0]}</span>
                <ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-email">{user?.email}</div>
                  <button type="button" onClick={logout}><LogOut size={15} /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>
        {cloneElement(children, { searchQuery })}
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const homePath = !user ? '/login' : user.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={homePath} replace />} />
        <Route
          path="/login"
          element={user ? <Navigate to={homePath} replace /> : <Login setUser={setUser} theme={theme} toggleTheme={toggleTheme} />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to={homePath} replace /> : <Register setUser={setUser} theme={theme} toggleTheme={toggleTheme} />}
        />

        <Route path="/dashboard" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/encrypt" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><EncryptFile /></AppLayout></ProtectedRoute>} />
        <Route path="/decrypt" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><DecryptFile /></AppLayout></ProtectedRoute>} />
        <Route path="/my-files" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><MyFiles /></AppLayout></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><History /></AppLayout></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute user={user} adminOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><AdminDashboard /></AppLayout></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}