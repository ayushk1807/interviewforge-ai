import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewSession', required: true },
  category: { type: String, required: true },
  scores: {
    technical: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    problemSolving: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    overall: { type: Number, default: 0 }
  },
  feedback: { type: String, default: '' },
  strengths: [String],
  improvements: [String]
}, { timestamps: true });

scoreSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Score', scoreSchema);
