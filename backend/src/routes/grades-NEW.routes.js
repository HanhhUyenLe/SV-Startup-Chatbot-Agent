// ========================================
// GRADES ROUTES - UPDATED
// Uses new GradeService-based controller
// After database optimization (student_grades table)
// ========================================

const express = require('express');
const router = express.Router();
const gradesController = require('../controllers/grades-NEW.controller');
const { authenticate, isStudent, isInstructor, isAdmin } = require('../middlewares/auth.middleware');

// ========================================
// STUDENT ENDPOINTS
// ========================================

/**
 * @route   GET /api/students/grades
 * @desc    Get all grades for authenticated student with optional filters
 * @query   semester - Filter by semester (1, 2, 3) [optional]
 * @query   year - Filter by academic year [optional]
 * @query   courseId - Filter by specific course [optional]
 * @access  Private (Student)
 * 
 * Example: GET /api/students/grades?semester=1&year=2024
 */
router.get(
  '/',
  authenticate,
  isStudent,
  gradesController.getMyGrades
);

/**
 * @route   GET /api/students/grades/transcript
 * @desc    Get complete academic transcript with all semesters and GPAs
 * @access  Private (Student)
 * 
 * Returns:
 * - Student info (name, student code, major)
 * - All semesters with courses and grades
 * - Semester GPAs and cumulative GPA
 * - Grade distribution statistics
 */
router.get(
  '/transcript',
  authenticate,
  isStudent,
  gradesController.getTranscript
);

/**
 * @route   GET /api/students/grades/gpa-history
 * @desc    Get GPA progression over all semesters
 * @access  Private (Student)
 * 
 * Returns:
 * - Semester-by-semester GPA history
 * - Cumulative GPA progression
 * - Statistics (highest/lowest/average semester GPA)
 */
router.get(
  '/gpa-history',
  authenticate,
  isStudent,
  gradesController.getGPAHistory
);

/**
 * @route   GET /api/students/grades/semester/:semester
 * @desc    Get grades for specific semester and year
 * @param   semester - Semester number (1, 2, 3)
 * @query   year - Academic year (required, e.g., 2024)
 * @access  Private (Student)
 * 
 * Example: GET /api/students/grades/semester/1?year=2024
 */
router.get(
  '/semester/:semester',
  authenticate,
  isStudent,
  gradesController.getGradesBySemester
);

/**
 * @route   GET /api/students/grades/statistics
 * @desc    Get grade distribution and performance statistics
 * @access  Private (Student)
 * 
 * Returns:
 * - Grade distribution (A+, A, B+, etc.)
 * - Performance metrics (pass rate, cumulative GPA)
 * - Score statistics (average, highest, lowest)
 */
router.get(
  '/statistics',
  authenticate,
  isStudent,
  gradesController.getGradeStatistics
);

// ========================================
// INSTRUCTOR/ADMIN ENDPOINTS
// ========================================

/**
 * @route   POST /api/grades
 * @desc    Record new grade for a student
 * @body    studentId - Student ID (required)
 * @body    courseId - Course ID (required)
 * @body    semester - Semester number 1/2/3 (required)
 * @body    year - Academic year (required)
 * @body    midtermScore - Midterm exam score 0-10 [optional]
 * @body    finalScore - Final exam score 0-10 [optional]
 * @access  Private (Instructor/Admin)
 * 
 * Example body:
 * {
 *   "studentId": 123,
 *   "courseId": 456,
 *   "semester": 1,
 *   "year": 2024,
 *   "midtermScore": 8.5,
 *   "finalScore": 9.0
 * }
 * 
 * Auto-calculates:
 * - overall_score = midterm * 0.4 + final * 0.6
 * - grade = Letter grade (A+, A, B+, etc.)
 */
router.post(
  '/',
  authenticate,
  isInstructor, // or isAdmin
  gradesController.recordGrade
);

/**
 * @route   GET /api/grades/course/:courseId
 * @desc    Get all student grades for a specific course
 * @param   courseId - Course ID
 * @query   semester - Filter by semester [optional]
 * @query   year - Filter by year [optional]
 * @access  Private (Instructor/Admin)
 * 
 * Example: GET /api/grades/course/456?semester=1&year=2024
 * 
 * Returns:
 * - List of all students enrolled in the course
 * - Their scores and grades
 * - Course statistics (average, grade distribution)
 */
router.get(
  '/course/:courseId',
  authenticate,
  isInstructor, // or isAdmin
  gradesController.getCourseGrades
);

/**
 * @route   GET /api/grades/at-risk
 * @desc    Get list of at-risk students (GPA < 2.0 or F grades)
 * @query   semester - Filter by semester [optional]
 * @query   year - Filter by year [optional]
 * @access  Private (Admin/Academic Advisor)
 * 
 * Example: GET /api/grades/at-risk?semester=1&year=2024
 * 
 * Returns:
 * - Students with GPA < 2.0
 * - Students with F grades
 * - Risk level classification (HIGH/MEDIUM/LOW)
 */
router.get(
  '/at-risk',
  authenticate,
  isAdmin,
  gradesController.getAtRiskStudents
);

// ========================================
// LEGACY COMPATIBILITY (if needed)
// ========================================

/**
 * @route   GET /api/grades/student/:studentId
 * @desc    Get grades for specific student (Admin view)
 * @param   studentId - Student ID
 * @access  Private (Admin)
 * 
 * Note: This is an admin-only endpoint to view any student's grades
 * Students should use GET /api/students/grades instead
 */
router.get(
  '/student/:studentId',
  authenticate,
  isAdmin,
  async (req, res) => {
    try {
      const GradeService = require('../services/GradeService');
      const studentId = parseInt(req.params.studentId);
      
      const grades = await GradeService.getStudentGrades(studentId);
      const gpaData = await GradeService.calculateGPA(studentId);

      res.json({
        success: true,
        data: {
          studentId,
          grades,
          gpa: gpaData.gpa,
          totalCredits: gpaData.total_credits
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: { code: 'FETCH_ERROR', message: error.message }
      });
    }
  }
);

module.exports = router;
