const jwt = require('jsonwebtoken');
const User = require('../models/user');

async function auth(req, res, next) {
  try {
    const token = req.cookies?.token || req.headers['authorization']?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Not authenticated' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-passwordHash');
    if (!req.user) return res.status(401).json({ message: 'User not found' });

    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = auth;
