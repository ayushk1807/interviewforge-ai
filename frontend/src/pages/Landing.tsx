import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useEffect } from 'react';
import './Landing.css';

const features = [
  { icon: '◈', title: 'AI Mock Interviews', desc: 'Practice with intelligent AI that adapts to your skill level and provides real-time feedback.', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
  { icon: '⟐', title: 'Code Lab', desc: 'Solve coding challenges with an integrated editor, test cases, and AI-powered code review.', gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
  { icon: '◉', title: 'Smart Analytics', desc: 'Track your progress with detailed performance metrics, trends, and personalized insights.', gradient: 'linear-gradient(135deg, #10b981, #06b6d4)' },
  { icon: '⬡', title: 'Multi-Round Prep', desc: 'Practice technical, behavioral, and HR rounds — all in one platform, all AI-powered.', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
];

const stats = [
  { value: '10K+', label: 'Practice Sessions' },
  { value: '95%', label: 'Success Rate' },
  { value: '50+', label: 'Interview Topics' },
  { value: '4.9★', label: 'User Rating' },
];

export default function Landing() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  return (
    <div className="landing">
      {/* Animated background elements */}
      <div className="landing-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div className="grid-overlay" />
      </div>

      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">
          <span className="logo-glyph">◆</span>
          <span>InterviewForge <b>AI</b></span>
        </div>
        <div className="landing-nav-links">
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Sign In</button>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          AI-Powered Interview Preparation
        </div>
        <h1 className="hero-title">
          Master Your Next<br />
          <span className="hero-gradient">Interview</span> With AI
        </h1>
        <p className="hero-subtitle">
          Practice mock interviews, solve coding challenges, and get instant AI feedback.
          Built for developers who refuse to leave success to chance.
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary btn-lg hero-cta" onClick={() => navigate('/register')}>
            Start Practicing Free
            <span className="cta-arrow">→</span>
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
        <div className="hero-glow" />
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-header">
          <span className="section-tag">Features</span>
          <h2>Everything You Need to <span className="hero-gradient">Succeed</span></h2>
          <p>A complete platform designed to transform your interview preparation.</p>
        </div>
        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="feature-icon" style={{ background: f.gradient }}>
                {f.icon}
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className="feature-shine" />
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="stats-bar">
          {stats.map((s, i) => (
            <div className="stat-item" key={i}>
              <span className="stat-value">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to Ace Your Interview?</h2>
          <p>Join thousands of developers who are already practicing smarter.</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
            Get Started — It's Free
          </button>
          <div className="cta-glow" />
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>© 2026 PrepMate AI. Built with ♥ .......</p>
      </footer>
    </div>
  );
}
