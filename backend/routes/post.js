const express = require('express');
const Post = require('../models/Post');
const auth = require('../middlewares/auth');
const User = require('../models/user');

const router = express.Router();

/**
 * @route POST /api/posts
 * Create post
 */
router.post('/', auth, async (req, res) => {
  try {
    const { content, techTags } = req.body;
    if (!content) return res.status(400).json({ message: 'Content required' });

    const post = await Post.create({
      user: req.user._id,
      content,
      techTags: techTags?.split(',').map(t => t.trim()) || [],
    });

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route GET /api/posts/feed
 * Get feed (posts from people I follow + me)
 */
router.get('/feed', auth, async (req, res) => {
  try {
    const following = req.user.following.map(f => f.toString());
    const ids = [...following, req.user._id.toString()];

    const posts = await Post.find({ user: { $in: ids } })
      .populate('user', 'name avatarUrl')
      .populate('comments.user', 'name avatarUrl')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route GET /api/posts/:id
 * Get single post
 */
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'name avatarUrl')
      .populate('comments.user', 'name avatarUrl');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route PUT /api/posts/:id
 * Update post (only owner)
 */
router.put('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Not found' });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    post.content = req.body.content || post.content;
    post.techTags = req.body.techTags?.split(',').map(t => t.trim()) || post.techTags;
    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route DELETE /api/posts/:id
 * Delete post (only owner)
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Not found' });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route POST /api/posts/:id/like
 * Like/unlike post
 */
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Not found' });

    const userId = req.user._id.toString();
    if (post.likes.map(l => l.toString()).includes(userId)) {
      post.likes = post.likes.filter(l => l.toString() !== userId);
    } else {
      post.likes.push(userId);
    }
    await post.save();

    res.json({ likes: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route POST /api/posts/:id/comment
 * Add comment
 */
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Text required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Not found' });

    post.comments.push({ user: req.user._id, text });
    await post.save();

    res.status(201).json(post.comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
