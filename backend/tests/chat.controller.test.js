/**
 * Tests cho Chat Controller
 * 
 * Endpoints:
 * - POST /api/chat - Gửi tin nhắn (proxy to Flask)
 * - GET /api/chat/history - Lịch sử chat
 * - DELETE /api/chat/session/:session_id - Xóa session
 * - GET /api/chat/health - Health check chatbot
 */

// ===== CRITICAL: Mock axios BEFORE any imports =====
const mockAxios = {
  post: jest.fn(),
  get: jest.fn()
};

jest.mock('axios', () => mockAxios);

// ===== Mock logger =====
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

// ===== Import controller AFTER mocks =====
const { 
  sendMessage, 
  getChatHistory, 
  clearSession, 
  checkChatbotHealth 
} = require('../src/controllers/chat.controller');

describe('Chat Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
      user: { id: 1, email: 'test@ntt.edu.vn' }
    };
    res = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    
    jest.clearAllMocks();
  });

  // ===== sendMessage Tests =====
  describe('sendMessage', () => {
    it('should send message to chatbot successfully', async () => {
      req.body = {
        message: 'Hello chatbot',
        session_id: 'test_session_123',
        tts_enabled: false
      };

      const mockResponse = {
        data: {
          answer: 'Hello! How can I help you?',
          audio_data: null
        }
      };

      mockAxios.post.mockResolvedValue(mockResponse);

      await sendMessage(req, res, next);

      expect(mockAxios.post).toHaveBeenCalledWith(
        'http://localhost:8501/api/chat',
        {
          message: 'Hello chatbot',
          session_id: 'test_session_123',
          tts_enabled: false,
          user_id: 1
        },
        expect.objectContaining({
          timeout: 30000,
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          answer: 'Hello! How can I help you?',
          audio_data: null,
          session_id: 'test_session_123'
        })
      });
    });

    it('should generate session_id if not provided', async () => {
      req.body = {
        message: 'Test message'
      };

      const mockResponse = {
        data: {
          answer: 'Response',
          audio_data: null
        }
      };

      mockAxios.post.mockResolvedValue(mockResponse);

      await sendMessage(req, res, next);

      // Verify session_id was generated
      const callArgs = mockAxios.post.mock.calls[0][1];
      expect(callArgs.session_id).toMatch(/^session_\d+_1$/);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            answer: 'Response'
          })
        })
      );
    });

    it('should return 400 if message is empty', async () => {
      req.body = {
        message: ''
      };

      await sendMessage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'EMPTY_MESSAGE',
          message: 'Message cannot be empty'
        }
      });

      expect(mockAxios.post).not.toHaveBeenCalled();
    });

    it('should return 400 if message is too long', async () => {
      req.body = {
        message: 'a'.repeat(1001)
      };

      await sendMessage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'MESSAGE_TOO_LONG',
          message: 'Message exceeds maximum length of 1000 characters'
        }
      });

      expect(mockAxios.post).not.toHaveBeenCalled();
    });

    it('should return 504 on timeout', async () => {
      req.body = {
        message: 'Test message'
      };

      const timeoutError = new Error('Timeout');
      timeoutError.code = 'ECONNABORTED';

      mockAxios.post.mockRejectedValue(timeoutError);

      await sendMessage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(504);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'CHATBOT_TIMEOUT',
          message: 'Chatbot is taking too long to respond. Please try again.'
        }
      });

      expect(next).not.toHaveBeenCalled();
    });

    it('should return 503 on connection refused', async () => {
      req.body = {
        message: 'Test message'
      };

      const connError = new Error('Connection refused');
      connError.code = 'ECONNREFUSED';

      mockAxios.post.mockRejectedValue(connError);

      await sendMessage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(503);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'CHATBOT_UNAVAILABLE',
          message: 'Chatbot service is currently unavailable. Please try again later.'
        }
      });

      expect(next).not.toHaveBeenCalled();
    });

    it('should handle Flask error responses', async () => {
      req.body = {
        message: 'Test message'
      };

      const flaskError = new Error('Flask error');
      flaskError.response = {
        status: 500,
        data: {
          error: 'Internal server error in chatbot'
        }
      };

      mockAxios.post.mockRejectedValue(flaskError);

      await sendMessage(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'CHATBOT_ERROR',
          message: 'Internal server error in chatbot'
        }
      });

      expect(next).not.toHaveBeenCalled();
    });

    it('should call next() for unexpected errors', async () => {
      req.body = {
        message: 'Test message'
      };

      const unexpectedError = new Error('Unexpected error');

      mockAxios.post.mockRejectedValue(unexpectedError);

      await sendMessage(req, res, next);

      expect(next).toHaveBeenCalledWith(unexpectedError);
    });

    it('should work with guest user (no user_id)', async () => {
      req.user = undefined; // Guest user
      req.body = {
        message: 'Hello from guest'
      };

      const mockResponse = {
        data: {
          answer: 'Hello guest!',
          audio_data: null
        }
      };

      mockAxios.post.mockResolvedValue(mockResponse);

      await sendMessage(req, res, next);

      const callArgs = mockAxios.post.mock.calls[0][1];
      expect(callArgs.session_id).toMatch(/^session_\d+_guest$/);
      expect(callArgs.user_id).toBeUndefined();

      expect(res.json).toHaveBeenCalled();
    });

    it('should handle response with response field instead of answer', async () => {
      req.body = {
        message: 'Test'
      };

      const mockResponse = {
        data: {
          response: 'This is a response', // Using 'response' instead of 'answer'
          audio_data: null
        }
      };

      mockAxios.post.mockResolvedValue(mockResponse);

      await sendMessage(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          answer: 'This is a response'
        })
      });
    });
  });

  // ===== getChatHistory Tests =====
  describe('getChatHistory', () => {
    it('should return placeholder chat history', async () => {
      req.query = { limit: 20 };

      await getChatHistory(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          messages: [],
          count: 0
        },
        message: 'Chat history feature coming soon'
      });
    });

    it('should use default limit if not provided', async () => {
      await getChatHistory(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          messages: [],
          count: 0
        },
        message: 'Chat history feature coming soon'
      });
    });

    it('should handle errors', async () => {
      const error = new Error('Database error');
      req.user = null; // Cause error

      await getChatHistory(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  // ===== clearSession Tests =====
  describe('clearSession', () => {
    it('should clear session successfully', async () => {
      req.params.session_id = 'test_session_123';

      await clearSession(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Chat session cleared successfully'
      });
    });

    it('should handle errors', async () => {
      req.params = {}; // Missing session_id
      const error = new Error('Session error');

      // Force error by making logger throw
      const logger = require('../src/config/logger');
      logger.info.mockImplementation(() => {
        throw error;
      });

      await clearSession(req, res, next);

      expect(next).toHaveBeenCalledWith(error);

      // Restore logger
      logger.info.mockRestore();
    });
  });

  // ===== checkChatbotHealth Tests =====
  describe('checkChatbotHealth', () => {
    it('should return healthy status when chatbot responds', async () => {
      const mockResponse = {
        data: {
          status: 'ok',
          version: '1.0.0'
        }
      };

      mockAxios.get.mockResolvedValue(mockResponse);

      await checkChatbotHealth(req, res, next);

      expect(mockAxios.get).toHaveBeenCalledWith(
        'http://localhost:8501/health',
        { timeout: 5000 }
      );

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          status: 'healthy',
          chatbot_url: 'http://localhost:8501',
          response: mockResponse.data
        }
      });
    });

    it('should return 503 when chatbot is not responding', async () => {
      const error = new Error('Connection timeout');

      mockAxios.get.mockRejectedValue(error);

      await checkChatbotHealth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(503);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'CHATBOT_UNHEALTHY',
          message: 'Chatbot service is not responding',
          chatbot_url: 'http://localhost:8501'
        }
      });
    });
  });
});
