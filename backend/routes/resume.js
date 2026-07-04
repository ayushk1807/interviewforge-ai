import express from 'express';
import { uploadResume, getResumes, deleteResume } from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.route('/').get(protect, getResumes);
router.post('/upload', protect, upload.single('resume'), uploadResume);
router.delete('/:id', protect, deleteResume);

export default router;
