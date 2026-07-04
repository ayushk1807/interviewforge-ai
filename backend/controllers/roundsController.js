import Round from '../models/Round.js';
import Question from '../models/Question.js';
import InterviewSession from '../models/InterviewSession.js';
import { generateQuestions, evaluateAnswer } from '../services/aiService.js';
import { calculateAndSaveScore } from '../services/scoringService.js';

export const createRound = async (req, res) => {
  try {
    const { title, type, description, difficulty, duration, passingScore } = req.body;
    const questions = await generateQuestions(type === 'hr' ? 'HR' : 'JavaScript', difficulty || 'medium', 5, type);
    const savedQs = [];
    for (const q of questions) {
      const saved = await Question.create({ ...q, createdBy: req.user._id });
      savedQs.push(saved._id);
    }
    const round = await Round.create({ title, type, description, questions: savedQs, difficulty, duration, passingScore, createdBy: req.user._id });
    res.status(201).json(round);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRounds = async (req, res) => {
  try {
    const { type } = req.query;
    const query = { isActive: true };
    if (type) query.type = type;
    const rounds = await Round.find(query).populate('questions').sort({ createdAt: -1 });
    res.json(rounds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRound = async (req, res) => {
  try {
    const round = await Round.findById(req.params.id).populate('questions');
    if (!round) return res.status(404).json({ message: 'Round not found' });
    res.json(round);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRound = async (req, res) => {
  try {
    const round = await Round.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!round) return res.status(404).json({ message: 'Round not found' });
    res.json(round);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteRound = async (req, res) => {
  try {
    await Round.deleteOne({ _id: req.params.id });
    res.json({ message: 'Round deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const startRound = async (req, res) => {
  try {
    const round = await Round.findById(req.params.id).populate('questions');
    if (!round) return res.status(404).json({ message: 'Round not found' });
    const session = await InterviewSession.create({
      userId: req.user._id, type: round.type, topic: round.title, difficulty: round.difficulty,
      questions: round.questions.map(q => ({ questionId: q._id, questionText: q.question, userAnswer: '', aiEvaluation: '', score: 0 })),
      roundId: round._id, status: 'in-progress'
    });
    round.totalAttempts += 1;
    await round.save();
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const evaluateRound = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await InterviewSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    const answered = session.questions.filter(q => q.userAnswer);
    const totalScore = answered.length > 0 ? Math.round(answered.reduce((s, q) => s + q.score, 0) / answered.length) : 0;
    session.totalScore = totalScore;
    session.status = 'completed';
    session.completedAt = new Date();
    await session.save();
    await calculateAndSaveScore(req.user._id, session._id, {
      scores: { technical: totalScore, communication: totalScore, problemSolving: totalScore, confidence: totalScore, overall: totalScore },
      feedback: totalScore >= 60 ? 'Great performance!' : 'Keep practicing to improve.',
      strengths: totalScore >= 60 ? ['Good understanding'] : [],
      improvements: totalScore < 60 ? ['Practice more questions'] : []
    }, session.type);
    const round = await Round.findById(session.roundId);
    if (round) {
      round.avgScore = Math.round(((round.avgScore * (round.totalAttempts - 1)) + totalScore) / round.totalAttempts);
      await round.save();
    }
    res.json({ session, passed: totalScore >= (round?.passingScore || 60) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
