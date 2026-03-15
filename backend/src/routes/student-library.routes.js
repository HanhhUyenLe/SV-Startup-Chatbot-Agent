/**
 * Student Library Routes
 * Routes for student library resource access
 * Base path: /api/student/library
 */

const express = require('express');
const router = express.Router();

const libraryController = require('../controllers/student-library.controller');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * /api/student/library:
 *   get:
 *     summary: Get all library resources
 *     tags: [Student Library]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [all, course_material, exam, video, ebook, lab_manual]
 *       - in: query
 *         name: semester
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: course_code
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: Resources retrieved successfully
 */
router.get(
  '/',
  authenticate,
  libraryController.getLibraryResources
);

/**
 * @swagger
 * /api/student/library/recent:
 *   get:
 *     summary: Get recent library resources
 *     tags: [Student Library]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Recent resources retrieved successfully
 */
router.get(
  '/recent',
  authenticate,
  libraryController.getRecentResources
);

/**
 * @swagger
 * /api/student/library/{id}:
 *   get:
 *     summary: Get library resource by ID
 *     tags: [Student Library]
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
 *         description: Resource retrieved successfully
 *       404:
 *         description: Resource not found
 */
router.get(
  '/:id',
  authenticate,
  libraryController.getResourceById
);

/**
 * @swagger
 * /api/student/library/{id}/download:
 *   get:
 *     summary: Download library resource file
 *     tags: [Student Library]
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
 *         description: File download started
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Resource or file not found
 */
router.get(
  '/:id/download',
  authenticate,
  libraryController.downloadResource
);

module.exports = router;
