const express = require('express');
const { body, param, query } = require('express-validator');

const router = express.Router();

const newsController = require('../controllers/news.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

/**
 * @route   GET /api/news
 * @desc    Get all news (public - published only, admin - all)
 * @access  Public (published) / Admin (all)
 */
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('search').optional().trim(),
    query('category')
      .optional()
      .isIn(['announcement', 'event', 'academic', 'admission', 'other'])
      .withMessage('Invalid category'),
    query('status')
      .optional()
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    handleValidationErrors
  ],
  (req, res, next) => {
    // Attach user if authenticated (optional authentication)
    if (req.headers.authorization) {
      return authenticate(req, res, next);
    }
    next();
  },
  newsController.getAllNews
);

/**
 * @route   GET /api/news/stats
 * @desc    Get news statistics
 * @access  Private (Admin only)
 */
router.get(
  '/stats',
  authenticate,
  isAdmin,
  newsController.getNewsStats
);

/**
 * @route   GET /api/news/:identifier
 * @desc    Get news by ID or slug (public - published only, admin - all)
 * @access  Public (published) / Admin (all)
 */
router.get(
  '/:identifier',
  [
    param('identifier').notEmpty().withMessage('News ID or slug is required'),
    handleValidationErrors
  ],
  (req, res, next) => {
    // Attach user if authenticated (optional authentication)
    if (req.headers.authorization) {
      return authenticate(req, res, next);
    }
    next();
  },
  newsController.getNewsById
);

/**
 * @route   POST /api/news
 * @desc    Create new news article
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ min: 5, max: 255 })
      .withMessage('Title must be between 5 and 255 characters'),
    body('slug')
      .optional({ nullable: true })
      .trim()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Slug must contain only lowercase letters, numbers, and hyphens'),
    body('summary')
      .optional({ nullable: true })
      .trim()
      .isLength({ max: 500 })
      .withMessage('Summary must not exceed 500 characters'),
    body('content')
      .trim()
      .notEmpty()
      .withMessage('Content is required'),
    body('category')
      .optional({ nullable: true })
      .isIn(['announcement', 'event', 'academic', 'admission', 'other'])
      .withMessage('Invalid category'),
    body('image_url')
      .optional({ nullable: true })
      .isURL()
      .withMessage('Image URL must be a valid URL'),
    body('status')
      .optional({ nullable: true })
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    handleValidationErrors
  ],
  newsController.createNews
);

/**
 * @route   PUT /api/news/:id
 * @desc    Update news article
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid news ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 5, max: 255 })
      .withMessage('Title must be between 5 and 255 characters'),
    body('slug')
      .optional({ nullable: true })
      .trim()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Slug must contain only lowercase letters, numbers, and hyphens'),
    body('summary')
      .optional({ nullable: true })
      .trim()
      .isLength({ max: 500 })
      .withMessage('Summary must not exceed 500 characters'),
    body('content')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Content cannot be empty'),
    body('category')
      .optional({ nullable: true })
      .isIn(['announcement', 'event', 'academic', 'admission', 'other'])
      .withMessage('Invalid category'),
    body('image_url')
      .optional({ nullable: true })
      .isURL()
      .withMessage('Image URL must be a valid URL'),
    body('status')
      .optional({ nullable: true })
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    handleValidationErrors
  ],
  newsController.updateNews
);

/**
 * @route   DELETE /api/news/:id
 * @desc    Delete news article
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid news ID'),
    handleValidationErrors
  ],
  newsController.deleteNews
);

module.exports = router;
