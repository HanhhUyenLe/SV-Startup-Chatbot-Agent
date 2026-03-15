const express = require('express');

const router = express.Router();
const { body, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const newsController = require('../../controllers/admin/news.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - News
 *   description: News management endpoints (Admin only)
 */

// POST create news
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('title').notEmpty().isLength({ min: 10, max: 300 }).withMessage('Title must be 10-300 characters'),
    body('content').notEmpty().isLength({ min: 50 }).withMessage('Content must be at least 50 characters'),
    body('category')
      .optional()
      .isIn(['academic', 'admission', 'event', 'announcement', 'general'])
      .withMessage('Invalid category'),
    body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
    handleValidationErrors
  ],
  newsController.createNews
);

// PUT update news
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }),
    body('title').optional().isLength({ min: 10, max: 300 }),
    body('content').optional().isLength({ min: 50 }),
    body('category').optional().isIn(['academic', 'admission', 'event', 'announcement', 'general']),
    body('status').optional().isIn(['draft', 'published', 'archived']),
    handleValidationErrors
  ],
  newsController.updateNews
);

// DELETE news
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [param('id').isInt({ min: 1 }), handleValidationErrors],
  newsController.deleteNews
);

// DELETE batch
router.delete(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('news_ids').isArray({ min: 1 }).withMessage('news_ids must be non-empty array'),
    body('news_ids.*').isInt({ min: 1 }).withMessage('Each ID must be positive integer'),
    handleValidationErrors
  ],
  newsController.batchDeleteNews
);

module.exports = router;
