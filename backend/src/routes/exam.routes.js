// ========================================
// EXAM SCHEDULE ROUTES
// Student exam schedule viewing endpoints
// ========================================

const express = require('express');
const router = express.Router();
const examController = require('../controllers/exam.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/exams
 * @desc    Get all exams for student
 * @query   semester, year, upcoming
 * @access  Private (Student)
 * @example /api/students/exams?semester=1&year=2024
 */
router.get(
  '/',
  authenticate,
  isStudent,
  examController.getMyExams
);

/**
 * @route   GET /api/students/exams/upcoming
 * @desc    Get upcoming exams (next 30 days)
 * @access  Private (Student)
 * @example /api/students/exams/upcoming
 */
router.get(
  '/upcoming',
  authenticate,
  isStudent,
  examController.getUpcomingExams
);

/**
 * @route   GET /api/students/exams/calendar
 * @desc    Get exam calendar (grouped by month)
 * @query   year - Academic year
 * @access  Private (Student)
 * @example /api/students/exams/calendar?year=2024
 */
router.get(
  '/calendar',
  authenticate,
  isStudent,
  examController.getExamCalendar
);

/**
 * @route   GET /api/students/exams/conflicts
 * @desc    Check for exam conflicts (same day exams)
 * @query   semester, year
 * @access  Private (Student)
 * @example /api/students/exams/conflicts?semester=1&year=2024
 */
router.get(
  '/conflicts',
  authenticate,
  isStudent,
  examController.checkExamConflicts
);

/**
 * @route   GET /api/students/exams/statistics
 * @desc    Get exam statistics summary
 * @query   semester, year
 * @access  Private (Student)
 * @example /api/students/exams/statistics?year=2024
 */
router.get(
  '/statistics',
  authenticate,
  isStudent,
  examController.getExamStatistics
);

/**
 * @route   GET /api/students/exams/semester/:semester
 * @desc    Get exams for specific semester
 * @param   semester - Semester number (1, 2, 3)
 * @query   year - Academic year
 * @access  Private (Student)
 * @example /api/students/exams/semester/1?year=2024
 */
router.get(
  '/semester/:semester',
  authenticate,
  isStudent,
  examController.getExamsBySemester
);

module.exports = router;
