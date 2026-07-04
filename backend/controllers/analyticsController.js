import Score from '../models/Score.js';
import Progress from '../models/Progress.js';
import InterviewSession from '../models/InterviewSession.js';
import User from '../models/User.js';

// @desc Get dashboard summary
// @route GET /api/analytics/dashboard
export const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const user = await User.findById(userId).select('-password');
    const progress = await Progress.findOne({ userId });
    const recentSessions = await InterviewSession.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 }).limit(5);
    const totalSessions = await InterviewSession.countDocuments({ userId, status: 'completed' });
    const recentScores = await Score.find({ userId }).sort({ createdAt: -1 }).limit(10);
    
    const avgScore = recentScores.length > 0
      ? Math.round(recentScores.reduce((sum, s) => sum + s.scores.overall, 0) / recentScores.length)
      : 0;

    res.json({
      user: {
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        targetRole: user.targetRole,
        streak: progress?.streak || 0,
        longestStreak: progress?.longestStreak || 0,
        badges: progress?.badges || []
      },
      stats: {
        totalSessions,
        avgScore,
        practiceTime: progress?.totalPracticeTime || 0,
        streak: progress?.streak || 0
      },
      recentSessions,
      recentScores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get score history
// @route GET /api/analytics/scores
export const getScores = async (req, res) => {
  try {
    const { category, limit = 20 } = req.query;
    const query = { userId: req.user._id };
    if (category) query.category = category;

    const scores = await Score.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('sessionId', 'type topic difficulty');

    res.json(scores);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get progress data
// @route GET /api/analytics/progress
export const getProgress = async (req, res) => {
  try {
    const progress = await Progress.findOne({ userId: req.user._id });
    if (!progress) {
      return res.json({
        weeklyData: [],
        skillProgress: [],
        totalSessions: 0,
        totalPracticeTime: 0,
        streak: 0,
        badges: []
      });
    }
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get skill radar data
// @route GET /api/analytics/skills
export const getSkills = async (req, res) => {
  try {
    const scores = await Score.find({ userId: req.user._id });
    
    const skillMap = {};
    scores.forEach(score => {
      Object.entries(score.scores).forEach(([key, value]) => {
        if (key !== 'overall') {
          if (!skillMap[key]) skillMap[key] = [];
          skillMap[key].push(value);
        }
      });
    });

    const skills = Object.entries(skillMap).map(([skill, values]) => ({
      skill,
      average: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      total: values.length
    }));

    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get leaderboard
// @route GET /api/analytics/leaderboard
export const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ totalInterviews: { $gt: 0 } })
      .select('name avatar avgScore totalInterviews streak')
      .sort({ avgScore: -1 })
      .limit(20);
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
