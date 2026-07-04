import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import api from '../api/axios';
import './CodingChallenges.css';

interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

interface Example {
  input: string;
  output: string;
  explanation?: string;
}

interface Challenge {
  _id: string;
  title: string;
  description: string;
  difficulty: string;
  category: string;
  starterCode: {
    javascript: string;
    python: string;
  };
  testCases: TestCase[];
  constraints?: string;
  examples?: Example[];
  hints?: string[];
  tags?: string[];
  successRate: number;
  timesAttempted: number;
}

interface EvaluationResult {
  passed: number;
  total: number;
  results: {
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    isHidden: boolean;
  }[];
  score: number;
  feedback: string;
}

export default function CodingChallenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  
  // Editor State
  const [language, setLanguage] = useState<'javascript' | 'python'>('javascript');
  const [code, setCode] = useState<string>('');
  
  // Running/Submitting States
  const [running, setRunning] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  
  // UI Panels
  const [activeTab, setActiveTab] = useState<'description' | 'hints'>('description');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/coding/challenges');
      setChallenges(data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load challenges.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setLanguage('javascript');
    setCode(challenge.starterCode.javascript || '');
    setEvalResult(null);
    setActiveTab('description');
  };

  const handleLanguageChange = (lang: 'javascript' | 'python') => {
    if (!selectedChallenge) return;
    setLanguage(lang);
    setCode(lang === 'javascript' ? selectedChallenge.starterCode.javascript : selectedChallenge.starterCode.python);
  };

  const handleRun = async () => {
    if (!selectedChallenge) return;
    setRunning(true);
    setEvalResult(null);
    try {
      const { data } = await api.post('/coding/run', {
        challengeId: selectedChallenge._id,
        code,
        language,
      });
      setEvalResult(data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to run code.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedChallenge) return;
    setSubmitting(true);
    setEvalResult(null);
    try {
      const { data } = await api.post('/coding/submit', {
        challengeId: selectedChallenge._id,
        code,
        language,
      });
      setEvalResult(data);
      // Refresh list to update successRate and attempts
      api.get('/coding/challenges').then(({ data }) => setChallenges(data || []));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit code.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="coding-loading">
        <span className="spinner-lg" />
        <p>Loading Code Lab environment...</p>
      </div>
    );
  }

  // --- 1. CHALLENGE LIST VIEW ---
  if (!selectedChallenge) {
    return (
      <div className="coding-list-page animate-fade-in">
        <div className="page-header">
          <h1>Code Lab</h1>
          <p>Sharpen your algorithmic thinking and DSA skills. Write solutions, run test cases, and get instant feedback.</p>
        </div>

        {error && <div className="setup-error">{error}</div>}

        <div className="challenges-grid">
          {challenges.map((c, i) => (
            <div 
              key={c._id} 
              className="glass-card challenge-list-card"
              style={{ animationDelay: `${i * 0.05}s` }}
              onClick={() => handleSelectChallenge(c)}
            >
              <div className="challenge-card-header">
                <span className={`difficulty-indicator ${c.difficulty}`}>
                  {c.difficulty}
                </span>
                <span className="category-indicator">{c.category}</span>
              </div>
              
              <h3>{c.title}</h3>
              <p className="challenge-desc-preview">
                {c.description.length > 120 ? c.description.slice(0, 120) + '...' : c.description}
              </p>

              <div className="challenge-stats">
                <div>
                  <span className="stat-label">Success Rate</span>
                  <span className="stat-val">{c.successRate}%</span>
                </div>
                <div>
                  <span className="stat-label">Attempts</span>
                  <span className="stat-val">{c.timesAttempted}</span>
                </div>
              </div>

              <div className="challenge-card-tags">
                {c.tags?.map((t) => <span key={t} className="tag">#{t}</span>)}
              </div>
              <div className="challenge-card-hover-border" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- 2. CODE EDITOR WORKSPACE VIEW ---
  return (
    <div className="editor-workspace animate-fade-in">
      {/* Workspace Header */}
      <div className="workspace-header">
        <div className="workspace-title-section">
          <button className="btn btn-secondary btn-sm" onClick={() => setSelectedChallenge(null)}>
            ← Back
          </button>
          <h2>{selectedChallenge.title}</h2>
          <span className={`difficulty-indicator ${selectedChallenge.difficulty}`}>
            {selectedChallenge.difficulty}
          </span>
        </div>

        <div className="workspace-controls">
          <div className="language-selector-container">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as 'javascript' | 'python')}
              className="form-input lang-select"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python 3</option>
            </select>
          </div>

          <button className="btn btn-secondary" onClick={handleRun} disabled={running || submitting}>
            {running ? <span className="spinner-sm" /> : 'Run Tests ▷'}
          </button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={running || submitting}>
            {submitting ? <span className="spinner-sm" /> : 'Submit Solution ✓'}
          </button>
        </div>
      </div>

      <div className="workspace-body">
        {/* Left Column: Description & Instructions */}
        <div className="instructions-panel glass-card">
          <div className="tabs-header">
            <button
              className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Description
            </button>
            <button
              className={`tab-btn ${activeTab === 'hints' ? 'active' : ''}`}
              onClick={() => setActiveTab('hints')}
            >
              Hints ({selectedChallenge.hints?.length || 0})
            </button>
          </div>

          <div className="tabs-content">
            {activeTab === 'description' && (
              <div className="description-tab animate-fade-in">
                <p className="description-text">{selectedChallenge.description}</p>
                
                {selectedChallenge.constraints && (
                  <div className="constraints-section">
                    <h4>Constraints:</h4>
                    <pre>{selectedChallenge.constraints}</pre>
                  </div>
                )}

                {selectedChallenge.examples && selectedChallenge.examples.length > 0 && (
                  <div className="examples-section">
                    <h4>Examples:</h4>
                    {selectedChallenge.examples.map((ex, i) => (
                      <div className="example-box" key={i}>
                        <div className="example-io">
                          <strong>Input:</strong> <code>{ex.input}</code>
                        </div>
                        <div className="example-io">
                          <strong>Output:</strong> <code>{ex.output}</code>
                        </div>
                        {ex.explanation && (
                          <div className="example-explanation">
                            <strong>Explanation:</strong> {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'hints' && (
              <div className="hints-tab animate-fade-in">
                {selectedChallenge.hints && selectedChallenge.hints.length > 0 ? (
                  <ul className="hints-list">
                    {selectedChallenge.hints.map((hint, i) => (
                      <li key={i} className="hint-item">
                        <span className="hint-num">Hint {i + 1}:</span> {hint}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="no-hints">No hints available for this challenge.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Code Editor + Results Terminal */}
        <div className="editor-and-terminal">
          {/* Monaco Editor Wrapper */}
          <div className="monaco-wrapper">
            <Editor
              height="100%"
              language={language === 'javascript' ? 'javascript' : 'python'}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 16, bottom: 16 }
              }}
            />
          </div>

          {/* Console / Evaluation Results Panel */}
          <div className="terminal-panel">
            <div className="terminal-header">
              <h4>Console Results</h4>
              {evalResult && (
                <span className={`terminal-score ${evalResult.score === 100 ? 'pass' : 'fail'}`}>
                  {evalResult.passed}/{evalResult.total} Passed ({evalResult.score}%)
                </span>
              )}
            </div>
            
            <div className="terminal-body">
              {!evalResult && !running && !submitting && (
                <p className="terminal-empty-text">Run your code to execute public test cases.</p>
              )}
              {(running || submitting) && (
                <div className="terminal-running">
                  <span className="spinner-sm" /> Running solution tests against sandbox execution environment...
                </div>
              )}
              {evalResult && (
                <div className="terminal-results animate-fade-in">
                  <p className="terminal-feedback">{evalResult.feedback}</p>
                  
                  <div className="testcases-list">
                    {evalResult.results?.map((res, i) => (
                      <div key={i} className={`testcase-row ${res.passed ? 'passed' : 'failed'}`}>
                        <div className="testcase-status-indicator">
                          {res.passed ? '✓ PASS' : '✗ FAIL'}
                        </div>
                        <div className="testcase-details">
                          {res.isHidden ? (
                            <span className="hidden-testcase-text">[Hidden Test Case]</span>
                          ) : (
                            <>
                              <div><strong>Input:</strong> <code>{res.input}</code></div>
                              <div><strong>Expected:</strong> <code>{res.expected}</code></div>
                              <div><strong>Actual:</strong> <code className="actual-code">{res.actual}</code></div>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
