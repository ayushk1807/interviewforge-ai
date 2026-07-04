import { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../api/axios';
import './Analytics.css';

interface StatItem {
  icon: string;
  label: string;
  value: string | number;
  desc?: string;
  gradient: string;
}

interface SkillData {
  skill: string;
  average: number;
  total: number;
}

interface LeaderboardUser {
  _id: string;
  name: string;
  avatar?: string;
  avgScore: number;
  totalInterviews: number;
  streak: number;
}

interface ScoreItem {
  _id: string;
  scores: {
    overall: number;
    technical: number;
    communication: number;
    problemSolving: number;
    confidence: number;
  };
  createdAt: string;
  sessionId?: {
    type: string;
    topic: string;
  };
}

export default function Analytics() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Data States
  const [stats, setStats] = useState({ totalSessions: 0, avgScore: 0, practiceTime: 0, streak: 0 });
  const [userProfile, setUserProfile] = useState({ name: '', targetRole: '', badges: [] });
  const [skills, setSkills] = useState<SkillData[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [scoreHistory, setScoreHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch dashboard summary
      const dashRes = await api.get('/analytics/dashboard');
      const { user, stats: dashboardStats, recentScores } = dashRes.data;
      setUserProfile(user || { name: '', targetRole: '', badges: [] });
      setStats(dashboardStats || { totalSessions: 0, avgScore: 0, practiceTime: 0, streak: 0 });

      // Transform score history for chart
      const chartScores = (recentScores || [])
        .map((s: ScoreItem) => ({
          date: new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: s.scores.overall,
          topic: s.sessionId?.topic || 'Interview',
        }))
        .reverse();
      setScoreHistory(chartScores);

      // Fetch skill breakdown
      const skillsRes = await api.get('/analytics/skills');
      setSkills(skillsRes.data || []);

      // Fetch leaderboard
      const lbRes = await api.get('/analytics/leaderboard');
      setLeaderboard(lbRes.data || []);

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load analytics metrics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="analytics-loading">
        <span className="spinner-lg" />
        <p>Crunching analytics metrics...</p>
      </div>
    );
  }

  const statCards: StatItem[] = [
    { icon: '🏆', label: 'Average Score', value: `${stats.avgScore}%`, desc: 'Across all rounds', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
    { icon: '⏱', label: 'Practice Time', value: `${stats.practiceTime} min`, desc: 'Total time in sessions', gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
    { icon: '🔥', label: 'Current Streak', value: `${stats.streak} Days`, desc: 'Keep the streak alive!', gradient: 'linear-gradient(135deg, #10b981, #06b6d4)' },
    { icon: '⚡', label: 'Total Sessions', value: stats.totalSessions, desc: 'Mock interviews completed', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
  ];

  return (
    <div className="analytics-page animate-fade-in">
      <div className="page-header">
        <h1>Analytics Dashboard</h1>
        <p>Monitor your performance, track key skill metrics, and compete on the global leaderboard.</p>
      </div>

      {error && <div className="setup-error">{error}</div>}

      {/* Grid of Key Stats */}
      <div className="stats-row-grid">
        {statCards.map((c, i) => (
          <div className="glass-card stat-metric-card" key={i}>
            <div className="metric-icon-wrap" style={{ background: c.gradient }}>
              {c.icon}
            </div>
            <div className="metric-details">
              <span>{c.label}</span>
              <h2>{c.value}</h2>
              <p>{c.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="charts-double-grid">
        {/* Performance Trend */}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3>Performance Trend</h3>
            <p>Score progression over the last 10 mock sessions</p>
          </div>
          <div className="chart-container">
            {scoreHistory.length === 0 ? (
              <div className="chart-empty">No score history. Complete an interview round to begin.</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={scoreHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" domain={[0, 100]} fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111118', border: '1px solid var(--border)' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    itemStyle={{ color: 'var(--primary-light)' }}
                  />
                  <Area type="monotone" dataKey="score" name="Overall Score" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Skill Proficiency */}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3>Skill Proficiency</h3>
            <p>Average score breakdown across core capabilities</p>
          </div>
          <div className="chart-container">
            {skills.length === 0 ? (
              <div className="chart-empty">No skill logs. Perform more interview types to gain analytics.</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={skills} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="skill" stroke="var(--text-muted)" fontSize={11} tickFormatter={(v) => v.charAt(0).toUpperCase() + v.slice(1)} />
                  <YAxis stroke="var(--text-muted)" domain={[0, 100]} fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111118', border: '1px solid var(--border)' }}
                    itemStyle={{ color: 'var(--accent-light)' }}
                  />
                  <Bar dataKey="average" name="Skill Average" fill="url(#barGradient)" radius={[4, 4, 0, 0]}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="bottom-double-grid">
        {/* Badges / Accomplishments */}
        <div className="glass-card badges-card">
          <h3>Achievements & Badges</h3>
          <p className="card-subtitle">Milestones earned through consistent prep work</p>
          
          <div className="badges-list-container">
            {userProfile.badges?.length === 0 ? (
              <div className="badges-empty-state">
                <div className="badge-placeholder-icon">🔒</div>
                <h4>Unlock Achievements</h4>
                <p>Complete daily practices and maintain streaks to unlock credentials.</p>
              </div>
            ) : (
              <div className="badges-flex-list">
                {userProfile.badges.map((badge: any, index) => (
                  <div className="badge-item-card" key={index}>
                    <span className="badge-visual">{badge.icon || '🎖'}</span>
                    <div className="badge-details">
                      <h4>{badge.name}</h4>
                      <p>{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Global Leaderboard */}
        <div className="glass-card leaderboard-card">
          <h3>Global Leaderboard</h3>
          <p className="card-subtitle">See where you stand among active developers</p>

          <div className="leaderboard-table-wrap">
            {leaderboard.length === 0 ? (
              <div className="leaderboard-empty">Leaderboard calculations pending...</div>
            ) : (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>User</th>
                    <th>Average Score</th>
                    <th>Sessions</th>
                    <th>Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((user, idx) => (
                    <tr key={user._id} className={user.name === userProfile.name ? 'highlighted-row' : ''}>
                      <td>
                        <span className={`rank-badge rank-${idx + 1}`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="leaderboard-user-cell">
                        <div className="lb-avatar">{user.name.charAt(0).toUpperCase()}</div>
                        <div className="lb-name-sec">
                          <strong>{user.name}</strong>
                          {user.name === userProfile.name && <span className="lb-you-tag">You</span>}
                        </div>
                      </td>
                      <td>{user.avgScore}%</td>
                      <td>{user.totalInterviews}</td>
                      <td>{user.streak > 0 ? `🔥 ${user.streak}` : '0'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
