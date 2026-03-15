// backend/src/routes/student-attendance.routes.js
const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/student/attendance.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/student/attendance/stats
 * @desc    Get student's attendance statistics
 * @access  Private (Student only)
 */
router.get('/stats', authenticate, isStudent, attendanceController.getAttendanceStats);

module.exports = router;
