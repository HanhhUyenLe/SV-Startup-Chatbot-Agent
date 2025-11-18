const express = require('express');

const router = express.Router();
const { body, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const faqsController = require('../../controllers/admin/faqs.controller');

// POST create FAQ
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('question').notEmpty().isLength({ min: 10, max: 500 }),
    body('answer').notEmpty().isLength({ min: 10, max: 2000 }),
    body('category').optional().isIn(['academic', 'admission', 'facility', 'general']),
    body('order').optional().isInt({ min: 0 }),
    body('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  faqsController.createFAQ
);

// PUT update FAQ
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }),
    body('question').optional().isLength({ min: 10, max: 500 }),
    body('answer').optional().isLength({ min: 10, max: 2000 }),
    body('category').optional().isIn(['academic', 'admission', 'facility', 'general']),
    body('order').optional().isInt({ min: 0 }),
    body('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  faqsController.updateFAQ
);

// DELETE FAQ
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [param('id').isInt({ min: 1 }), handleValidationErrors],
  faqsController.deleteFAQ
);

// DELETE batch
router.delete(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('faq_ids').isArray({ min: 1 }),
    body('faq_ids.*').isInt({ min: 1 }),
    handleValidationErrors
  ],
  faqsController.batchDeleteFAQs
);

module.exports = router;
