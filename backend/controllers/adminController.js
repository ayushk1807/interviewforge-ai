import User from '../models/User.js';
import InterviewSession from '../models/InterviewSession.js';
import Question from '../models/Question.js';
import Score from '../models/Score.js';

export const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    const users = await User.find(query).select('-password')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await User.countDocuments(query);
    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (req.body.role) user.role = req.body.role;
    const updated = await user.save();
    res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await User.deleteOne({ _id: req.params.id });
    await InterviewSession.deleteMany({ userId: req.params.id });
    await Score.deleteMany({ userId: req.params.id });
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSessions = await InterviewSession.countDocuments();
    const completedSessions = await InterviewSession.countDocuments({ status: 'completed' });
    const totalQuestions = await Question.countDocuments();
    const recentUsers = await User.find().select('name email createdAt role').sort({ createdAt: -1 }).limit(5);
    const avgScores = await Score.aggregate([{ $group: { _id: null, avgOverall: { $avg: '$scores.overall' } } }]);
    res.json({ totalUsers, totalSessions, completedSessions, totalQuestions, avgScore: avgScores[0]?.avgOverall || 0, recentUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
