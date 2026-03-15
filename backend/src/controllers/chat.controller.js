const axios = require('axios');
const logger = require('../config/logger');

const CHATBOT_API = process.env.CHATBOT_URL || 'http://localhost:8501';
const CHATBOT_TIMEOUT = 30000; // 30 seconds

/**
 * Send message to chatbot (Flask proxy)
 * POST /api/chat
 */
const sendMessage = async (req, res, next) => {
  try {
    const { message, session_id, tts_enabled } = req.body;
    const userId = req.user?.id;

    // Validate message
    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMPTY_MESSAGE',
          message: 'Message cannot be empty'
        }
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MESSAGE_TOO_LONG',
          message: 'Message exceeds maximum length of 1000 characters'
        }
      });
    }

    // Generate session ID if not provided
    const chatSessionId = session_id || `session_${Date.now()}_${userId || 'guest'}`;

    logger.info(`Chat message from user ${userId || 'guest'}: ${message.substring(0, 50)}...`);

    // Forward request to Flask chatbot
    const response = await axios.post(
      `${CHATBOT_API}/api/chat`,
      {
        message: message.trim(),
        session_id: chatSessionId,
        tts_enabled: tts_enabled || false,
        user_id: userId
      },
      {
        timeout: CHATBOT_TIMEOUT,
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': process.env.CHATBOT_API_KEY || ''
        }
      }
    );

    const botResponse = response.data;

    logger.info(`Chatbot response received for session ${chatSessionId}`);

    // Return response
    res.json({
      success: true,
      data: {
        answer: botResponse.answer || botResponse.response || '',
        audio_data: botResponse.audio_data,
        session_id: chatSessionId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Chatbot error:', error);

    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({
        success: false,
        error: {
          code: 'CHATBOT_TIMEOUT',
          message: 'Chatbot is taking too long to respond. Please try again.'
        }
      });
    }

    // Handle connection errors
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        error: {
          code: 'CHATBOT_UNAVAILABLE',
          message: 'Chatbot service is currently unavailable. Please try again later.'
        }
      });
    }

    // Handle Flask errors
    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        error: {
          code: 'CHATBOT_ERROR',
          message: error.response.data?.error || 'Failed to get chatbot response'
        }
      });
    }

    next(error);
  }
};

/**
 * Get chat history for current user
 * GET /api/chat/history
 */
const getChatHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query;

    // TODO: Implement chat history retrieval from database
    // For now, return placeholder
    
    res.json({
      success: true,
      data: {
        messages: [],
        count: 0
      },
      message: 'Chat history feature coming soon'
    });
  } catch (error) {
    logger.error('Get chat history error:', error);
    next(error);
  }
};

/**
 * Clear chat session
 * DELETE /api/chat/session/:session_id
 */
const clearSession = async (req, res, next) => {
  try {
    const { session_id } = req.params;

    // TODO: Implement session clearing in database

    logger.info(`Chat session cleared: ${session_id}`);

    res.json({
      success: true,
      message: 'Chat session cleared successfully'
    });
  } catch (error) {
    logger.error('Clear session error:', error);
    next(error);
  }
};

/**
 * Health check for chatbot service
 * GET /api/chat/health
 */
const checkChatbotHealth = async (req, res, next) => {
  try {
    const response = await axios.get(`${CHATBOT_API}/health`, {
      timeout: 5000
    });

    res.json({
      success: true,
      data: {
        status: 'healthy',
        chatbot_url: CHATBOT_API,
        response: response.data
      }
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: {
        code: 'CHATBOT_UNHEALTHY',
        message: 'Chatbot service is not responding',
        chatbot_url: CHATBOT_API
      }
    });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  clearSession,
  checkChatbotHealth
};
