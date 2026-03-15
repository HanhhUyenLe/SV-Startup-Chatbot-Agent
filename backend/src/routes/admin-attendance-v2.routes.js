/**
 * ============================================================
 * ADMIN ATTENDANCE ROUTES V2
 * ============================================================
 */

const express = require('express');
const router = express.Router();
const { param, query, body } = require('express-validator');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

const adminController = require('../controllers/admin-attendance-v2.controller');

// All routes require admin authentication
router.use(authenticate);
router.use(isAdmin);

/**
 * @route   GET /api/v2/admin/attendance/student/:studentId
 * @desc    Xem tổng quan chuyên cần của một sinh viên
 * @access  Private (Admin)
 */
router.get(
  '/student/:studentId',
  [
    param('studentId').isInt().withMessage('Student ID phải là số nguyên'),
    handleValidationErrors
  ],
  adminController.getStudentAttendance
);

/**
 * @route   GET /api/v2/admin/attendance/at-risk
 * @desc    Lấy danh sách sinh viên có nguy cơ cấm thi do chuyên cần
 * @query   threshold (default: 80), use_new_table
 * @access  Private (Admin)
 */
router.get(
  '/at-risk',
  [
    query('threshold').optional().isFloat({ min: 0, max: 100 }),
    query('use_new_table').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  adminController.getAtRiskStudents
);

/**
 * @route   GET /api/v2/admin/attendance/statistics
 * @desc    Thống kê chuyên cần toàn hệ thống
 * @query   semester, year, use_new_table
 * @access  Private (Admin)
 */
router.get(
  '/statistics',
  [
    query('semester').optional().isInt({ min: 1, max: 2 }),
    query('year').optional().isInt(),
    query('use_new_table').optional().isBoolean().toBoolean(),
    handleValidationErrors
  ],
  adminController.getAttendanceStatistics
);

/**
 * @route   PUT /api/v2/admin/attendance/:attendanceId
 * @desc    Sửa một bản ghi điểm danh (Admin override)
 * @access  Private (Admin)
 */
router.put(
  '/:attendanceId',
  [
    param('attendanceId').isInt().withMessage('Attendance ID phải là số nguyên'),
    body('status')
      .optional()
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('Status phải là: present, absent, late, hoặc excused'),
    body('notes').optional().isString(),
    body('use_new_table').optional().isBoolean(),
    handleValidationErrors
  ],
  adminController.updateAttendanceRecord
);

module.exports = router;
