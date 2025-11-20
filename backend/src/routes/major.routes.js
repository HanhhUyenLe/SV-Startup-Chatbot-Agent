const express = require('express');
const { param, query, body } = require('express-validator');

const router = express.Router();

const majorController = require('../controllers/major.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

/**
 * @route   GET /api/majors
 * @desc    Get all majors
 * @access  Public
 */
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 10000 }),
    query('search').optional().trim(),
    query('status').optional().isIn(['active', 'inactive']),
    query('degree_type').optional().isIn(['bachelor', 'master', 'doctor']),
    handleValidationErrors
  ],
  majorController.getAllMajors
);

/**
 * @route   GET /api/majors/:id
 * @desc    Get major by ID
 * @access  Public
 */
router.get(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid major ID'),
    handleValidationErrors
  ],
  majorController.getMajorById
);

/**
 * @route   GET /api/majors/:id/students
 * @desc    Get students by major
 * @access  Private (Admin only)
 */
router.get(
  '/:id/students',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid major ID'),
    handleValidationErrors
  ],
  majorController.getStudentsByMajor
);

/**
 * @route   POST /api/majors
 * @desc    Create new major
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('major_name')
      .trim()
      .notEmpty()
      .withMessage('Major name is required')
      .isLength({ min: 2, max: 100 })
      .withMessage('Major name must be between 2 and 100 characters'),
    body('code')
      .trim()
      .notEmpty()
      .withMessage('Major code is required')
      .isLength({ min: 2, max: 20 })
      .withMessage('Major code must be between 2 and 20 characters'),
    body('description')
      .optional()
      .trim(),
    body('duration')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Duration must be between 1 and 10 years'),
    body('degree_type')
      .optional()
      .isIn(['bachelor', 'master', 'doctor'])
      .withMessage('Invalid degree type'),
    body('status')
      .optional()
      .isIn(['active', 'inactive'])
      .withMessage('Invalid status'),
    body('faculty_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Invalid faculty ID'),
    handleValidationErrors
  ],
  majorController.createMajor
);

/**
 * @route   PUT /api/majors/:id
 * @desc    Update major
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid major ID'),
    body('major_name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Major name must be between 2 and 100 characters'),
    body('code')
      .optional()
      .trim()
      .isLength({ min: 2, max: 20 })
      .withMessage('Major code must be between 2 and 20 characters'),
    body('description')
      .optional()
      .trim(),
    body('duration')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Duration must be between 1 and 10 years'),
    body('degree_type')
      .optional()
      .isIn(['bachelor', 'master', 'doctor'])
      .withMessage('Invalid degree type'),
    body('status')
      .optional()
      .isIn(['active', 'inactive'])
      .withMessage('Invalid status'),
    handleValidationErrors
  ],
  majorController.updateMajor
);

/**
 * @route   DELETE /api/majors/:id
 * @desc    Delete major
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid major ID'),
    handleValidationErrors
  ],
  majorController.deleteMajor
);

module.exports = router;
