const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

const instructorGradesController = require('../controllers/instructor-grades.controller');

/**
 * All routes require instructor authentication
 */
router.use(authenticate);
router.use(authorize(['instructor', 'admin']));

/**
 * @route   GET /api/instructors/grades
 * @desc    Get grades for instructor's courses
 * @access  Private (Instructor)
 */
router.get(
  '/',
  [
    query('course_id').optional().isInt(),
    query('semester').optional().isString(),
    query('academic_year').optional().isInt(),
    query('student_id').optional().isInt(),
    handleValidationErrors
  ],
  instructorGradesController.getGrades
);

/**
 * @route   POST /api/instructors/grades
 * @desc    Input/Update grades for students
 * @access  Private (Instructor)
 */
router.post(
  '/',
  [
    body('course_id').isInt().withMessage('Course ID must be an integer'),
    body('semester').notEmpty().withMessage('Semester is required'),
    body('academic_year').isInt().withMessage('Academic year must be an integer'),
    body('students').isArray({ min: 1 }).withMessage('Students array is required'),
    body('students.*.student_id').isInt().withMessage('Student ID must be an integer'),
    body('students.*.midterm_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Midterm score must be between 0 and 10'),
    body('students.*.final_score')
      .optional()
      .isFloat({ min: 0, max: 10 })
      .withMessage('Final score must be between 0 and 10'),
    body('students.*.overall_score')
      .isFloat({ min: 0, max: 10 })
      .withMessage('Overall score must be between 0 and 10'),
    body('students.*.note').optional().isString(),
    handleValidationErrors
  ],
  instructorGradesController.inputGrades
);

/**
 * @route   GET /api/instructors/grades/statistics/:courseId
 * @desc    Get grade statistics for a course
 * @access  Private (Instructor)
 */
router.get(
  '/statistics/:courseId',
  [
    param('courseId').isInt().withMessage('Course ID must be an integer'),
    query('semester').optional().isString(),
    query('academic_year').optional().isInt(),
    handleValidationErrors
  ],
  instructorGradesController.getGradeStatistics
);

/**
 * @route   GET /api/instructors/grades/export/:courseId
 * @desc    Export grades to Excel
 * @access  Private (Instructor)
 */
router.get(
  '/export/:courseId',
  [
    param('courseId').isInt().withMessage('Course ID must be an integer'),
    query('semester').optional().isString(),
    query('academic_year').optional().isInt(),
    handleValidationErrors
  ],
  instructorGradesController.exportGrades
);

/**
 * @route   GET /api/instructors/grades/courses
 * @desc    Get instructor's courses
 * @access  Private (Instructor)
 */
router.get(
  '/courses',
  instructorGradesController.getMyCourses
);

/**
 * @route   GET /api/instructors/grades/course/:courseId/students
 * @desc    Get course students with grades
 * @access  Private (Instructor)
 */
router.get(
  '/course/:courseId/students',
  [
    param('courseId').isInt().withMessage('Course ID must be an integer'),
    handleValidationErrors
  ],
  instructorGradesController.getCourseStudents
);

/**
 * @route   PUT /api/instructors/grades/student/:studentId/course/:courseId
 * @desc    Update single student grade
 * @access  Private (Instructor)
 */
router.put(
  '/student/:studentId/course/:courseId',
  [
    param('studentId').isInt().withMessage('Student ID must be an integer'),
    param('courseId').isInt().withMessage('Course ID must be an integer'),
    body('attendance_score').optional().isFloat({ min: 0, max: 10 }),
    body('midterm_score').optional().isFloat({ min: 0, max: 10 }),
    body('final_score').optional().isFloat({ min: 0, max: 10 }),
    body('other_score').optional().isFloat({ min: 0, max: 10 }),
    body('note').optional().isString(),
    handleValidationErrors
  ],
  instructorGradesController.updateStudentGrade
);

/**
 * @route   POST /api/instructors/grades/batch-update
 * @desc    Batch update grades
 * @access  Private (Instructor)
 */
router.post(
  '/batch-update',
  [
    body('courseId').isInt().withMessage('Course ID is required'),
    body('grades').isArray({ min: 1 }).withMessage('Grades array is required'),
    handleValidationErrors
  ],
  instructorGradesController.batchUpdateGrades
);

/**
 * @route   GET /api/instructors/grades/audit-log/:studentId/:courseId
 * @desc    Get grade audit log
 * @access  Private (Instructor)
 */
router.get(
  '/audit-log/:studentId/:courseId',
  [
    param('studentId').isInt().withMessage('Student ID must be an integer'),
    param('courseId').isInt().withMessage('Course ID must be an integer'),
    handleValidationErrors
  ],
  instructorGradesController.getGradeAuditLog
);

module.exports = router;
