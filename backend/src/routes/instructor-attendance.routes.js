const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

const instructorAttendanceController = require('../controllers/instructor-attendance.controller');

/**
 * All routes require instructor authentication
 */
router.use(authenticate);
router.use(authorize(['instructor', 'admin']));

/**
 * @route   GET /api/instructors/attendance
 * @desc    Get attendance records for instructor's courses
 * @access  Private (Instructor)
 */
router.get(
  '/',
  [
    query('schedule_id').optional().isInt(),
    query('course_id').optional().isInt(),
    query('date_from').optional().isDate(),
    query('date_to').optional().isDate(),
    query('student_id').optional().isInt(),
    query('status').optional().isIn(['present', 'absent', 'late', 'excused']),
    handleValidationErrors
  ],
  instructorAttendanceController.getAttendanceRecords
);

/**
 * @route   GET /api/instructors/attendance/roster
 * @desc    Get roster and existing attendance for a schedule
 * @access  Private (Instructor)
 */
router.get(
  '/roster',
  [
    query('schedule_id').isInt().withMessage('Schedule ID must be an integer'),
    query('date').isDate().withMessage('Date must be a valid date'),
    query('search').optional().isString(),
    handleValidationErrors
  ],
  instructorAttendanceController.getAttendanceRoster
);

/**
 * @route   POST /api/instructors/attendance
 * @desc    Record attendance for students
 * @access  Private (Instructor)
 */
router.post(
  '/',
  [
    body('schedule_id').isInt().withMessage('Schedule ID must be an integer'),
    body('date').isDate().withMessage('Date must be a valid date'),
    body('students').isArray({ min: 1 }).withMessage('Students array is required'),
    body('students.*.student_id').isInt().withMessage('Student ID must be an integer'),
    body('students.*.status')
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('Status must be one of: present, absent, late, excused'),
    body('students.*.note').optional().isString(),
    handleValidationErrors
  ],
  instructorAttendanceController.recordAttendance
);

/**
 * @route   GET /api/instructors/attendance/summary/:scheduleId
 * @desc    Get attendance summary for a schedule
 * @access  Private (Instructor)
 */
router.get(
  '/summary/:scheduleId',
  [
    param('scheduleId').isInt().withMessage('Schedule ID must be an integer'),
    handleValidationErrors
  ],
  instructorAttendanceController.getAttendanceSummary
);

/**
 * @route   GET /api/instructors/attendance/export/:scheduleId
 * @desc    Export attendance to Excel
 * @access  Private (Instructor)
 */
router.get(
  '/export/:scheduleId',
  [
    param('scheduleId').isInt().withMessage('Schedule ID must be an integer'),
    query('date_from').optional().isDate(),
    query('date_to').optional().isDate(),
    handleValidationErrors
  ],
  instructorAttendanceController.exportAttendance
);

module.exports = router;
