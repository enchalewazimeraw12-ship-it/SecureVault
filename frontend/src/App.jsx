import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import EncryptFile from './pages/EncryptFile';
import DecryptFile from './pages/DecryptFile';
import MyFiles from './pages/MyFiles';
import History from './pages/History';
import AdminDashboard from './pages/AdminDashboard';
import SecurityInfo from './pages/SecurityInfo';
import Settings from './pages/Settings';

function AppLayout({ children, user, setUser, theme, toggleTheme }) {
  return (
    <div className="app-shell">
      <Sidebar user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme} />
      <main className="main-area">{children}</main>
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
        <Route
          path="/forgot-password"
          element={<ForgotPassword theme={theme} toggleTheme={toggleTheme} />}
        />

        <Route path="/dashboard" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/encrypt" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><EncryptFile /></AppLayout></ProtectedRoute>} />
        <Route path="/decrypt" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><DecryptFile /></AppLayout></ProtectedRoute>} />
        <Route path="/my-files" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><MyFiles /></AppLayout></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><History /></AppLayout></ProtectedRoute>} />
        <Route path="/security-info" element={<ProtectedRoute user={user} userOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><SecurityInfo /></AppLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute user={user}><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><Settings user={user} setUser={setUser} /></AppLayout></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute user={user} adminOnly><AppLayout user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}><AdminDashboard /></AppLayout></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}