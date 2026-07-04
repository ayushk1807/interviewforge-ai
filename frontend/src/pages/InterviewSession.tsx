import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './InterviewSession.css';

interface QuestionItem {
  questionText: string;
  userAnswer: string;
  aiEvaluation: string;
  score: number;
}

interface Session {
  _id: string;
  type: string;
  topic: string;
  difficulty: string;
  mode: string;
  questions: QuestionItem[];
  totalScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  status: string;
}

export default function InterviewSession() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<Session | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answer, setAnswer] = useState<string>('');
  
  // Loading states
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [completing, setCompleting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Audio/Speech Recognition
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    fetchSession();
    
    // Initialize speech recognition if available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setAnswer(prev => prev ? prev + ' ' + transcript : transcript);
      };

      rec.onerror = (err: any) => {
        console.error('Speech recognition error:', err);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, [id]);

  const fetchSession = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/interview/${id}`);
      setSession(data);
      
      // Find first unanswered question
      const unansweredIdx = data.questions.findIndex((q: QuestionItem) => !q.userAnswer);
      setCurrentIdx(unansweredIdx !== -1 ? unansweredIdx : 0);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load session details.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  const handleAnswerSubmit = async () => {
    if (!answer.trim()) return;
    setSubmitting(true);
    setError(null);
    
    // Stop recording if active
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    try {
      const { data } = await api.post('/interview/answer', {
        sessionId: id,
        questionIndex: currentIdx,
        answer: answer.trim()
      });

      // Update local state with the evaluated answer
      if (session) {
        const updatedQuestions = [...session.questions];
        updatedQuestions[currentIdx] = {
          ...updatedQuestions[currentIdx],
          userAnswer: answer.trim(),
          aiEvaluation: data.evaluation?.feedback || '',
          score: data.evaluation?.scores?.overall || 0
        };
        setSession({ ...session, questions: updatedQuestions });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (!session) return;
    if (currentIdx < session.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setAnswer('');
    }
  };

  const handleComplete = async () => {
    setCompleting(true);
    setError(null);
    try {
      const { data } = await api.put(`/interview/${id}/complete`);
      setSession(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to finalize session.');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="session-loading">
        <span className="spinner-lg" />
        <p>Loading AI Interview environment...</p>
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="session-error-container glass-card">
        <h3>Oops! Something went wrong</h3>
        <p>{error}</p>
        <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!session) return null;

  const currentQuestion = session.questions[currentIdx];
  const isAnswered = !!currentQuestion.userAnswer;
  const isLastQuestion = currentIdx === session.questions.length - 1;

  // Render Completed / Results screen
  if (session.status === 'completed') {
    return (
      <div className="results-page animate-fade-in">
        <div className="page-header">
          <h1>Interview Analysis</h1>
          <p>Topic: {session.topic} • Difficulty: {session.difficulty}</p>
        </div>

        <div className="results-grid">
          {/* Left Column: Overall Stats */}
          <div className="results-sidebar flex-col">
            <div className="glass-card score-summary-card">
              <h3>Overall Score</h3>
              <div className="score-ring-lg">
                <svg viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none" stroke="var(--border)" strokeWidth="2.5"
                  />
                  <path
                    d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none" stroke="var(--primary)" strokeWidth="2.5"
                    strokeDasharray={`${session.totalScore}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="score-ring-text">
                  <h2>{session.totalScore}%</h2>
                  <p>Performance</p>
                </div>
              </div>
              <p className="score-level-text">
                {session.totalScore >= 80 ? '🏆 Outstanding!' : session.totalScore >= 60 ? '👍 Strong candidate' : '🛠️ Needs preparation'}
              </p>
            </div>

            {/* Strengths / Improvements */}
            <div className="glass-card skills-card">
              <h4>Key Strengths</h4>
              <ul className="badge-list strengths">
                {session.strengths?.length > 0 ? (
                  session.strengths.map((s, i) => <li key={i}>✦ {s}</li>)
                ) : (
                  <li>Excellent communication skills</li>
                )}
              </ul>

              <h4 style={{ marginTop: '1.5rem' }}>Recommendations</h4>
              <ul className="badge-list improvements">
                {session.improvements?.length > 0 ? (
                  session.improvements.map((s, i) => <li key={i}>⚡ {s}</li>)
                ) : (
                  <li>Practice structure and key terminology</li>
                )}
              </ul>
            </div>
          </div>

          {/* Right Column: AI Feedback & Breakdown */}
          <div className="results-main flex-col">
            <div className="glass-card feedback-overview-card">
              <h3>AI Performance Evaluation</h3>
              <p>{session.feedback}</p>
            </div>

            <div className="breakdown-list">
              <h3>Question-by-Question Breakdown</h3>
              {session.questions.map((q, idx) => (
                <div className="glass-card question-result-card" key={idx}>
                  <div className="question-result-header">
                    <h4>Question {idx + 1}</h4>
                    <span className={`score-badge ${q.score >= 80 ? 'high' : q.score >= 60 ? 'mid' : 'low'}`}>
                      Score: {q.score}%
                    </span>
                  </div>
                  <p className="question-text">"{q.questionText}"</p>
                  
                  <div className="answer-section-result">
                    <h5>Your Answer:</h5>
                    <p className="answer-text">"{q.userAnswer}"</p>
                  </div>

                  <div className="evaluation-section-result">
                    <h5>AI Feedback:</h5>
                    <p className="eval-text">{q.aiEvaluation}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="results-actions">
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/interview')}>
                New Interview
              </button>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>
                Dashboard Overview
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Active Interview Chat Screen
  return (
    <div className="session-page animate-fade-in">
      <div className="session-nav-header">
        <div>
          <h2>{session.topic} Interview</h2>
          <p>Question {currentIdx + 1} of {session.questions.length} • Mode: {session.mode}</p>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${((currentIdx + (isAnswered ? 1 : 0)) / session.questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="session-chat-grid">
        {/* Left Card: AI Interviewer / Question */}
        <div className="glass-card interviewer-card">
          <div className="interviewer-header">
            <div className="interviewer-avatar">AI</div>
            <div>
              <h4>Interviewer Bot</h4>
              <p>Active Now</p>
            </div>
          </div>

          <div className="question-box">
            <p className="question-label">Question:</p>
            <h3>{currentQuestion.questionText}</h3>
          </div>

          {/* AI Response feedback if answered */}
          {isAnswered && (
            <div className="live-evaluation animate-slide-up">
              <div className="live-eval-header">
                <span className="eval-icon">◈</span>
                <h4>AI Real-time Feedback</h4>
                <div className="live-score">Score: {currentQuestion.score}%</div>
              </div>
              <p>{currentQuestion.aiEvaluation}</p>
            </div>
          )}
        </div>

        {/* Right Card: User input / Answer */}
        <div className="glass-card input-card">
          <div className="input-card-header">
            <h4>Your Response</h4>
            {session.mode === 'audio' && (
              <button 
                type="button" 
                className={`record-btn ${isRecording ? 'recording' : ''}`}
                onClick={toggleRecording}
              >
                {isRecording ? '⏹ Stop' : '🎙️ Record Voice'}
              </button>
            )}
          </div>

          {error && (
            <div className="session-error">
              <span>⚠</span> {error}
            </div>
          )}

          <div className="textarea-container">
            <textarea
              className="answer-textarea"
              placeholder={
                isRecording 
                  ? "Listening... Speak clearly into your microphone." 
                  : "Type your answer here. Provide details and structured reasoning (like STAR method if behavioral)."
              }
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={isAnswered || submitting}
            />
            {isRecording && <div className="recording-wave"><span /><span /><span /></div>}
          </div>

          <div className="input-card-actions">
            {!isAnswered ? (
              <button
                className="btn btn-primary btn-lg submit-answer-btn"
                onClick={handleAnswerSubmit}
                disabled={submitting || !answer.trim()}
              >
                {submitting ? (
                  <>
                    <span className="spinner-sm" /> Analyzing Answer...
                  </>
                ) : (
                  <>Submit Answer ✓</>
                )}
              </button>
            ) : (
              <>
                {!isLastQuestion ? (
                  <button className="btn btn-accent btn-lg next-btn" onClick={handleNext}>
                    Next Question →
                  </button>
                ) : (
                  <button 
                    className="btn btn-primary btn-lg finish-btn" 
                    onClick={handleComplete}
                    disabled={completing}
                  >
                    {completing ? (
                      <>
                        <span className="spinner-sm" /> Synthesizing Final Feedback...
                      </>
                    ) : (
                      <>View Results 🏆</>
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
