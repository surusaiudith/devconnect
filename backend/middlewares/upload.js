const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'devconnect/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png'],
  },
});

const resumeStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'devconnect/resumes',
    allowed_formats: ['pdf'],
  },
});

const uploadAvatar = multer({ storage: avatarStorage });
const uploadResume = multer({ storage: resumeStorage });

module.exports = { uploadAvatar, uploadResume };
