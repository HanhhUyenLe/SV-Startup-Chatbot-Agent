const express = require('express');
const { param, query, body } = require('express-validator');

const router = express.Router();

const instructorController = require('../../controllers/instructor.controller');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');

/**
 * @route   GET /api/admin/instructors
 * @desc    Get all instructors with pagination and filters
 * @access  Private (Admin only)
 * @query   page, limit, search, status, degree, employment_type, department
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 1000 }),
    query('search').optional().trim(),
    query('status').optional().isIn(['active', 'inactive', 'on-leave', 'retired']),
    query('degree').optional().isIn(['bachelor', 'master', 'phd', 'professor', 'associate_professor']),
    query('employment_type').optional().isIn(['full-time', 'part-time', 'visiting', 'contract']),
    query('department').optional().trim(),
    handleValidationErrors
  ],
  instructorController.getAllInstructors
);

/**
 * @route   GET /api/admin/instructors/:id
 * @desc    Get instructor by ID
 * @access  Private (Admin only)
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    handleValidationErrors
  ],
  instructorController.getInstructorById
);

/**
 * @route   POST /api/admin/instructors
 * @desc    Create new instructor
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('full_name')
      .trim()
      .notEmpty()
      .withMessage('Full name is required')
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
    body('instructor_code')
      .trim()
      .notEmpty()
      .withMessage('Instructor code is required')
      .isLength({ min: 2, max: 20 })
      .withMessage('Instructor code must be between 2 and 20 characters'),
    body('department')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Department must not exceed 100 characters'),
    body('specialization')
      .optional()
      .isArray()
      .withMessage('Specialization must be an array'),
    body('degree')
      .optional()
      .isIn(['bachelor', 'master', 'phd', 'professor', 'associate_professor'])
      .withMessage('Invalid degree type'),
    body('employment_type')
      .optional()
      .isIn(['full-time', 'part-time', 'visiting', 'contract'])
      .withMessage('Invalid employment type'),
    body('status')
      .optional()
      .isIn(['active', 'inactive', 'on-leave', 'retired'])
      .withMessage('Invalid status'),
    body('phone')
      .optional()
      .matches(/^[0-9+\-\s()]+$/)
      .withMessage('Invalid phone number format'),
    body('teaching_experience_years')
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage('Teaching experience must be between 0 and 100 years'),
    handleValidationErrors
  ],
  instructorController.createInstructor
);

/**
 * @route   PUT /api/admin/instructors/:id
 * @desc    Update instructor
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    body('full_name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
    body('instructor_code')
      .optional()
      .trim()
      .isLength({ min: 2, max: 20 })
      .withMessage('Instructor code must be between 2 and 20 characters'),
    body('department')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Department must not exceed 100 characters'),
    body('specialization')
      .optional()
      .isArray()
      .withMessage('Specialization must be an array'),
    body('degree')
      .optional()
      .isIn(['bachelor', 'master', 'phd', 'professor', 'associate_professor'])
      .withMessage('Invalid degree type'),
    body('employment_type')
      .optional()
      .isIn(['full-time', 'part-time', 'visiting', 'contract'])
      .withMessage('Invalid employment type'),
    body('status')
      .optional()
      .isIn(['active', 'inactive', 'on-leave', 'retired'])
      .withMessage('Invalid status'),
    body('phone')
      .optional()
      .matches(/^[0-9+\-\s()]+$/)
      .withMessage('Invalid phone number format'),
    body('teaching_experience_years')
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage('Teaching experience must be between 0 and 100 years'),
    handleValidationErrors
  ],
  instructorController.updateInstructor
);

/**
 * @route   DELETE /api/admin/instructors/:id
 * @desc    Delete instructor
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid instructor ID'),
    handleValidationErrors
  ],
  instructorController.deleteInstructor
);

module.exports = router;
