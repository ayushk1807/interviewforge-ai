import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['mock', 'practice', 'coding', 'hr', 'technical'], required: true },
  mode: { type: String, enum: ['text', 'video', 'audio'], default: 'text' },
  topic: { type: String, default: 'General' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  questions: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    questionText: String,
    userAnswer: { type: String, default: '' },
    aiEvaluation: { type: String, default: '' },
    score: { type: Number, default: 0 },
    timeSpent: { type: Number, default: 0 }
  }],
  totalScore: { type: Number, default: 0 },
  maxScore: { type: Number, default: 100 },
  duration: { type: Number, default: 0 },
  feedback: { type: String, default: '' },
  strengths: [String],
  improvements: [String],
  status: { type: String, enum: ['in-progress', 'completed', 'abandoned'], default: 'in-progress' },
  roundId: { type: mongoose.Schema.Types.ObjectId, ref: 'Round' },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model('InterviewSession', interviewSessionSchema);
