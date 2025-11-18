const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const majorsController = require('../../controllers/admin/majors.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Majors
 *   description: Admin endpoints for major management
 */

router.get('/', authenticate, isAdmin, [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().isString().trim(),
  query('faculty_id').optional().isInt({ min: 1 }).toInt(),
  query('status').optional().isIn(['active', 'inactive']),
  handleValidationErrors
], majorsController.getMajors);

router.get('/:id', authenticate, isAdmin, [
  param('id').isInt({ min: 1 }),
  handleValidationErrors
], majorsController.getMajorById);

router.post('/', authenticate, isAdmin, [
  body('name').isString().trim().notEmpty().isLength({ min: 2, max: 200 }),
  body('code').isString().trim().notEmpty().isLength({ min: 2, max: 50 }),
  body('description').optional().isString().trim(),
  body('faculty_id').isInt({ min: 1 }),
  body('total_credits').isInt({ min: 60, max: 200 }),
  body('duration_years').isInt({ min: 2, max: 6 }),
  body('tuition_per_credit').isInt({ min: 0 }),
  handleValidationErrors
], majorsController.createMajor);

router.put('/:id', authenticate, isAdmin, [
  param('id').isInt({ min: 1 }),
  body('name').optional().isString().trim().isLength({ min: 2, max: 200 }),
  body('code').optional().isString().trim().isLength({ min: 2, max: 50 }),
  handleValidationErrors
], majorsController.updateMajor);

router.delete('/:id', authenticate, isAdmin, [
  param('id').isInt({ min: 1 }),
  handleValidationErrors
], majorsController.deleteMajor);

router.get('/:id/statistics', authenticate, isAdmin, [
  param('id').isInt({ min: 1 }),
  handleValidationErrors
], majorsController.getMajorStatistics);

module.exports = router;
