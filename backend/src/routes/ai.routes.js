const express = require('express');

const router = express.Router();
const { body, param, query } = require('express-validator');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');
const aiController = require('../controllers/ai.controller');

/**
 * @swagger
 * tags:
 *   name: AI Chat
 *   description: AI-powered chatbot endpoints with RAG
 */

/**
 * @swagger
 * /api/ai/chat:
 *   post:
 *     summary: Send message to AI chatbot
 *     description: Send a message and receive AI-generated response with optional RAG
 *     tags: [AI Chat]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 2000
 *                 example: Học phí của trường là bao nhiêu?
 *               session_id:
 *                 type: string
 *                 description: Optional session ID for conversation continuity
 *                 example: session_1234567890_user123
 *               use_rag:
 *                 type: boolean
 *                 default: true
 *                 description: Use Retrieval Augmented Generation
 *     responses:
 *       200:
 *         description: Chat response generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     answer:
 *                       type: string
 *                     confidence:
 *                       type: number
 *                       minimum: 0
 *                       maximum: 1
 *                     session_id:
 *                       type: string
 *                     sources:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           question:
 *                             type: string
 *                           category:
 *                             type: string
 *                     metadata:
 *                       type: object
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post(
  '/chat',
  authenticate,
  [
    body('message')
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ min: 1, max: 2000 })
      .withMessage('Message must be 1-2000 characters'),
    body('session_id').optional().isString().withMessage('session_id must be a string'),
    body('use_rag').optional().isBoolean().withMessage('use_rag must be boolean'),
    handleValidationErrors
  ],
  aiController.chat
);

/**
 * @swagger
 * /api/ai/chat/history/{session_id}:
 *   get:
 *     summary: Get chat session history
 *     description: Retrieve conversation history for a specific session
 *     tags: [AI Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 200
 *           default: 50
 *     responses:
 *       200:
 *         description: History retrieved
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Session not found
 */
router.get(
  '/chat/history/:session_id',
  authenticate,
  [
    param('session_id').notEmpty().withMessage('session_id is required'),
    query('limit').optional().isInt({ min: 1, max: 200 }).withMessage('limit must be 1-200'),
    handleValidationErrors
  ],
  aiController.getChatHistory
);

/**
 * @swagger
 * /api/ai/chat/sessions/{session_id}:
 *   delete:
 *     summary: Clear chat session
 *     description: Delete conversation history for a session
 *     tags: [AI Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Session cleared
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Session not found
 */
router.delete(
  '/chat/sessions/:session_id',
  authenticate,
  [param('session_id').notEmpty().withMessage('session_id is required'), handleValidationErrors],
  aiController.clearChatSession
);

/**
 * @swagger
 * /api/ai/chat/analytics:
 *   get:
 *     summary: Get chat analytics (Admin only)
 *     description: Retrieve chatbot usage analytics and metrics
 *     tags: [AI Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Analytics retrieved
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Admin only)
 */
router.get(
  '/chat/analytics',
  authenticate,
  isAdmin,
  [
    query('start_date').optional().isISO8601().withMessage('Invalid start_date format'),
    query('end_date').optional().isISO8601().withMessage('Invalid end_date format'),
    handleValidationErrors
  ],
  aiController.getChatAnalytics
);

module.exports = router;
