import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  filePath: { type: String, required: true },
  fileSize: { type: Number },
  mimeType: { type: String },
  parsedData: {
    skills: [String],
    experience: [{
      title: String,
      company: String,
      duration: String
    }],
    education: [{
      degree: String,
      institution: String,
      year: String
    }]
  },
  aiAnalysis: { type: String, default: '' },
  score: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);
