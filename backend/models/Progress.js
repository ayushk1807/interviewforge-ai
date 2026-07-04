import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  weeklyData: [{
    week: Date,
    sessionsCompleted: { type: Number, default: 0 },
    avgScore: { type: Number, default: 0 }
  }],
  skillProgress: [{
    skill: String,
    level: { type: Number, default: 0 },
    history: [{
      date: Date,
      score: Number
    }]
  }],
  totalSessions: { type: Number, default: 0 },
  totalPracticeTime: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  badges: [{
    name: String,
    description: String,
    icon: String,
    earnedAt: Date
  }],
  lastSessionDate: { type: Date }
}, { timestamps: true });

export default mongoose.model('Progress', progressSchema);
