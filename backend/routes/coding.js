import express from 'express';
import { getChallenges, getChallenge, submitCode, runCode } from '../controllers/codingController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/challenges', protect, getChallenges);
router.get('/challenges/:id', protect, getChallenge);
router.post('/submit', protect, submitCode);
router.post('/run', protect, runCode);

export default router;
