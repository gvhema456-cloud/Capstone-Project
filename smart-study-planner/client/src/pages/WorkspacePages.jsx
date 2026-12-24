
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const dateKey = (value) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const todayKey = () => dateKey(new Date());

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

const formatTime = (value) => {
  if (!value) return '';
  const [h, m] = value.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit'
  });
};

function getState(session) {
  if (session.status === 'Completed') return 'Completed';

  const today = todayKey();
  const date = dateKey(session.studyDate);

  if (date < today) return 'Overdue';
  if (date > today) return 'Upcoming';

  const [h, m] = session.reminderTime.split(':').map(Number);
  const due = new Date();
  due.setHours(h, m, 0, 0);

  return new Date() >= due ? 'Due Now' : 'Upcoming';
}

function WorkspacePages({ page }) {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey());

  async function loadSessions() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API}/sessions`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load sessions.');
      }

      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, [token]);

  async function updateStatus(session) {
    try {
      const response = await fetch(`${API}/sessions/${session._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status: session.status === 'Completed' ? 'Pending' : 'Completed'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update session.');
      }

      setSessions(old =>
        old.map(item => item._id === session._id ? data : item)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteSession(id) {
    if (!window.confirm('Delete this study session?')) return;

    try {
      const response = await fetch(`${API}/sessions/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete session.');
      }

      setSessions(old => old.filter(item => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const sorted = useMemo(() => [...sessions].sort((a, b) =>
    new Date(a.studyDate) - new Date(b.studyDate) ||
    a.reminderTime.localeCompare(b.reminderTime)
  ), [sessions]);

  const completed = sessions.filter(s => s.status === 'Completed');
  const pending = sessions.filter(s => s.status !== 'Completed');
  const totalMinutes = completed.reduce((sum, s) => sum + Number(s.duration), 0);

  const todaySessions = sessions.filter(s => dateKey(s.studyDate) === todayKey());
  const todayCompleted = todaySessions.filter(s => s.status === 'Completed');

  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const weekly = completed.filter(s => {
    const d = new Date(s.studyDate);
    return d >= weekStart && d < weekEnd;
  });

  const monthCompleted = completed.filter(s => {
    const d = new Date(s.studyDate);
    return d.getMonth() === new Date().getMonth() &&
      d.getFullYear() === new Date().getFullYear();
  });

  const reminders = sorted
    .map(session => ({ ...session, reminderState: getState(session) }))
    .filter(session => session.reminderState !== 'Completed');

  const upcoming = reminders.filter(s => s.reminderState === 'Upcoming');
  const dueNow = reminders.filter(s => s.reminderState === 'Due Now');
  const overdue = reminders.filter(s => s.reminderState === 'Overdue');

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();

  const calendarDays = Array.from(
    { length: startOffset + daysInMonth },
    (_, index) => index < startOffset ? null : index - startOffset + 1
  );

  const selectedSessions = sessions.filter(s =>
    dateKey(s.studyDate) === selectedDate
  );

  const monthName = month.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });

  function sessionCard(session) {
    const state = getState(session);

    return (
      <div className="stat-card" key={session._id}>
        <div className="section-heading">
          <div>
            <h3>{session.subject}</h3>
            <p>{session.topic}</p>
          </div>
          <span className={`status ${state.toLowerCase().replace(' ', '-')}`}>
            {state}
          </span>
        </div>

        <p>📅 {formatDate(session.studyDate)}</p>
        <p>⏰ {formatTime(session.reminderTime)}</p>
        <p>⌛ {session.duration} minutes</p>

        <div className="session-actions">
          <button
            className="secondary-button"
            onClick={() => updateStatus(session)}
          >
            {session.status === 'Completed' ? 'Mark Pending' : 'Mark Complete'}
          </button>

          <button
            className="secondary-button"
            onClick={() => navigate(`/edit/${session._id}`)}
          >
            Edit
          </button>

          <button
            className="secondary-button"
            onClick={() => deleteSession(session._id)}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="page-content"><p>Loading your study sessions...</p></div>;
  }

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <span className="eyebrow teal-eyebrow">YOUR WORKSPACE</span>
          <h1>
            {page === 'sessions' && '📚 All Study Sessions'}
            {page === 'reminders' && '🔔 Your Reminders'}
            {page === 'calendar' && '📅 Study Calendar'}
            {page === 'progress' && '📊 Your Progress'}
          </h1>
          <p className="page-subtitle">
            {page === 'sessions' && 'Your complete study schedule.'}
            {page === 'reminders' && 'Stay on track with your study plans.'}
            {page === 'calendar' && 'See your study sessions by date.'}
            {page === 'progress' && 'Track your learning journey.'}
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate('/new')}
        >
          + Add Session
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {page === 'sessions' && (
        <>
          <div className="stats-grid">
            <div className="stat-card"><h3>{sessions.length}</h3><p>Total Sessions</p></div>
            <div className="stat-card"><h3>{completed.length}</h3><p>Completed</p></div>
            <div className="stat-card"><h3>{pending.length}</h3><p>Pending</p></div>
          </div>

          <div className="session-list">
            {sorted.length ? sorted.map(sessionCard) : <div className="stat-card">No sessions yet. Add your first session!</div>}
          </div>
        </>
      )}

      {page === 'reminders' && (
        <>
          <div className="stats-grid">
            <div className="stat-card"><h3>{upcoming.length}</h3><p>Upcoming</p></div>
            <div className="stat-card"><h3>{dueNow.length}</h3><p>Due Now</p></div>
            <div className="stat-card"><h3>{overdue.length}</h3><p>Overdue</p></div>
          </div>

          <div className="session-list">
            {reminders.length ? reminders.map(sessionCard) : <div className="stat-card">You're all caught up!</div>}
          </div>
        </>
      )}

      {page === 'calendar' && (
        <div className="stat-card calendar-card">
          <div className="section-heading">
            <button className="secondary-button" onClick={() =>
              setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
            }>←</button>

            <h2>{monthName}</h2>

            <button className="secondary-button" onClick={() =>
              setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }>→</button>
          </div>

          <div className="calendar-grid">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day =>
              <strong key={day}>{day}</strong>
            )}

            {calendarDays.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} />;

              const key = dateKey(new Date(
                month.getFullYear(),
                month.getMonth(),
                day
              ));

              const count = sessions.filter(s =>
                dateKey(s.studyDate) === key
              ).length;

              return (
                <button
                  key={key}
                  className={`calendar-day ${selectedDate === key ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(key)}
                >
                  <span>{day}</span>
                  {count > 0 && <small>{count} {count === 1 ? 'task' : 'tasks'}</small>}
                </button>
              );
            })}
          </div>

          <h3>Sessions on {formatDate(selectedDate)}</h3>

          <div className="session-list">
            {selectedSessions.length
              ? selectedSessions.map(sessionCard)
              : <p>No sessions scheduled for this date.</p>}
          </div>
        </div>
      )}

      {page === 'progress' && (
        <>
          <div className="stats-grid">
            <div className="stat-card"><h3>{completed.length}</h3><p>Total Completed</p></div>
            <div className="stat-card"><h3>{todayCompleted.length}</h3><p>Completed Today</p></div>
            <div className="stat-card"><h3>{totalMinutes}</h3><p>Total Minutes Studied</p></div>
          </div>

          <div className="stat-card">
            <h2>Study Activity</h2>
            <p>This week: <strong>{weekly.length}</strong> completed sessions</p>
            <p>This month: <strong>{monthCompleted.length}</strong> completed sessions</p>
            <p>Overall completion: <strong>
              {sessions.length ? Math.round(completed.length / sessions.length * 100) : 0}%
            </strong></p>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${sessions.length ? completed.length / sessions.length * 100 : 0}%`
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default WorkspacePages;
