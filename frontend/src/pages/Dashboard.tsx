import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import './Dashboard.css';

interface Session {
  _id: string;
  type: string;
  topic: string;
  totalScore: number;
  status: string;
  createdAt: string;
}

const quickStartCards = [
  { type: 'technical', icon: '◈', title: 'Technical', desc: 'DSA, System Design, Language-specific', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
  { type: 'behavioral', icon: '⟡', title: 'Behavioral', desc: 'Leadership, teamwork, problem-solving', gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
  { type: 'hr', icon: '⬡', title: 'HR Round', desc: 'Salary, career goals, culture fit', gradient: 'linear-gradient(135deg, #10b981, #06b6d4)' },
  { type: 'coding', icon: '⟐', title: 'Code Lab', desc: 'Hands-on coding challenges & DSA', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)', route: '/coding' },
];

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [stats, setStats] = useState({ total: 0, avgScore: 0, streak: 0, best: 0 });

  useEffect(() => {
    api.get('/interview/history?limit=5').then(({ data }) => {
      setSessions(data.sessions || []);
      const completed = (data.sessions || []).filter((s: Session) => s.status === 'completed');
      const avg = completed.length > 0
        ? Math.round(completed.reduce((a: number, s: Session) => a + s.totalScore, 0) / completed.length)
        : 0;
      const best = completed.length > 0
        ? Math.max(...completed.map((s: Session) => s.totalScore))
        : 0;
      setStats({
        total: data.total || 0,
        avgScore: avg,
        streak: Math.min(completed.length, 7),
        best,
      });
    }).catch(() => { /* ignore */ });
  }, []);

  const handleQuickStart = (card: typeof quickStartCards[0]) => {
    if (card.route) { navigate(card.route); return; }
    navigate('/interview', { state: { category: card.type } });
  };

  const statCards = [
    { icon: '◈', label: 'Total Sessions', value: stats.total, color: 'purple' },
    { icon: '◉', label: 'Avg Score', value: `${stats.avgScore}%`, color: 'cyan' },
    { icon: '⟐', label: 'Day Streak', value: stats.streak, color: 'green' },
    { icon: '⬡', label: 'Best Score', value: `${stats.best}%`, color: 'orange' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dashboard animate-fade-in">
      {/* Welcome */}
      <div className="dash-welcome">
        <div>
          <h1 className="dash-greeting">{greeting}, <span className="hero-gradient">{user?.name?.split(' ')[0]}</span> 👋</h1>
          <p className="dash-subtitle">Ready to level up your interview game?</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/interview')}>
          Start Interview →
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div className="stat-card" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Start */}
      <div className="dash-section">
        <h2 className="dash-section-title">Quick Start</h2>
        <div className="quick-grid">
          {quickStartCards.map((card, i) => (
            <div
              className="quick-card"
              key={i}
              onClick={() => handleQuickStart(card)}
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className="quick-icon" style={{ background: card.gradient }}>
                {card.icon}
              </div>
              <div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
              <span className="quick-arrow">→</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="dash-section">
        <h2 className="dash-section-title">Recent Sessions</h2>
        {sessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">◈</div>
            <h3>No sessions yet</h3>
            <p>Start your first mock interview to see results here.</p>
            <button className="btn btn-primary" onClick={() => navigate('/interview')}>
              Start First Interview
            </button>
          </div>
        ) : (
          <div className="sessions-list">
            {sessions.map((s) => (
              <div className="session-row" key={s._id} onClick={() => navigate(`/interview/${s._id}`)}>
                <div className="session-type">
                  <span className={`badge badge-${s.type === 'technical' ? 'primary' : s.type === 'behavioral' ? 'accent' : 'warning'}`}>
                    {s.type}
                  </span>
                </div>
                <div className="session-topic">{s.topic}</div>
                <div className="session-score">
                  <div className="score-ring">
                    <svg viewBox="0 0 36 36">
                      <path
                        d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none" stroke="var(--border)" strokeWidth="3"
                      />
                      <path
                        d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none" stroke="var(--primary)" strokeWidth="3"
                        strokeDasharray={`${s.totalScore}, 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>{s.totalScore}%</span>
                  </div>
                </div>
                <div className="session-date">
                  {new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="session-status">
                  <span className={`badge badge-${s.status === 'completed' ? 'success' : 'warning'}`}>
                    {s.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
