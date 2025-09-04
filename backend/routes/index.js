const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');

// health
router.get('/', (req, res) => {
  res.json({ api: 'DevConnect v1' });
});

// protected test
router.get('/me', auth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
