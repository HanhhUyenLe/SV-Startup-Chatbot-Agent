/**
 * ============================================================
 * STUDENT ATTENDANCE ROUTES V2
 * ============================================================
 */

const express = require('express');
const router = express.Router();
const { param, query } = require('express-validator');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

const studentController = require('../controllers/student-attendance-v2.controller');

// All routes require student authentication
router.use(authenticate);
router.use(isStudent);

/**
 * @route   GET /api/v2/students/attendance/summary
 * @desc    Xem tổng quan chuyên cần của sinh viên
 * @access  Private (Student)
 */
router.get(
  '/summary',
  studentController.getMyAttendanceSummary
);

/**
 * @route   GET /api/v2/students/attendance/warnings
 * @desc    Kiểm tra cảnh báo chuyên cần
 * @access  Private (Student)
 */
router.get(
  '/warnings',
  studentController.getAttendanceWarnings
);

/**
 * @route   GET /api/v2/students/attendance/course/:courseId
 * @desc    Xem chi tiết chuyên cần của một môn học
 * @access  Private (Student)
 */
router.get(
  '/course/:courseId',
  [
    param('courseId').isInt().withMessage('Course ID phải là số nguyên'),
    query('use_new_table').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  studentController.getAttendanceByCourse
);

module.exports = router;
