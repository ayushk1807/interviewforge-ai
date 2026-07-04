import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  category: { type: String, enum: ['technical', 'behavioral', 'hr', 'coding', 'system-design'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  topic: { type: String, required: true },
  question: { type: String, required: true },
  expectedAnswer: { type: String, default: '' },
  hints: [{ type: String }],
  tags: [{ type: String }],
  isAIGenerated: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timesUsed: { type: Number, default: 0 },
  avgScore: { type: Number, default: 0 }
}, { timestamps: true });

questionSchema.index({ category: 1, difficulty: 1, topic: 1 });

export default mongoose.model('Question', questionSchema);
