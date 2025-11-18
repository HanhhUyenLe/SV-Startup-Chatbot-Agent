// ========================================
// GRADES ROUTES
// Student grades and academic records endpoints
// ========================================

const express = require('express');
const router = express.Router();
const gradesController = require('../controllers/grades.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

/**
 * @route   GET /api/students/grades
 * @desc    Get all grades for student
 * @query   semester, year, courseId
 * @access  Private (Student)
 */
router.get(
  '/',
  authenticate,
  isStudent,
  gradesController.getMyGrades
);

/**
 * @route   GET /api/students/grades/gpa-history
 * @desc    Get GPA history by semester
 * @access  Private (Student)
 */
router.get(
  '/gpa-history',
  authenticate,
  isStudent,
  gradesController.getGPAHistory
);

/**
 * @route   GET /api/students/grades/semester/:semester
 * @desc    Get grades for specific semester
 * @param   semester - Semester number (1, 2, 3)
 * @query   year - Academic year (e.g., 2024)
 * @access  Private (Student)
 */
router.get(
  '/semester/:semester',
  authenticate,
  isStudent,
  gradesController.getGradesBySemester
);

/**
 * @route   GET /api/students/grades/statistics
 * @desc    Get grade distribution and statistics
 * @access  Private (Student)
 */
router.get(
  '/statistics',
  authenticate,
  isStudent,
  gradesController.getGradeStatistics
);

module.exports = router;
