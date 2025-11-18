const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const schedulesController = require('../../controllers/admin/schedules.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Schedules
 *   description: Admin endpoints for schedule management
 */

/**
 * @swagger
 * /api/admin/schedules:
 *   get:
 *     summary: Get list of schedules with filters
 *     description: Retrieve paginated list of class schedules (Admin only)
 *     tags: [Admin - Schedules]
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
 *         name: course_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: instructor_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: room
 *         schema:
 *           type: string
 *       - in: query
 *         name: day_of_week
 *         schema:
 *           type: string
 *           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [scheduled, ongoing, completed, cancelled]
 *     responses:
 *       200:
 *         description: Schedules retrieved successfully
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('course_id').optional().isInt({ min: 1 }).toInt(),
    query('instructor_id').optional().isInt({ min: 1 }).toInt(),
    query('room').optional().isString().trim(),
    query('day_of_week').optional().isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
    query('semester').optional().isString().trim(),
    query('status').optional().isIn(['scheduled', 'ongoing', 'completed', 'cancelled']),
    handleValidationErrors
  ],
  schedulesController.getSchedules
);

/**
 * @swagger
 * /api/admin/schedules/conflicts:
 *   get:
 *     summary: Check for schedule conflicts
 *     description: Check if a schedule conflicts with existing schedules (Admin only)
 *     tags: [Admin - Schedules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: room
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: day_of_week
 *         required: true
 *         schema:
 *           type: string
 *           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *       - in: query
 *         name: start_time
 *         required: true
 *         schema:
 *           type: string
 *           format: time
 *       - in: query
 *         name: end_time
 *         required: true
 *         schema:
 *           type: string
 *           format: time
 *       - in: query
 *         name: semester
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: exclude_id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Conflict check completed
 */
router.get(
  '/conflicts',
  authenticate,
  isAdmin,
  [
    query('room').notEmpty().isString().trim(),
    query('day_of_week').isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
    query('start_time').notEmpty().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    query('end_time').notEmpty().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    query('semester').notEmpty().isString().trim(),
    query('exclude_id').optional().isInt({ min: 1 }).toInt(),
    handleValidationErrors
  ],
  schedulesController.checkConflicts
);

/**
 * @swagger
 * /api/admin/schedules/bulk:
 *   post:
 *     summary: Bulk create schedules
 *     description: Create multiple schedules at once (Admin only)
 *     tags: [Admin - Schedules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - schedules
 *             properties:
 *               schedules:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - course_id
 *                     - room
 *                     - day_of_week
 *                     - start_time
 *                     - end_time
 *                     - semester
 *                   properties:
 *                     course_id:
 *                       type: integer
 *                     instructor_id:
 *                       type: integer
 *                     room:
 *                       type: string
 *                     day_of_week:
 *                       type: string
 *                       enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *                     start_time:
 *                       type: string
 *                       format: time
 *                     end_time:
 *                       type: string
 *                       format: time
 *                     semester:
 *                       type: string
 *                     max_students:
 *                       type: integer
 *                     notes:
 *                       type: string
 *     responses:
 *       201:
 *         description: Schedules created successfully
 */
router.post(
  '/bulk',
  authenticate,
  isAdmin,
  [
    body('schedules')
      .isArray({ min: 1 })
      .withMessage('schedules must be a non-empty array'),
    body('schedules.*.course_id')
      .isInt({ min: 1 })
      .withMessage('course_id is required'),
    body('schedules.*.room')
      .notEmpty()
      .isString()
      .trim(),
    body('schedules.*.day_of_week')
      .isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
    body('schedules.*.start_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('schedules.*.end_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('schedules.*.semester')
      .notEmpty()
      .isString()
      .trim(),
    body('schedules.*.instructor_id')
      .optional()
      .isInt({ min: 1 }),
    body('schedules.*.max_students')
      .optional()
      .isInt({ min: 1 }),
    handleValidationErrors
  ],
  schedulesController.bulkCreate
);

/**
 * @swagger
 * /api/admin/schedules/{id}:
 *   get:
 *     summary: Get schedule by ID
 *     description: Get detailed information about a specific schedule (Admin only)
 *     tags: [Admin - Schedules]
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
 *         description: Schedule details retrieved successfully
 *       404:
 *         description: Schedule not found
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid schedule ID'),
    handleValidationErrors
  ],
  schedulesController.getScheduleById
);

/**
 * @swagger
 * /api/admin/schedules:
 *   post:
 *     summary: Create new schedule
 *     description: Create a new class schedule (Admin only)
 *     tags: [Admin - Schedules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - course_id
 *               - room
 *               - day_of_week
 *               - start_time
 *               - end_time
 *               - semester
 *             properties:
 *               course_id:
 *                 type: integer
 *                 example: 1
 *               instructor_id:
 *                 type: integer
 *                 example: 1
 *               room:
 *                 type: string
 *                 example: "A301"
 *               day_of_week:
 *                 type: string
 *                 enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *                 example: "monday"
 *               start_time:
 *                 type: string
 *                 format: time
 *                 example: "08:00:00"
 *               end_time:
 *                 type: string
 *                 format: time
 *                 example: "10:00:00"
 *               semester:
 *                 type: string
 *                 example: "2024-1"
 *               max_students:
 *                 type: integer
 *                 example: 40
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Schedule created successfully
 *       404:
 *         description: Course or instructor not found
 *       409:
 *         description: Schedule conflict
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('course_id')
      .isInt({ min: 1 })
      .withMessage('Valid course_id is required'),
    body('instructor_id')
      .optional({ nullable: true, checkFalsy: true })
      .isInt({ min: 1 })
      .withMessage('Valid instructor_id required if provided'),
    body('room')
      .notEmpty()
      .isString()
      .trim()
      .withMessage('Room is required'),
    body('day_of_week')
      .isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])
      .withMessage('Invalid day_of_week'),
    body('start_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
      .withMessage('start_time must be in HH:MM:SS format'),
    body('end_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
      .withMessage('end_time must be in HH:MM:SS format'),
    body('semester')
      .optional({ nullable: true, checkFalsy: true })
      .isInt({ min: 1, max: 3 })
      .withMessage('Semester must be 1, 2, or 3'),
    body('academic_year')
      .optional({ nullable: true, checkFalsy: true })
      .isInt({ min: 2020, max: 2100 })
      .withMessage('Academic year must be between 2020 and 2100'),
    body('max_students')
      .optional()
      .isInt({ min: 1, max: 500 })
      .withMessage('max_students must be between 1 and 500'),
    body('status')
      .optional()
      .isIn(['scheduled', 'ongoing', 'completed', 'cancelled'])
      .withMessage('Invalid status value'),
    body('notes')
      .optional()
      .isString()
      .trim(),
    handleValidationErrors
  ],
  schedulesController.createSchedule
);

/**
 * @swagger
 * /api/admin/schedules/{id}:
 *   put:
 *     summary: Update schedule
 *     description: Update schedule information (Admin only)
 *     tags: [Admin - Schedules]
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
 *               instructor_id:
 *                 type: integer
 *               room:
 *                 type: string
 *               day_of_week:
 *                 type: string
 *                 enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *               start_time:
 *                 type: string
 *                 format: time
 *               end_time:
 *                 type: string
 *                 format: time
 *               max_students:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [scheduled, ongoing, completed, cancelled]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Schedule updated successfully
 *       404:
 *         description: Schedule not found
 *       409:
 *         description: Schedule conflict
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid schedule ID'),
    body('instructor_id').optional().isInt({ min: 1 }),
    body('room').optional().isString().trim(),
    body('day_of_week').optional().isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
    body('start_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('end_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
    body('max_students').optional().isInt({ min: 1, max: 500 }),
    body('status').optional().isIn(['scheduled', 'ongoing', 'completed', 'cancelled']),
    body('notes').optional().isString().trim(),
    handleValidationErrors
  ],
  schedulesController.updateSchedule
);

/**
 * @swagger
 * /api/admin/schedules/{id}:
 *   delete:
 *     summary: Delete schedule
 *     description: Delete a schedule (only if no enrollments) (Admin only)
 *     tags: [Admin - Schedules]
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
 *         description: Schedule deleted successfully
 *       400:
 *         description: Cannot delete schedule with enrollments
 *       404:
 *         description: Schedule not found
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid schedule ID'),
    handleValidationErrors
  ],
  schedulesController.deleteSchedule
);

module.exports = router;
