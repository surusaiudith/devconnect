const express = require('express');
const User = require('../models/user');
const auth = require('../middlewares/auth');

const router = express.Router();

/**
 * @route POST /api/follow/:id
 * Follow or unfollow another user
 */
router.post('/:id', auth, async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const isFollowing = req.user.following
      .map(f => f.toString())
      .includes(req.params.id);

    if (isFollowing) {
      // unfollow
      req.user.following = req.user.following.filter(f => f.toString() !== req.params.id);
      target.followers = target.followers.filter(f => f.toString() !== req.user._id.toString());
    } else {
      // follow
      req.user.following.push(target._id);
      target.followers.push(req.user._id);
    }

    await req.user.save();
    await target.save();

    res.json({ following: req.user.following.length, followers: target.followers.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route GET /api/follow/followers/:id
 * List followers of a user
 */
router.get('/followers/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('followers', 'name avatarUrl');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.followers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route GET /api/follow/following/:id
 * List following of a user
 */
router.get('/following/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('following', 'name avatarUrl');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.following);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
