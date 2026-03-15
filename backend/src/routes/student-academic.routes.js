// backend/src/routes/student-academic.routes.js
const express = require('express');
const router = express.Router();
const academicController = require('../controllers/student/academic.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/student/academic/stats
 * @desc    Get student's academic statistics (GPA, credits, courses)
 * @access  Private (Student only)
 */
router.get('/stats', authenticate, isStudent, academicController.getAcademicStats);

module.exports = router;
