import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['hr', 'technical', 'coding', 'system-design'], required: true },
  description: { type: String, default: '' },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  duration: { type: Number, default: 30 },
  passingScore: { type: Number, default: 60 },
  isActive: { type: Boolean, default: true },
  totalAttempts: { type: Number, default: 0 },
  avgScore: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export default mongoose.model('Round', roundSchema);
