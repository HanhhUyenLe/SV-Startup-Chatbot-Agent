// ========================================
// ATTENDANCE ROUTES
// Student attendance tracking endpoints
// ========================================

const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/attendance
 * @desc    Get all attendance records for student
 * @query   semester, year, courseId, status
 * @access  Private (Student)
 */
router.get(
  '/',
  authenticate,
  isStudent,
  attendanceController.getMyAttendance
);

/**
 * @route   GET /api/students/attendance/course/:courseId
 * @desc    Get attendance for specific course
 * @param   courseId - Course ID
 * @query   semester, year
 * @access  Private (Student)
 */
router.get(
  '/course/:courseId',
  authenticate,
  isStudent,
  attendanceController.getAttendanceByCourse
);

/**
 * @route   GET /api/students/attendance/statistics
 * @desc    Get attendance statistics summary
 * @query   semester, year
 * @access  Private (Student)
 */
router.get(
  '/statistics',
  authenticate,
  isStudent,
  attendanceController.getAttendanceStatistics
);

/**
 * @route   POST /api/students/attendance/excuse
 * @desc    Submit excuse for absence
 * @body    attendanceRecordId, reason, attachmentUrl
 * @access  Private (Student)
 */
router.post(
  '/excuse',
  authenticate,
  isStudent,
  attendanceController.submitExcuse
);

module.exports = router;
