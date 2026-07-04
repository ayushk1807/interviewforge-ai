import express from 'express';
import { createRound, getRounds, getRound, updateRound, deleteRound, startRound, evaluateRound } from '../controllers/roundsController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, getRounds).post(protect, admin, createRound);
router.route('/:id').get(protect, getRound).put(protect, admin, updateRound).delete(protect, admin, deleteRound);
router.post('/:id/start', protect, startRound);
router.post('/:id/evaluate', protect, evaluateRound);

export default router;
