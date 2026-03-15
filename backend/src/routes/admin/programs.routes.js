const express = require('express');

const router = express.Router();
const { body, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const programsController = require('../../controllers/admin/programs.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Programs
 *   description: Program management endpoints (Admin only)
 */

// GET all programs
router.get('/', authenticate, isAdmin, programsController.getAllPrograms);

// GET program by ID
router.get('/:id', authenticate, isAdmin, programsController.getProgramById);

// POST create program
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('code').notEmpty().isLength({ min: 2, max: 20 }),
    body('name').notEmpty().isLength({ min: 5, max: 200 }),
    body('faculty_id').notEmpty().isInt({ min: 1 }),
    body('level').optional().isIn(['bachelor', 'master', 'phd']),
    body('duration_years').optional().isInt({ min: 1, max: 10 }),
    body('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  programsController.createProgram
);

// PUT update program
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }),
    body('code').optional().isLength({ min: 2, max: 20 }),
    body('name').optional().isLength({ min: 5, max: 200 }),
    body('faculty_id').optional().isInt({ min: 1 }),
    body('level').optional().isIn(['bachelor', 'master', 'phd']),
    body('duration_years').optional().isInt({ min: 1, max: 10 }),
    body('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  programsController.updateProgram
);

// DELETE program
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [param('id').isInt({ min: 1 }), handleValidationErrors],
  programsController.deleteProgram
);

// DELETE batch
router.delete(
  '/batch',
  authenticate,
  isAdmin,
  [
    body('program_ids').isArray({ min: 1 }),
    body('program_ids.*').isInt({ min: 1 }),
    handleValidationErrors
  ],
  programsController.batchDeletePrograms
);

module.exports = router;
