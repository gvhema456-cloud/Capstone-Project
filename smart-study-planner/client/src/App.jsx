import { useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SessionForm from './pages/SessionForm.jsx';

function Protected({ children }) { const { token } = useAuth(); return token ? children : <Navigate to="/login" replace />; }
function Shell() {
  const { token, user, logout } = useAuth(); const location = useLocation(); const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAuth = ['/login', '/register'].includes(location.pathname);
  const active = location.pathname === '/new' || location.pathname.startsWith('/edit') ? 'new' : 'dashboard';
  if (isAuth) return <Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/></Routes>;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">S</div><div><strong>studyflow<span>.</span></strong><small>YOUR LEARNING SPACE</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <button className={`nav-link ${active === 'dashboard' ? 'selected' : ''}`} onClick={() => { navigate('/'); setMobileOpen(false); }}><span>▦</span> Overview</button>
      <button className={`nav-link ${active === 'new' ? 'selected' : ''}`} onClick={() => { navigate('/new'); setMobileOpen(false); }}><span>＋</span> Add a session</button>
      <div className="sidebar-bottom"><div className="quote-card"><span className="quote-icon">✦</span><p>Small steps every day lead to big results.</p><small>KEEP SHOWING UP</small></div><div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'S'}</div><div className="profile-copy"><strong>{user?.name || 'Student'}</strong><small>{user?.email || 'Your account'}</small></div><button className="logout" title="Log out" onClick={() => { logout(); navigate('/login'); }}>↗</button></div></div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}
    <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>☰</button><div className="breadcrumb">Workspace <span>/</span> <b>{active === 'new' ? 'New session' : 'Overview'}</b></div><div className="top-date"><span className="live-dot"/> YOUR PERSONAL STUDY SPACE</div></header>
      <Routes><Route path="/" element={<Protected><Dashboard/></Protected>}/><Route path="/new" element={<Protected><SessionForm/></Protected>}/><Route path="/edit/:id" element={<Protected><SessionForm/></Protected>}/><Route path="*" element={<Navigate to={token ? '/' : '/login'} replace/>}/></Routes>
    </main>
  </div>;
}
export default function App() { return <AuthProvider><Shell/></AuthProvider>; }
