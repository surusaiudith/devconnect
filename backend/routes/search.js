const express = require('express');
const User = require('../models/user');

const router = express.Router();

/**
 * @route GET /api/search/users
 * Search developers by skill, name, or location
 * ?q=react&location=NYC
 */
router.get('/users', async (req, res) => {
  try {
    const { q, location } = req.query;

    let filter = {};
    if (q) filter.$text = { $search: q };
    if (location) filter.location = new RegExp(location, 'i'); // case-insensitive

    const users = await User.find(filter).select('-passwordHash').limit(20);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route GET /api/search/posts
 * Filter posts by tech stack/tag
 * ?tag=node
 */
router.get('/posts', async (req, res) => {
  try {
    const { tag } = req.query;
    let filter = {};
    if (tag) filter.techTags = new RegExp(tag, 'i');

    const posts = await require('../models/Post')
      .find(filter)
      .populate('user', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
