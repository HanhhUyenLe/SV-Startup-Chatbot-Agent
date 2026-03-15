const express = require('express');

const router = express.Router();
const { query } = require('express-validator');
const { authenticate } = require('../../middlewares/auth.middleware');
const { isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const reportsController = require('../../controllers/admin/reports.controller');

/**
 * @swagger
 * components:
 *   schemas:
 *     DashboardSummary:
 *       type: object
 *       properties:
 *         overview:
 *           type: object
 *           properties:
 *             total_students:
 *               type: integer
 *             total_instructors:
 *               type: integer
 *             total_courses:
 *               type: integer
 *             total_faculties:
 *               type: integer
 *             attendance_rate_30d:
 *               type: number
 *         enrollment_by_faculty:
 *           type: array
 *           items:
 *             type: object
 * 
 *     StudentPerformance:
 *       type: object
 *       properties:
 *         students:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               student_id:
 *                 type: integer
 *               student_code:
 *                 type: string
 *               full_name:
 *                 type: string
 *               attendance:
 *                 type: object
 *                 properties:
 *                   total_sessions:
 *                     type: integer
 *                   attendance_rate:
 *                     type: number
 */

/**
 * @swagger
 * /api/admin/reports/dashboard:
 *   get:
 *     summary: Get admin dashboard summary
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/DashboardSummary'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/dashboard',
  authenticate,
  isAdmin,
  reportsController.getDashboard
);

/**
 * @swagger
 * /api/admin/reports/student-performance:
 *   get:
 *     summary: Get student performance report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: student_id
 *         schema:
 *           type: integer
 *         description: Filter by student ID
 *       - in: query
 *         name: major_id
 *         schema:
 *           type: integer
 *         description: Filter by major ID
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., 2024-1)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, graduated, suspended]
 *         description: Filter by student status
 *     responses:
 *       200:
 *         description: Student performance report retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/student-performance',
  authenticate,
  isAdmin,
  [
    query('student_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('student_id must be a positive integer'),
    query('major_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('major_id must be a positive integer'),
    query('semester')
      .optional()
      .isString()
      .withMessage('semester must be a string'),
    query('status')
      .optional()
      .isIn(['active', 'inactive', 'graduated', 'suspended'])
      .withMessage('status must be active, inactive, graduated, or suspended')
  ],
  handleValidationErrors,
  reportsController.getStudentPerformance
);

/**
 * @swagger
 * /api/admin/reports/course-performance:
 *   get:
 *     summary: Get course performance report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *         description: Filter by course ID
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., 2024-1)
 *       - in: query
 *         name: faculty_id
 *         schema:
 *           type: integer
 *         description: Filter by faculty ID
 *     responses:
 *       200:
 *         description: Course performance report retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/course-performance',
  authenticate,
  isAdmin,
  [
    query('course_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('course_id must be a positive integer'),
    query('semester')
      .optional()
      .isString()
      .withMessage('semester must be a string'),
    query('faculty_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('faculty_id must be a positive integer')
  ],
  handleValidationErrors,
  reportsController.getCoursePerformance
);

/**
 * @swagger
 * /api/admin/reports/instructor-workload:
 *   get:
 *     summary: Get instructor workload report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: instructor_id
 *         schema:
 *           type: integer
 *         description: Filter by instructor ID
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., 2024-1)
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *         description: Filter by department
 *     responses:
 *       200:
 *         description: Instructor workload report retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/instructor-workload',
  authenticate,
  isAdmin,
  [
    query('instructor_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('instructor_id must be a positive integer'),
    query('semester')
      .optional()
      .isString()
      .withMessage('semester must be a string'),
    query('department')
      .optional()
      .isString()
      .withMessage('department must be a string')
  ],
  handleValidationErrors,
  reportsController.getInstructorWorkload
);

/**
 * @swagger
 * /api/admin/reports/attendance-summary:
 *   get:
 *     summary: Get attendance summary report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., 2024-1)
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *         description: Filter by course ID
 *       - in: query
 *         name: faculty_id
 *         schema:
 *           type: integer
 *         description: Filter by faculty ID
 *     responses:
 *       200:
 *         description: Attendance summary report retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/attendance-summary',
  authenticate,
  isAdmin,
  [
    query('date_from')
      .optional()
      .isDate()
      .withMessage('date_from must be in YYYY-MM-DD format'),
    query('date_to')
      .optional()
      .isDate()
      .withMessage('date_to must be in YYYY-MM-DD format'),
    query('semester')
      .optional()
      .isString()
      .withMessage('semester must be a string'),
    query('course_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('course_id must be a positive integer'),
    query('faculty_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('faculty_id must be a positive integer')
  ],
  handleValidationErrors,
  reportsController.getAttendanceSummary
);

/**
 * @swagger
 * /api/admin/reports/enrollment-trends:
 *   get:
 *     summary: Get enrollment trends report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year_from
 *         schema:
 *           type: integer
 *         description: Start year (e.g., 2020)
 *       - in: query
 *         name: year_to
 *         schema:
 *           type: integer
 *         description: End year (e.g., 2024)
 *       - in: query
 *         name: major_id
 *         schema:
 *           type: integer
 *         description: Filter by major ID
 *       - in: query
 *         name: faculty_id
 *         schema:
 *           type: integer
 *         description: Filter by faculty ID
 *     responses:
 *       200:
 *         description: Enrollment trends report retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/enrollment-trends',
  authenticate,
  isAdmin,
  [
    query('year_from')
      .optional()
      .isInt({ min: 1900, max: 2100 })
      .withMessage('year_from must be a valid year'),
    query('year_to')
      .optional()
      .isInt({ min: 1900, max: 2100 })
      .withMessage('year_to must be a valid year'),
    query('major_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('major_id must be a positive integer'),
    query('faculty_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('faculty_id must be a positive integer')
  ],
  handleValidationErrors,
  reportsController.getEnrollmentTrends
);

/**
 * @swagger
 * /api/admin/reports/faculty-statistics:
 *   get:
 *     summary: Get faculty statistics report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: faculty_id
 *         schema:
 *           type: integer
 *         description: Filter by faculty ID
 *     responses:
 *       200:
 *         description: Faculty statistics report retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/faculty-statistics',
  authenticate,
  isAdmin,
  [
    query('faculty_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('faculty_id must be a positive integer')
  ],
  handleValidationErrors,
  reportsController.getFacultyStatistics
);

/**
 * @swagger
 * /api/admin/reports/grade-distribution:
 *   get:
 *     summary: Get grade distribution report
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *         description: Filter by course ID
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., 2024-1)
 *       - in: query
 *         name: major_id
 *         schema:
 *           type: integer
 *         description: Filter by major ID
 *     responses:
 *       200:
 *         description: Grade distribution report retrieved successfully (mock data)
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/grade-distribution',
  authenticate,
  isAdmin,
  [
    query('course_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('course_id must be a positive integer'),
    query('semester')
      .optional()
      .isString()
      .withMessage('semester must be a string'),
    query('major_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('major_id must be a positive integer')
  ],
  handleValidationErrors,
  reportsController.getGradeDistribution
);

/**
 * @swagger
 * /api/admin/reports/overview:
 *   get:
 *     summary: Get comprehensive admin overview
 *     tags: [Reports - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester (e.g., 2024-1)
 *     responses:
 *       200:
 *         description: Admin overview retrieved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 *       500:
 *         description: Internal server error
 */
router.get(
  '/overview',
  authenticate,
  isAdmin,
  [
    query('semester')
      .optional()
      .isString()
      .withMessage('semester must be a string')
  ],
  handleValidationErrors,
  reportsController.getOverview
);

module.exports = router;
