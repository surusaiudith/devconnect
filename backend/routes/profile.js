const express = require('express');
const User = require('../models/user');
const auth = require('../middlewares/auth');
const { uploadAvatar, uploadResume } = require('../middlewares/upload');

const router = express.Router();

/**
 * @route GET /api/profile/:id
 * Public profile by user id
 */
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route PUT /api/profile
 * Update own profile (auth required)
 */
router.put('/', auth, async (req, res) => {
  try {
    const { bio, skills, techStack, githubUrl, portfolioUrl, location } = req.body;

    // Support both "a,b,c" and ["a","b","c"]
    const skillsArr = Array.isArray(skills)
      ? skills
      : skills?.split(',').map(s => s.trim());
    const stackArr = Array.isArray(techStack)
      ? techStack
      : techStack?.split(',').map(t => t.trim());

    const updated = await User.findByIdAndUpdate(
      req.user.id, // from JWT payload
      {
        bio,
        skills: skillsArr,
        techStack: stackArr,
        githubUrl,
        portfolioUrl,
        location,
      },
      { new: true }
    ).select('-passwordHash');

    res.json({ message: 'Profile updated', user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route POST /api/profile/avatar
 * Upload profile photo (Cloudinary)
 */
router.post('/avatar', auth, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.avatarUrl = req.file.path; // Cloudinary URL
    await user.save();
    res.json({ avatarUrl: user.avatarUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route POST /api/profile/resume
 * Upload resume PDF (Cloudinary)
 */
router.post('/resume', auth, uploadResume.single('resume'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.resumeUrl = req.file.path; // Cloudinary URL
    await user.save();
    res.json({ resumeUrl: user.resumeUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
