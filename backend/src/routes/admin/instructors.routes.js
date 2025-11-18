const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const instructorsController = require('../../controllers/admin/instructors.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Instructors
 *   description: Admin endpoints for instructor management
 */

/**
 * @swagger
 * /api/admin/instructors:
 *   get:
 *     summary: Get list of instructors with filters
 *     description: Retrieve paginated list of instructors (Admin only)
 *     tags: [Admin - Instructors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by instructor code, department
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, on-leave, retired]
 *       - in: query
 *         name: employment_type
 *         schema:
 *           type: string
 *           enum: [full-time, part-time, visiting, contract]
 *       - in: query
 *         name: degree
 *         schema:
 *           type: string
 *           enum: [bachelor, master, phd, professor, associate_professor]
 *     responses:
 *       200:
 *         description: Instructors retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().isString().trim(),
    query('department').optional().isString().trim(),
    query('status').optional().isIn(['active', 'inactive', 'on-leave', 'retired']),
    query('employment_type').optional().isIn(['full-time', 'part-time', 'visiting', 'contract']),
    query('degree').optional().isIn(['bachelor', 'master', 'phd', 'professor', 'associate_professor']),
    query('sort_by').optional().isString(),
    query('sort_order').optional().isIn(['ASC', 'DESC']),
    handleValidationErrors
  ],
  instructorsController.getInstructors
);

/**
 * @swagger
 * /api/admin/instructors/batch:
 *   patch:
 *     summary: Batch update instructors
 *     description: Update multiple instructors at once (Admin only)
 *     tags: [Admin - Instructors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - instructor_ids
 *               - updates
 *             properties:
 *               instructor_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3]
 *               updates:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [active, inactive, on-leave, retired]
 *                   department:
 *                     type: string
 *                   employment_type:
 *                     type: string
 *                     enum: [full-time, part-time, visiting, contract]
 *     responses:
 *       200:
 *         description: Instructors updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin only
 */
router.patch(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('instructor_ids')
      .isArray({ min: 1 })
      .withMessage('instructor_ids must be a non-empty array'),
    body('instructor_ids.*')
      .isInt({ min: 1 })
      .withMessage('Each instructor ID must be a positive integer'),
    body('updates')
      .isObject()
      .withMessage('updates must be an object'),
    body('updates.status')
      .optional()
      .isIn(['active', 'inactive', 'on-leave', 'retired']),
    body('updates.department')
      .optional()
      .isString()
      .trim(),
    body('updates.employment_type')
      .optional()
      .isIn(['full-time', 'part-time', 'visiting', 'contract']),
    handleValidationErrors
  ],
  instructorsController.batchUpdateInstructors
);

/**
 * @swagger
 * /api/admin/instructors/{id}/courses:
 *   get:
 *     summary: Get instructor's assigned courses
 *     description: List all courses assigned to an instructor (Admin only)
 *     tags: [Admin - Instructors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *         description: Filter by semester
 *     responses:
 *       200:
 *         description: Instructor courses retrieved successfully
 *       404:
 *         description: Instructor not found
 */
router.get(
  '/:id/courses',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    query('semester').optional().isString().trim(),
    handleValidationErrors
  ],
  instructorsController.getInstructorCourses
);

/**
 * @swagger
 * /api/admin/instructors/{id}/schedule:
 *   get:
 *     summary: Get instructor's teaching schedule
 *     description: Get weekly teaching schedule for an instructor (Admin only)
 *     tags: [Admin - Instructors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: week
 *         schema:
 *           type: string
 *         description: Week identifier (optional)
 *     responses:
 *       200:
 *         description: Schedule retrieved successfully
 *       404:
 *         description: Instructor not found
 */
router.get(
  '/:id/schedule',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    query('week').optional().isString().trim(),
    handleValidationErrors
  ],
  instructorsController.getInstructorSchedule
);

/**
 * @swagger
 * /api/admin/instructors/{id}/statistics:
 *   get:
 *     summary: Get instructor statistics
 *     description: Get teaching and performance statistics (Admin only)
 *     tags: [Admin - Instructors]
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
 *         description: Statistics retrieved successfully
 *       404:
 *         description: Instructor not found
 */
router.get(
  '/:id/statistics',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    handleValidationErrors
  ],
  instructorsController.getInstructorStatistics
);

/**
 * @swagger
 * /api/admin/instructors/{id}/assign-course:
 *   post:
 *     summary: Assign course to instructor
 *     description: Create course assignment for instructor (Admin only)
 *     tags: [Admin - Instructors]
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
 *               - course_id
 *             properties:
 *               course_id:
 *                 type: integer
 *                 example: 1
 *               semester:
 *                 type: string
 *                 example: "Fall 2025"
 *     responses:
 *       201:
 *         description: Course assigned successfully
 *       404:
 *         description: Instructor not found
 *       409:
 *         description: Schedule conflict
 */
router.post(
  '/:id/assign-course',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    body('course_id').isInt({ min: 1 }).withMessage('Valid course_id is required'),
    body('semester').optional().isString().trim(),
    handleValidationErrors
  ],
  instructorsController.assignCourse
);

/**
 * @swagger
 * /api/admin/instructors/{id}:
 *   get:
 *     summary: Get instructor by ID
 *     description: Get detailed information about a specific instructor (Admin only)
 *     tags: [Admin - Instructors]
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
 *         description: Instructor details retrieved successfully
 *       404:
 *         description: Instructor not found
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    handleValidationErrors
  ],
  instructorsController.getInstructorById
);

/**
 * @swagger
 * /api/admin/instructors:
 *   post:
 *     summary: Create new instructor
 *     description: Create a new instructor account (Admin only)
 *     tags: [Admin - Instructors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - instructor_code
 *               - department
 *             properties:
 *               user_id:
 *                 type: integer
 *                 example: 5
 *               instructor_code:
 *                 type: string
 *                 example: "GV001"
 *               department:
 *                 type: string
 *                 example: "Công nghệ thông tin"
 *               specialization:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Machine Learning", "Data Science"]
 *               degree:
 *                 type: string
 *                 enum: [bachelor, master, phd, professor, associate_professor]
 *                 example: "phd"
 *               employment_type:
 *                 type: string
 *                 enum: [full-time, part-time, visiting, contract]
 *                 example: "full-time"
 *               office_location:
 *                 type: string
 *                 example: "Building A, Room 301"
 *               phone:
 *                 type: string
 *                 example: "0901234567"
 *               bio:
 *                 type: string
 *               research_interests:
 *                 type: string
 *               teaching_experience_years:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       201:
 *         description: Instructor created successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: User not found
 *       409:
 *         description: Instructor code already exists
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('user_id')
      .isInt({ min: 1 })
      .withMessage('Valid user_id is required'),
    body('instructor_code')
      .isString()
      .trim()
      .notEmpty()
      .matches(/^GV\d{3,}$/)
      .withMessage('Instructor code must be in format GV followed by digits (e.g., GV001)'),
    body('department')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Department is required'),
    body('specialization')
      .optional()
      .isArray()
      .withMessage('Specialization must be an array'),
    body('degree')
      .optional()
      .isIn(['bachelor', 'master', 'phd', 'professor', 'associate_professor'])
      .withMessage('Invalid degree'),
    body('employment_type')
      .optional()
      .isIn(['full-time', 'part-time', 'visiting', 'contract'])
      .withMessage('Invalid employment type'),
    body('office_location')
      .optional()
      .isString()
      .trim(),
    body('phone')
      .optional()
      .matches(/^[0-9]{10,11}$/)
      .withMessage('Phone must be 10-11 digits'),
    body('bio')
      .optional()
      .isString()
      .trim(),
    body('research_interests')
      .optional()
      .isString()
      .trim(),
    body('teaching_experience_years')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Teaching experience must be a positive integer'),
    handleValidationErrors
  ],
  instructorsController.createInstructor
);

/**
 * @swagger
 * /api/admin/instructors/{id}:
 *   put:
 *     summary: Update instructor information
 *     description: Update instructor details (Admin only)
 *     tags: [Admin - Instructors]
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
 *               department:
 *                 type: string
 *               specialization:
 *                 type: array
 *                 items:
 *                   type: string
 *               degree:
 *                 type: string
 *                 enum: [bachelor, master, phd, professor, associate_professor]
 *               employment_type:
 *                 type: string
 *                 enum: [full-time, part-time, visiting, contract]
 *               status:
 *                 type: string
 *                 enum: [active, inactive, on-leave, retired]
 *               office_location:
 *                 type: string
 *               phone:
 *                 type: string
 *               bio:
 *                 type: string
 *               research_interests:
 *                 type: string
 *     responses:
 *       200:
 *         description: Instructor updated successfully
 *       404:
 *         description: Instructor not found
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    body('department').optional().isString().trim(),
    body('specialization').optional().isArray(),
    body('degree').optional().isIn(['bachelor', 'master', 'phd', 'professor', 'associate_professor']),
    body('employment_type').optional().isIn(['full-time', 'part-time', 'visiting', 'contract']),
    body('status').optional().isIn(['active', 'inactive', 'on-leave', 'retired']),
    body('office_location').optional().isString().trim(),
    body('phone').optional().matches(/^[0-9]{10,11}$/),
    body('bio').optional().isString().trim(),
    body('research_interests').optional().isString().trim(),
    body('teaching_experience_years').optional().isInt({ min: 0 }),
    handleValidationErrors
  ],
  instructorsController.updateInstructor
);

/**
 * @swagger
 * /api/admin/instructors/{id}:
 *   delete:
 *     summary: Delete instructor
 *     description: Soft delete instructor (set status to inactive) (Admin only)
 *     tags: [Admin - Instructors]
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
 *         description: Instructor deleted successfully
 *       400:
 *         description: Cannot delete instructor with active courses
 *       404:
 *         description: Instructor not found
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    handleValidationErrors
  ],
  instructorsController.deleteInstructor
);

module.exports = router;
