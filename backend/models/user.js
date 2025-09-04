const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },

    avatarUrl: String,
    bio: { type: String, maxlength: 300 },
    skills: [{ type: String, trim: true }],
    techStack: [{ type: String, trim: true }],
    githubUrl: String,
    portfolioUrl: String,
    resumeUrl: String,
    location: String,

    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// text index to enable search later
userSchema.index({ name: 'text', bio: 'text', skills: 'text',location: 'text' });

module.exports = mongoose.model('User', userSchema);
