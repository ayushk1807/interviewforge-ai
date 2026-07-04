import Question from '../models/Question.js';
import InterviewSession from '../models/InterviewSession.js';
import { generateQuestions, evaluateAnswer } from '../services/aiService.js';
import { calculateAndSaveScore } from '../services/scoringService.js';

// @desc Generate AI questions
// @route POST /api/interview/generate
export const generateInterviewQuestions = async (req, res) => {
  try {
    const { topic, difficulty, count, category } = req.body;
    const questions = await generateQuestions(
      topic || 'JavaScript', 
      difficulty || 'medium', 
      count || 5, 
      category || 'technical'
    );

    // Save to DB
    const savedQuestions = [];
    for (const q of questions) {
      const question = await Question.create({
        ...q,
        createdBy: req.user._id
      });
      savedQuestions.push(question);
    }

    res.json(savedQuestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Start mock interview session
// @route POST /api/interview/start
export const startSession = async (req, res) => {
  try {
    const { type, mode, topic, difficulty, category } = req.body;
    
    // Generate questions for the session
    const questions = await generateQuestions(
      topic || 'JavaScript', 
      difficulty || 'medium', 
      5, 
      category || type || 'technical'
    );

    const savedQuestions = [];
    for (const q of questions) {
      const question = await Question.create({ ...q, createdBy: req.user._id });
      savedQuestions.push(question);
    }

    const session = await InterviewSession.create({
      userId: req.user._id,
      type: type || 'mock',
      mode: mode || 'text',
      topic: topic || 'JavaScript',
      difficulty: difficulty || 'medium',
      questions: savedQuestions.map(q => ({
        questionId: q._id,
        questionText: q.question,
        userAnswer: '',
        aiEvaluation: '',
        score: 0
      })),
      status: 'in-progress'
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Submit answer for evaluation
// @route POST /api/interview/answer
export const submitAnswer = async (req, res) => {
  try {
    const { sessionId, questionIndex, answer } = req.body;
    
    const session = await InterviewSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const evaluation = await evaluateAnswer(
      session.questions[questionIndex].questionText,
      answer,
      session.type
    );

    session.questions[questionIndex].userAnswer = answer;
    session.questions[questionIndex].aiEvaluation = evaluation.feedback;
    session.questions[questionIndex].score = evaluation.scores.overall;

    await session.save();

    res.json({
      evaluation,
      questionIndex,
      sessionId: session._id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Complete a session
// @route PUT /api/interview/:id/complete
export const completeSession = async (req, res) => {
  try {
    const session = await InterviewSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const answeredQuestions = session.questions.filter(q => q.userAnswer);
    const totalScore = answeredQuestions.length > 0
      ? Math.round(answeredQuestions.reduce((sum, q) => sum + q.score, 0) / answeredQuestions.length)
      : 0;

    session.totalScore = totalScore;
    session.status = 'completed';
    session.completedAt = new Date();
    session.duration = Math.round((session.completedAt - session.startedAt) / 1000 / 60);

    // Generate session-level feedback
    const overallEval = await evaluateAnswer('session summary', 
      answeredQuestions.map(q => q.userAnswer).join(' '), session.type);
    session.feedback = overallEval.feedback;
    session.strengths = overallEval.strengths;
    session.improvements = overallEval.improvements;

    await session.save();

    // Save score record
    await calculateAndSaveScore(req.user._id, session._id, {
      scores: overallEval.scores,
      feedback: overallEval.feedback,
      strengths: overallEval.strengths,
      improvements: overallEval.improvements
    }, session.type);

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get interview history
// @route GET /api/interview/history
export const getHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, type } = req.query;
    const query = { userId: req.user._id };
    if (type) query.type = type;

    const sessions = await InterviewSession.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await InterviewSession.countDocuments(query);

    res.json({ sessions, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get session by ID
// @route GET /api/interview/:id
export const getSession = async (req, res) => {
  try {
    const session = await InterviewSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
