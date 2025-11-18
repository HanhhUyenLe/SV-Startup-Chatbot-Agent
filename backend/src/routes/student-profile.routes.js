// backend/src/routes/student-profile.routes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const profileController = require('../controllers/student/profile.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/avatars');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for avatar upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: studentId_timestamp.ext
    const studentId = req.user.student_id;
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `student_${studentId}_${timestamp}${ext}`);
  }
});

// File filter - only allow images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpg, jpeg, png, gif)'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB max
  },
  fileFilter: fileFilter
});

/**
 * @route   GET /api/student/profile
 * @desc    Get current student's profile
 * @access  Private (Student only)
 */
router.get('/', authenticate, isStudent, profileController.getProfile);

/**
 * @route   PUT /api/student/profile
 * @desc    Update student profile (phone, address, date_of_birth, gender)
 * @access  Private (Student only)
 */
router.put('/', authenticate, isStudent, profileController.updateProfile);

/**
 * @route   PUT /api/student/password
 * @desc    Change password
 * @access  Private (Student only)
 */
router.put('/password', authenticate, isStudent, profileController.changePassword);

/**
 * @route   POST /api/student/avatar
 * @desc    Upload avatar/profile photo
 * @access  Private (Student only)
 */
router.post('/avatar', authenticate, isStudent, upload.single('avatar'), profileController.uploadAvatar);

module.exports = router;
