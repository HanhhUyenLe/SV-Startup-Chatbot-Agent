const express = require('express');

const router = express.Router();
const { body, query, param } = require('express-validator');
const { authenticate, isAdmin } = require('../../middlewares/auth.middleware');
const { handleValidationErrors } = require('../../middlewares/validation.middleware');
const facultiesController = require('../../controllers/admin/faculties.controller');

/**
 * @swagger
 * tags:
 *   name: Admin - Faculties
 *   description: Admin endpoints for faculty management
 */

/**
 * @swagger
 * /api/admin/faculties:
 *   get:
 *     summary: Get list of faculties
 *     tags: [Admin - Faculties]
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
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive]
 *     responses:
 *       200:
 *         description: Faculties retrieved successfully
 */
router.get(
  '/',
  authenticate,
  isAdmin,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().isString().trim(),
    query('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  facultiesController.getFaculties
);

/**
 * @swagger
 * /api/admin/faculties/{id}:
 *   get:
 *     summary: Get faculty by ID
 *     tags: [Admin - Faculties]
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
 *         description: Faculty details retrieved
 */
router.get(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid faculty ID'),
    handleValidationErrors
  ],
  facultiesController.getFacultyById
);

/**
 * @swagger
 * /api/admin/faculties:
 *   post:
 *     summary: Create new faculty
 *     tags: [Admin - Faculties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               dean_name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               office_location:
 *                 type: string
 *               website:
 *                 type: string
 *     responses:
 *       201:
 *         description: Faculty created successfully
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  [
    body('name').isString().trim().notEmpty().isLength({ min: 2, max: 200 }),
    body('code').isString().trim().notEmpty().isLength({ min: 2, max: 50 }),
    body('description').optional().isString().trim(),
    body('dean_name').optional().isString().trim(),
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().matches(/^[0-9]{10,11}$/),
    body('office_location').optional().isString().trim(),
    body('website').optional().isURL(),
    body('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  facultiesController.createFaculty
);

/**
 * @swagger
 * /api/admin/faculties/{id}:
 *   put:
 *     summary: Update faculty
 *     tags: [Admin - Faculties]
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
 *     responses:
 *       200:
 *         description: Faculty updated successfully
 */
router.put(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid faculty ID'),
    body('name').optional().isString().trim().isLength({ min: 2, max: 200 }),
    body('code').optional().isString().trim().isLength({ min: 2, max: 50 }),
    body('description').optional().isString().trim(),
    body('dean_name').optional().isString().trim(),
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().matches(/^[0-9]{10,11}$/),
    body('office_location').optional().isString().trim(),
    body('website').optional().isURL(),
    body('status').optional().isIn(['active', 'inactive']),
    handleValidationErrors
  ],
  facultiesController.updateFaculty
);

/**
 * @swagger
 * /api/admin/faculties/{id}:
 *   delete:
 *     summary: Delete faculty
 *     tags: [Admin - Faculties]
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
 *         description: Faculty deleted successfully
 */
router.delete(
  '/:id',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid faculty ID'),
    handleValidationErrors
  ],
  facultiesController.deleteFaculty
);

/**
 * @swagger
 * /api/admin/faculties/{id}/statistics:
 *   get:
 *     summary: Get faculty statistics
 *     tags: [Admin - Faculties]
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
 */
router.get(
  '/:id/statistics',
  authenticate,
  isAdmin,
  [
    param('id').isInt({ min: 1 }).withMessage('Invalid faculty ID'),
    handleValidationErrors
  ],
  facultiesController.getFacultyStatistics
);

module.exports = router;
