import WorkspacePages from './pages/WorkspacePages.jsx';
import React, { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SessionForm from './pages/SessionForm.jsx';

function Protected({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

function ExtraPage({ page }) {
  const { user } = useAuth();

  const content = {
    progress: {
      title: 'Your Progress',
      subtitle: 'Track your learning journey and celebrate your achievements.',
      icon: '📊'
    },
    calendar: {
      title: 'Study Calendar',
      subtitle: 'View your scheduled study sessions and upcoming plans.',
      icon: '📅'
    },
    reminders: {
      title: 'Your Reminders',
      subtitle: 'Keep track of upcoming, due and overdue study sessions.',
      icon: '🔔'
    },
    sessions: {
      title: 'All Study Sessions',
      subtitle: 'Your complete study schedule, including future sessions.',
      icon: '📚'
    },
    profile: {
      title: 'My Profile',
      subtitle: 'Your personal StudyFlow account.',
      icon: '👤'
    }
  };

  const item = content[page];

  if (page === 'profile') {
    return (
      <div className="page-content">
        <div className="section-heading">
          <div>
            <span className="eyebrow teal-eyebrow">ACCOUNT</span>
            <h2>My Profile</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="avatar">
            {user?.name?.[0]?.toUpperCase() || 'S'}
          </div>
          <h2>{user?.name || 'Student'}</h2>
          <p>{user?.email || 'No email available'}</p>
          <p>StudyFlow member</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <span className="eyebrow teal-eyebrow">YOUR WORKSPACE</span>
          <h1>{item.icon} {item.title}</h1>
          <p className="page-subtitle">{item.subtitle}</p>
        </div>
      </div>

      <div className="stat-card">
        <h2>{item.title}</h2>
        <p>This section is ready for its features.</p>
        <p>We'll connect it to your study sessions next.</p>
      </div>
    </div>
  );
}

function Shell() {
  const { token, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('studyflow_theme') === 'dark'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('studyflow_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const isAuth = ['/login', '/register'].includes(location.pathname);

  const pages = {
    '/': 'Dashboard',
    '/progress': 'Progress',
    '/calendar': 'Calendar',
    '/reminders': 'Reminders',
    '/sessions': 'All Sessions',
    '/profile': 'My Profile',
    '/new': 'New Session'
  };

  const currentPage =
    location.pathname.startsWith('/edit/')
      ? 'Edit Session'
      : pages[location.pathname] || 'Dashboard';

  function go(path) {
    navigate(path);
    setMobileOpen(false);
  }

  if (isAuth) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <strong>studyflow<span>.</span></strong>
            <small>YOUR LEARNING SPACE</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        {[
          ['/', '▦', 'Dashboard'],
          ['/progress', '◷', 'Progress'],
          ['/calendar', '▦', 'Calendar'],
          ['/sessions', '📚', 'All Sessions'],
          ['/reminders', '♧', 'Reminders']
        ].map(([path, icon, label]) => (
          <button
            key={path}
            className={`nav-link ${
              location.pathname === path ? 'selected' : ''
            }`}
            onClick={() => go(path)}
          >
            <span>{icon}</span> {label}
          </button>
        ))}

        <button
          className={`nav-link ${
            location.pathname === '/profile' ? 'selected' : ''
          }`}
          onClick={() => go('/profile')}
        >
          <span>👤</span> My Profile
        </button>

        <button
          className="nav-link"
          onClick={() => setDarkMode(old => !old)}
        >
          <span>{darkMode ? '☀' : '☾'}</span>
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>

        <div className="sidebar-bottom">
          <div className="quote-card">
            <span className="quote-icon">✦</span>
            <p>Small steps every day lead to big results.</p>
            <small>KEEP SHOWING UP</small>
          </div>

          <div className="profile">
            <div className="avatar">
              {user?.name?.[0]?.toUpperCase() || 'S'}
            </div>

            <div
              className="profile-copy"
              onClick={() => go('/profile')}
              style={{ cursor: 'pointer' }}
            >
              <strong>{user?.name || 'Student'}</strong>
              <small>{user?.email || 'Your account'}</small>
            </div>

            <button
              className="logout"
              title="Log out"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              ↗
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(old => !old)}
          >
            ☰
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span>
            <b>{currentPage}</b>
          </div>

          <div className="top-date">
            <span className="live-dot" />
            YOUR PERSONAL STUDY SPACE
          </div>
        </header>

        <Routes>
          <Route path="/" element={
            <Protected><Dashboard /></Protected>
          } />

          <Route path="/new" element={
            <Protected><SessionForm /></Protected>
          } />

          <Route path="/edit/:id" element={
            <Protected><SessionForm /></Protected>
          } />

          <Route path="/progress" element={
  <Protected><WorkspacePages page="progress" /></Protected>
} />

<Route path="/calendar" element={
  <Protected><WorkspacePages page="calendar" /></Protected>
} />

<Route path="/reminders" element={
  <Protected><WorkspacePages page="reminders" /></Protected>
} />

<Route path="/sessions" element={
  <Protected><WorkspacePages page="sessions" /></Protected>
} />

          <Route path="/profile" element={
            <Protected><ExtraPage page="profile" /></Protected>
          } />

          <Route path="*" element={
            <Navigate to={token ? '/' : '/login'} replace />
          } />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
