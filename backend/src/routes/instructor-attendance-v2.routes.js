/**
 * ============================================================
 * INSTRUCTOR ATTENDANCE ROUTES V2
 * ============================================================
 * Sử dụng AttendanceService để đảm bảo logic đồng nhất
 */

const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

const instructorController = require('../controllers/instructor-attendance-v2.controller');

// All routes require instructor or admin authentication
router.use(authenticate);
router.use(authorize(['instructor', 'admin']));

/**
 * @route   GET /api/v2/instructors/my-courses
 * @desc    Lấy danh sách môn học giảng viên đang giảng dạy
 * @access  Private (Instructor)
 */
router.get(
  '/my-courses',
  [
    query('use_new_table').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  instructorController.getMyCourses
);

/**
 * @route   GET /api/v2/instructors/attendance/roster
 * @desc    Lấy danh sách sinh viên để điểm danh cho một buổi học
 * @query   schedule_id, date, use_new_table
 * @access  Private (Instructor)
 */
router.get(
  '/attendance/roster',
  [
    query('schedule_id').isInt().withMessage('Schedule ID phải là số nguyên'),
    query('date').isDate().withMessage('Ngày không hợp lệ (format: YYYY-MM-DD)'),
    query('use_new_table').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  instructorController.getAttendanceRoster
);

/**
 * @route   POST /api/v2/instructors/attendance
 * @desc    Lưu điểm danh cho một buổi học
 * @body    { schedule_id, date, students: [{ student_id, status, note }], use_new_table }
 * @access  Private (Instructor)
 */
router.post(
  '/attendance',
  [
    body('schedule_id').isInt().withMessage('Schedule ID phải là số nguyên'),
    body('date').isDate().withMessage('Ngày không hợp lệ (format: YYYY-MM-DD)'),
    body('use_new_table').optional().isBoolean(),
    body('students').isArray({ min: 1 }).withMessage('Danh sách sinh viên không được rỗng'),
    body('students.*.student_id').isInt().withMessage('Student ID phải là số nguyên'),
    body('students.*.status')
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('Status phải là: present, absent, late, hoặc excused'),
    body('students.*.note').optional().isString(),
    handleValidationErrors
  ],
  instructorController.recordAttendance
);

/**
 * @route   GET /api/v2/instructors/attendance/summary
 * @desc    Xem tổng quan điểm danh của một lớp
 * @query   schedule_id, use_new_table
 * @access  Private (Instructor)
 */
router.get(
  '/attendance/summary',
  [
    query('schedule_id').isInt().withMessage('Schedule ID phải là số nguyên'),
    query('use_new_table').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  instructorController.getAttendanceSummary
);

module.exports = router;
