import Score from '../models/Score.js';
import Progress from '../models/Progress.js';
import User from '../models/User.js';

// Calculate and save scores from a session
export const calculateAndSaveScore = async (userId, sessionId, evaluation, category) => {
  const score = new Score({
    userId,
    sessionId,
    category,
    scores: evaluation.scores,
    feedback: evaluation.feedback,
    strengths: evaluation.strengths,
    improvements: evaluation.improvements
  });
  
  await score.save();
  
  // Update user average
  const allScores = await Score.find({ userId });
  const avgScore = allScores.reduce((sum, s) => sum + s.scores.overall, 0) / allScores.length;
  await User.findByIdAndUpdate(userId, { 
    avgScore: Math.round(avgScore),
    totalInterviews: allScores.length
  });
  
  // Update progress
  await updateProgress(userId, evaluation.scores.overall, category);
  
  return score;
};

// Update progress tracking
const updateProgress = async (userId, score, category) => {
  let progress = await Progress.findOne({ userId });
  
  if (!progress) {
    progress = new Progress({ userId });
  }
  
  progress.totalSessions += 1;
  progress.lastSessionDate = new Date();
  
  // Update streak
  const today = new Date().toDateString();
  const lastSession = progress.lastSessionDate ? new Date(progress.lastSessionDate).toDateString() : null;
  if (lastSession !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastSession === yesterday) {
      progress.streak += 1;
    } else {
      progress.streak = 1;
    }
    progress.longestStreak = Math.max(progress.longestStreak, progress.streak);
  }
  
  // Update weekly data
  const weekStart = getWeekStart(new Date());
  const weekIndex = progress.weeklyData.findIndex(w => 
    new Date(w.week).toDateString() === weekStart.toDateString()
  );
  
  if (weekIndex >= 0) {
    progress.weeklyData[weekIndex].sessionsCompleted += 1;
    progress.weeklyData[weekIndex].avgScore = Math.round(
      (progress.weeklyData[weekIndex].avgScore * (progress.weeklyData[weekIndex].sessionsCompleted - 1) + score) / 
      progress.weeklyData[weekIndex].sessionsCompleted
    );
  } else {
    progress.weeklyData.push({
      week: weekStart,
      sessionsCompleted: 1,
      avgScore: score
    });
  }
  
  // Update skill progress
  const skillIndex = progress.skillProgress.findIndex(s => s.skill === category);
  if (skillIndex >= 0) {
    progress.skillProgress[skillIndex].level = Math.round(
      (progress.skillProgress[skillIndex].level + score) / 2
    );
    progress.skillProgress[skillIndex].history.push({ date: new Date(), score });
  } else {
    progress.skillProgress.push({
      skill: category,
      level: score,
      history: [{ date: new Date(), score }]
    });
  }
  
  // Check for badges
  checkBadges(progress);
  
  await progress.save();
  return progress;
};

const getWeekStart = (date) => {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
};

const checkBadges = (progress) => {
  const badges = [
    { name: 'First Steps', description: 'Complete your first interview session', icon: '🎯', threshold: 1 },
    { name: 'Consistent', description: 'Complete 5 interview sessions', icon: '⭐', threshold: 5 },
    { name: 'Dedicated', description: 'Complete 10 interview sessions', icon: '🏆', threshold: 10 },
    { name: 'Expert', description: 'Complete 25 interview sessions', icon: '💎', threshold: 25 },
    { name: 'Streak Master', description: 'Maintain a 7-day streak', icon: '🔥', condition: () => progress.streak >= 7 }
  ];
  
  badges.forEach(badge => {
    const earned = progress.badges.find(b => b.name === badge.name);
    if (!earned) {
      const qualifies = badge.condition 
        ? badge.condition() 
        : progress.totalSessions >= badge.threshold;
      if (qualifies) {
        progress.badges.push({
          name: badge.name,
          description: badge.description,
          icon: badge.icon,
          earnedAt: new Date()
        });
      }
    }
  });
};

export default { calculateAndSaveScore };
