import express from 'express';
import { generateInterviewQuestions, startSession, submitAnswer, completeSession, getHistory, getSession } from '../controllers/interviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', protect, generateInterviewQuestions);
router.post('/start', protect, startSession);
router.post('/answer', protect, submitAnswer);
router.put('/:id/complete', protect, completeSession);
router.get('/history', protect, getHistory);
router.get('/:id', protect, getSession);

export default router;
