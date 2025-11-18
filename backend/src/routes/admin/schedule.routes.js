const express = require('express');
const router = express.Router();
const scheduleController = require('../../controllers/admin/schedule.controller');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { body, param, query, validationResult } = require('express-validator');

/**
 * Schedule Management Routes (Admin Only)
 * 
 * All routes require authentication and admin role
 */

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      error: {
        code: 'VALIDATION_ERROR',
        details: errors.array()
      }
    });
  }
  next();
};

/**
 * @route   GET /api/admin/schedules
 * @desc    Get all schedules with pagination and filters
 * @access  Admin only
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1-100'),
    query('course_id').optional().isInt({ min: 1 }).withMessage('course_id must be a positive integer'),
    query('instructor_id').optional().isInt({ min: 1 }).withMessage('instructor_id must be a positive integer'),
    query('room').optional().isString().withMessage('room must be a string'),
    query('day_of_week').optional().isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).withMessage('Invalid day_of_week'),
    query('sort_by').optional().isIn(['day_of_week', 'start_time', 'room', 'course_id']).withMessage('Invalid sort_by field'),
    query('sort_order').optional().isIn(['ASC', 'DESC']).withMessage('sort_order must be ASC or DESC')
  ],
  handleValidationErrors,
  scheduleController.getSchedules
);

/**
 * @route   GET /api/admin/schedules/:id
 * @desc    Get schedule by ID
 * @access  Admin only
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Schedule ID must be a positive integer')
  ],
  handleValidationErrors,
  scheduleController.getScheduleById
);

/**
 * @route   POST /api/admin/schedules
 * @desc    Create new schedule
 * @access  Admin only
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('course_id').isInt({ min: 1 }).withMessage('course_id must be a positive integer'),
    body('instructor_id').optional().isInt({ min: 1 }).withMessage('instructor_id must be a positive integer'),
    body('room').isString().notEmpty().withMessage('room is required'),
    body('day_of_week').isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).withMessage('Invalid day_of_week'),
    body('start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('start_time must be in format HH:MM or HH:MM:SS'),
    body('end_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('end_time must be in format HH:MM or HH:MM:SS'),
    body('semester').optional().isInt({ min: 1, max: 3 }).withMessage('semester must be 1, 2, or 3'),
    body('academic_year').optional().isString().withMessage('academic_year must be a string'),
    body('status').optional().isIn(['active', 'cancelled', 'completed']).withMessage('Invalid status')
  ],
  handleValidationErrors,
  scheduleController.createSchedule
);

/**
 * @route   POST /api/admin/schedules/bulk
 * @desc    Create multiple schedules at once
 * @access  Admin only
 */
router.post(
  '/bulk',
  authenticate,
  isAdmin,
  [
    body('schedules').isArray({ min: 1 }).withMessage('schedules must be a non-empty array'),
    body('schedules.*.course_id').isInt({ min: 1 }).withMessage('Each schedule must have a valid course_id'),
    body('schedules.*.room').isString().notEmpty().withMessage('Each schedule must have a room'),
    body('schedules.*.day_of_week').isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).withMessage('Invalid day_of_week'),
    body('schedules.*.start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('Invalid start_time format'),
    body('schedules.*.end_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('Invalid end_time format')
  ],
  handleValidationErrors,
  scheduleController.bulkCreateSchedules
);

/**
 * @route   PUT /api/admin/schedules/:id
 * @desc    Update schedule
 * @access  Admin only
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Schedule ID must be a positive integer'),
    body('course_id').optional().isInt({ min: 1 }).withMessage('course_id must be a positive integer'),
    body('instructor_id').optional().isInt({ min: 1 }).withMessage('instructor_id must be a positive integer'),
    body('room').optional().isString().notEmpty().withMessage('room cannot be empty'),
    body('day_of_week').optional().isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).withMessage('Invalid day_of_week'),
    body('start_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('start_time must be in format HH:MM or HH:MM:SS'),
    body('end_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('end_time must be in format HH:MM or HH:MM:SS'),
    body('semester').optional().isInt({ min: 1, max: 3 }).withMessage('semester must be 1, 2, or 3'),
    body('academic_year').optional().isString().withMessage('academic_year must be a string'),
    body('status').optional().isIn(['active', 'cancelled', 'completed']).withMessage('Invalid status')
  ],
  handleValidationErrors,
  scheduleController.updateSchedule
);

/**
 * @route   DELETE /api/admin/schedules/:id
 * @desc    Delete schedule
 * @access  Admin only
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Schedule ID must be a positive integer')
  ],
  handleValidationErrors,
  scheduleController.deleteSchedule
);

module.exports = router;
