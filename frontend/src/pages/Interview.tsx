import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import './Interview.css';

const PRESETS = {
  technical: ['React & Frontend', 'Node.js & Backend', 'System Design', 'JavaScript/TypeScript', 'Python & Algorithms', 'Data Structures & OOP'],
  behavioral: ['Leadership & Project Management', 'Conflict Resolution', 'Teamwork & Collaboration', 'Handling Failure', 'Adaptability & Growth'],
  hr: ['Company Culture Fit', 'Career Progression', 'Salary Negotiation', 'Workplace Ethics', 'Strengths & Weaknesses'],
};

export default function Interview() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialCategory = location.state?.category || 'technical';

  const [type, setType] = useState<string>(initialCategory);
  const [topic, setTopic] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('medium');
  const [mode, setMode] = useState<string>('text');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const selectedTopic = topic || PRESETS[type as keyof typeof PRESETS]?.[0] || 'General';
      const { data } = await api.post('/interview/start', {
        type,
        mode,
        topic: selectedTopic,
        difficulty,
      });
      navigate(`/interview/${data._id}`);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to start interview session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePresetSelect = (preset: string) => {
    setTopic(preset);
  };

  return (
    <div className="interview-setup-page animate-fade-in">
      <div className="page-header">
        <h1>Configure AI Interview</h1>
        <p>Tailor your session with specialized settings. Our AI will craft customized questions based on your selections.</p>
      </div>

      <div className="setup-container">
        <form onSubmit={handleSubmit} className="setup-form glass-card">
          {error && (
            <div className="setup-error">
              <span>⚠</span> {error}
            </div>
          )}

          {/* Step 1: Category */}
          <div className="setup-section">
            <h3 className="section-title"><span className="section-num">01</span> Select Interview Category</h3>
            <div className="category-grid">
              <div 
                className={`category-option ${type === 'technical' ? 'active' : ''}`}
                onClick={() => { setType('technical'); setTopic(''); }}
              >
                <div className="category-icon">◈</div>
                <div className="category-info">
                  <h4>Technical</h4>
                  <p>Coding, system design, frameworks, databases, and general CS concepts.</p>
                </div>
              </div>
              <div 
                className={`category-option ${type === 'behavioral' ? 'active' : ''}`}
                onClick={() => { setType('behavioral'); setTopic(''); }}
              >
                <div className="category-icon">⟡</div>
                <div className="category-info">
                  <h4>Behavioral</h4>
                  <p>STAR method questions, situational analysis, culture, and leadership scenarios.</p>
                </div>
              </div>
              <div 
                className={`category-option ${type === 'hr' ? 'active' : ''}`}
                onClick={() => { setType('hr'); setTopic(''); }}
              >
                <div className="category-icon">⬡</div>
                <div className="category-info">
                  <h4>HR Round</h4>
                  <p>Career goals, work ethic, salary negotiation, and core professional soft skills.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="form-row-grid">
            {/* Step 2: Topic */}
            <div className="setup-section">
              <h3 className="section-title"><span className="section-num">02</span> Topic of Discussion</h3>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input topic-input"
                  placeholder="e.g. React & Redux, Python Web Scraping"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <div className="presets-container">
                <span className="presets-label">Popular:</span>
                <div className="presets-list">
                  {PRESETS[type as keyof typeof PRESETS]?.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      className={`preset-btn ${topic === preset ? 'active' : ''}`}
                      onClick={() => handlePresetSelect(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 3: Difficulty & Mode */}
            <div className="setup-section flex-col">
              <h3 className="section-title"><span className="section-num">03</span> Parameters</h3>
              
              <div className="form-group">
                <label className="form-label">Difficulty Level</label>
                <div className="segmented-control">
                  {['easy', 'medium', 'hard'].map((d) => (
                    <button
                      type="button"
                      key={d}
                      className={`segment-btn ${difficulty === d ? 'active' : ''}`}
                      onClick={() => setDifficulty(d)}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Communication Mode</label>
                <div className="segmented-control">
                  <button
                    type="button"
                    className={`segment-btn ${mode === 'text' ? 'active' : ''}`}
                    onClick={() => setMode('text')}
                  >
                    💬 Text Chat
                  </button>
                  <button
                    type="button"
                    className={`segment-btn ${mode === 'audio' ? 'active' : ''}`}
                    onClick={() => setMode('audio')}
                  >
                    🎙️ Voice Input
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="setup-actions">
            <button
              type="submit"
              className="btn btn-primary btn-lg launch-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-sm" /> Synthesizing Session...
                </>
              ) : (
                <>
                  Generate AI Interview & Start <span className="arrow">→</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
