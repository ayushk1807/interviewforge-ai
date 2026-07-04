import CodingChallenge from '../models/CodingChallenge.js';
import { getCodingChallenges, evaluateCode } from '../services/aiService.js';

// @desc Get all coding challenges
// @route GET /api/coding/challenges
export const getChallenges = async (req, res) => {
  try {
    let challenges = await CodingChallenge.find().sort({ difficulty: 1 });
    
    // Seed if empty
    if (challenges.length === 0) {
      const seedData = getCodingChallenges();
      challenges = await CodingChallenge.insertMany(seedData);
    }

    res.json(challenges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single challenge
// @route GET /api/coding/challenges/:id
export const getChallenge = async (req, res) => {
  try {
    const challenge = await CodingChallenge.findById(req.params.id);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });
    res.json(challenge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Submit code solution
// @route POST /api/coding/submit
export const submitCode = async (req, res) => {
  try {
    const { challengeId, code, language } = req.body;
    
    const challenge = await CodingChallenge.findById(challengeId);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });

    const result = await evaluateCode(code, challenge);
    
    // Update challenge stats
    challenge.timesAttempted += 1;
    if (result.passed === result.total) {
      challenge.successRate = Math.round(
        ((challenge.successRate * (challenge.timesAttempted - 1)) + 100) / challenge.timesAttempted
      );
    }
    await challenge.save();

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Run code (test without submitting)
// @route POST /api/coding/run
export const runCode = async (req, res) => {
  try {
    const { challengeId, code, language } = req.body;
    
    const challenge = await CodingChallenge.findById(challengeId);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });

    // Only test visible test cases
    const visibleChallenge = {
      ...challenge.toObject(),
      testCases: challenge.testCases.filter(tc => !tc.isHidden)
    };
    
    const result = await evaluateCode(code, visibleChallenge);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
