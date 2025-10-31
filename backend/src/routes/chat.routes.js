const express = require('express');
const { body, param, query } = require('express-validator');

const router = express.Router();

const chatController = require('../controllers/chat.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validation.middleware');

/**
 * @route   GET /api/chat/health
 * @desc    Check chatbot service health
 * @access  Public
 */
router.get('/health', chatController.checkChatbotHealth);

/**
 * @route   POST /api/chat
 * @desc    Send message to chatbot
 * @access  Public (but can be authenticated)
 */
router.post(
  '/',
  [
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ max: 1000 })
      .withMessage('Message must not exceed 1000 characters'),
    body('session_id')
      .optional()
      .trim(),
    body('tts_enabled')
      .optional()
      .isBoolean()
      .withMessage('TTS enabled must be a boolean'),
    handleValidationErrors
  ],
  chatController.sendMessage
);

/**
 * @route   GET /api/chat/history
 * @desc    Get chat history for current user
 * @access  Private
 */
router.get(
  '/history',
  authenticate,
  [
    query('limit').optional().isInt({ min: 1, max: 100 }),
    handleValidationErrors
  ],
  chatController.getChatHistory
);

/**
 * @route   DELETE /api/chat/session/:session_id
 * @desc    Clear chat session
 * @access  Private
 */
router.delete(
  '/session/:session_id',
  authenticate,
  [
    param('session_id').notEmpty().withMessage('Session ID is required'),
    handleValidationErrors
  ],
  chatController.clearSession
);

module.exports = router;
