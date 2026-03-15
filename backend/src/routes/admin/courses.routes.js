const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const coursesController = require('../../controllers/admin/courses.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Courses
 *   description: Course management endpoints (Admin only)
 */

/**
 * @swagger
 * /api/admin/courses:
 *   get:
 *     summary: Get all courses
 *     description: Get list of all courses with pagination, search, and filters
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by course code or name
 *       - in: query
 *         name: program_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: semester
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 3
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: created_at
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *     responses:
 *       200:
 *         description: Courses retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  coursesController.getAllCourses
);

/**
 * @swagger
 * /api/admin/courses/{id}:
 *   get:
 *     summary: Get course by ID
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Course found
 *       404:
 *         description: Course not found
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  coursesController.getCourseById
);

/**
 * @swagger
 * /api/admin/courses:
 *   post:
 *     summary: Create new course
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - name
 *               - credits
 *             properties:
 *               code:
 *                 type: string
 *                 example: CS101
 *               name:
 *                 type: string
 *                 example: Nhập môn Lập trình
 *               credits:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *                 example: 3
 *               description:
 *                 type: string
 *               program_id:
 *                 type: integer
 *               semester:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 3
 *               year:
 *                 type: integer
 *               instructor_id:
 *                 type: integer
 *               max_students:
 *                 type: integer
 *               prerequisites:
 *                 type: string
 *     responses:
 *       201:
 *         description: Course created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Course code already exists
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('code')
      .notEmpty()
      .withMessage('Course code is required')
      .isLength({ min: 2, max: 20 })
      .withMessage('Code must be 2-20 characters'),
    body('name')
      .notEmpty()
      .withMessage('Course name is required')
      .isLength({ min: 5, max: 200 })
      .withMessage('Name must be 5-200 characters'),
    body('credits')
      .notEmpty()
      .withMessage('Credits is required')
      .isInt({ min: 1, max: 10 })
      .withMessage('Credits must be 1-10'),
    body('description')
      .optional()
      .isLength({ max: 2000 })
      .withMessage('Description max 2000 characters'),
    body('program_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Invalid program ID'),
    body('semester')
      .optional()
      .isInt({ min: 1, max: 3 })
      .withMessage('Semester must be 1-3'),
    body('year')
      .optional()
      .isInt({ min: 2000, max: 2100 })
      .withMessage('Invalid year'),
    body('instructor_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Invalid instructor ID'),
    body('max_students')
      .optional()
      .isInt({ min: 1, max: 500 })
      .withMessage('Max students must be 1-500'),
    handleValidationErrors
  ],
  coursesController.createCourse
);

/**
 * @swagger
 * /api/admin/courses/{id}:
 *   put:
 *     summary: Update course
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *               name:
 *                 type: string
 *               credits:
 *                 type: integer
 *               description:
 *                 type: string
 *               program_id:
 *                 type: integer
 *               semester:
 *                 type: integer
 *               year:
 *                 type: integer
 *               instructor_id:
 *                 type: integer
 *               max_students:
 *                 type: integer
 *               prerequisites:
 *                 type: string
 *     responses:
 *       200:
 *         description: Course updated
 *       404:
 *         description: Course not found
 *       409:
 *         description: Code already in use
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid course ID'),
    body('code')
      .optional()
      .isLength({ min: 2, max: 20 })
      .withMessage('Code must be 2-20 characters'),
    body('name')
      .optional()
      .isLength({ min: 5, max: 200 })
      .withMessage('Name must be 5-200 characters'),
    body('credits')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Credits must be 1-10'),
    body('description')
      .optional()
      .isLength({ max: 2000 })
      .withMessage('Description max 2000 characters'),
    body('program_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Invalid program ID'),
    body('semester')
      .optional()
      .isInt({ min: 1, max: 3 })
      .withMessage('Semester must be 1-3'),
    body('year')
      .optional()
      .isInt({ min: 2000, max: 2100 })
      .withMessage('Invalid year'),
    body('max_students')
      .optional()
      .isInt({ min: 1, max: 500 })
      .withMessage('Max students must be 1-500'),
    handleValidationErrors
  ],
  coursesController.updateCourse
);

/**
 * @swagger
 * /api/admin/courses/{id}:
 *   delete:
 *     summary: Delete course
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Course deleted
 *       404:
 *         description: Course not found
 *       409:
 *         description: Cannot delete (has enrollments)
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Invalid course ID'),
    handleValidationErrors
  ],
  coursesController.deleteCourse
);

/**
 * @swagger
 * /api/admin/courses/batch:
 *   delete:
 *     summary: Batch delete courses
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - course_ids
 *             properties:
 *               course_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Courses deleted
 *       400:
 *         description: Invalid input
 */
router.delete(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('course_ids')
      .isArray({ min: 1 })
      .withMessage('course_ids must be non-empty array'),
    body('course_ids.*')
      .isInt({ min: 1 })
      .withMessage('Each ID must be positive integer'),
    handleValidationErrors
  ],
  coursesController.batchDeleteCourses
);

/**
 * @swagger
 * /api/admin/courses/{id}/toggle-status:
 *   patch:
 *     summary: Toggle course status (active/inactive)
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Course status toggled successfully
 *       404:
 *         description: Course not found
 */
router.patch(
  '/:id/toggle-status',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Valid course ID required'),
    handleValidationErrors
  ],
  coursesController.toggleCourseStatus
);

/**
 * @swagger
 * /api/admin/courses/{id}/status:
 *   patch:
 *     summary: Update course status
 *     tags: [Admin - Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, inactive]
 *     responses:
 *       200:
 *         description: Course status updated successfully
 *       400:
 *         description: Invalid status
 *       404:
 *         description: Course not found
 */
router.patch(
  '/:id/status',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Valid course ID required'),
    body('status')
      .isIn(['active', 'inactive'])
      .withMessage('Status must be active or inactive'),
    handleValidationErrors
  ],
  coursesController.updateCourseStatus
);

module.exports = router;
