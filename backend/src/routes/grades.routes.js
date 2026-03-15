// ========================================
// GRADES ROUTES
// Student grades and academic records endpoints
// ========================================

const express = require('express');
const router = express.Router();
const gradesController = require('../controllers/grades.controller');
const { authenticate, isStudent } = require('../middlewares/auth.middleware');

// 🔍 DEBUG: Log all registered routes
console.log('📊 [DEBUG] Grades routes file loaded');
console.log('📊 [DEBUG] exportToExcel function exists:', typeof gradesController.exportToExcel);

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
 * @route   GET /api/students/grades/transcript
 * @desc    Get complete academic transcript (JSON or Excel based on Accept header)
 * @access  Private (Student)
 */
router.get(
  '/transcript',
  authenticate,
  isStudent,
  (req, res, next) => {
    // Check if client wants Excel export via query param
    if (req.query.format === 'excel') {
      console.log('📊 [DEBUG] Excel export requested via /transcript?format=excel');
      return gradesController.exportToExcel(req, res);
    }
    console.log('📊 [DEBUG] JSON transcript requested');
    next();
  },
  gradesController.getTranscript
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

/**
 * @route   GET /api/students/grades/export
 * @desc    Export grades to Excel
 * @access  Private (Student)
 */
router.get(
  '/export',
  authenticate,
  isStudent,
  (req, res, next) => {
    console.log('📊 [DEBUG] Export route hit! User:', req.user?.id);
    next();
  },
  gradesController.exportToExcel
);

// 🔍 DEBUG: Log all routes after registration
console.log('📊 [DEBUG] Registered routes:');
router.stack.forEach(layer => {
  if (layer.route) {
    console.log(`  ${Object.keys(layer.route.methods).join(',').toUpperCase()} ${layer.route.path}`);
  }
});

module.exports = router;
