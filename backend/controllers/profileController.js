import User from '../models/User.js';

// @desc Get user profile
// @route GET /api/profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update user profile
// @route PUT /api/profile
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, skills, experience, education, targetRole, bio, linkedin, github, avatar } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (skills) user.skills = skills;
    if (experience) user.experience = experience;
    if (education) user.education = education;
    if (targetRole) user.targetRole = targetRole;
    if (bio) user.bio = bio;
    if (linkedin) user.linkedin = linkedin;
    if (github) user.github = github;
    if (avatar) user.avatar = avatar;

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      skills: updatedUser.skills,
      experience: updatedUser.experience,
      education: updatedUser.education,
      targetRole: updatedUser.targetRole,
      bio: updatedUser.bio,
      linkedin: updatedUser.linkedin,
      github: updatedUser.github,
      avatar: updatedUser.avatar,
      role: updatedUser.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
