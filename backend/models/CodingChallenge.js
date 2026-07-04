import mongoose from 'mongoose';

const codingChallengeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  category: { type: String, default: 'algorithms' },
  starterCode: {
    javascript: { type: String, default: '// Write your solution here\nfunction solution(input) {\n  \n}' },
    python: { type: String, default: '# Write your solution here\ndef solution(input):\n    pass' }
  },
  testCases: [{
    input: String,
    expectedOutput: String,
    isHidden: { type: Boolean, default: false }
  }],
  solution: { type: String, default: '' },
  hints: [String],
  timeLimit: { type: Number, default: 30 },
  constraints: { type: String, default: '' },
  examples: [{
    input: String,
    output: String,
    explanation: String
  }],
  tags: [String],
  timesAttempted: { type: Number, default: 0 },
  successRate: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('CodingChallenge', codingChallengeSchema);
