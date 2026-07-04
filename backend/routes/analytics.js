import express from 'express';
import { getDashboard, getScores, getProgress, getSkills, getLeaderboard } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/dashboard', protect, getDashboard);
router.get('/scores', protect, getScores);
router.get('/progress', protect, getProgress);
router.get('/skills', protect, getSkills);
router.get('/leaderboard', protect, getLeaderboard);

export default router;
