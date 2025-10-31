const { errorHandler, notFoundHandler } = require('../src/middlewares/error.middleware');

// Mock logger
jest.mock('../src/config/logger', () => ({
  error: jest.fn(),
  info: jest.fn(),
  warn: jest.fn()
}));

describe('Error Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      originalUrl: '/api/test',
      method: 'POST',
      ip: '127.0.0.1'
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();

    jest.clearAllMocks();
    process.env.NODE_ENV = 'test';
  });

  describe('errorHandler', () => {
    it('should handle SequelizeValidationError', () => {
      const err = {
        name: 'SequelizeValidationError',
        message: 'Validation error',
        errors: [
          { path: 'email', message: 'Email is required' },
          { path: 'password', message: 'Password must be at least 6 characters' }
        ]
      };

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: [
            { field: 'email', message: 'Email is required' },
            { field: 'password', message: 'Password must be at least 6 characters' }
          ]
        }
      });
    });

    it('should handle SequelizeUniqueConstraintError', () => {
      const err = {
        name: 'SequelizeUniqueConstraintError',
        message: 'Unique constraint error',
        errors: [
          { path: 'email', message: 'email must be unique' }
        ]
      };

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'DUPLICATE_ERROR',
          message: 'Record already exists',
          details: [
            { field: 'email', message: 'email must be unique' }
          ]
        }
      });
    });

    it('should handle SequelizeForeignKeyConstraintError', () => {
      const err = {
        name: 'SequelizeForeignKeyConstraintError',
        message: 'Foreign key constraint failed'
      };

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'FOREIGN_KEY_ERROR',
          message: 'Invalid reference to related data'
        }
      });
    });

    it('should handle custom error with statusCode', () => {
      const err = {
        statusCode: 403,
        code: 'FORBIDDEN',
        message: 'Access denied'
      };

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied'
        }
      });
    });

    it('should handle generic error with 500 status', () => {
      const err = {
        message: 'Something went wrong'
      };

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Something went wrong'
        }
      });
    });

    it('should include stack trace in development mode', () => {
      process.env.NODE_ENV = 'development';
      
      const err = {
        message: 'Test error',
        stack: 'Error: Test error\n    at Test.js:10:5'
      };

      errorHandler(err, req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Test error',
          stack: 'Error: Test error\n    at Test.js:10:5'
        }
      });
    });

    it('should not include stack trace in production', () => {
      process.env.NODE_ENV = 'production';
      
      const err = {
        message: 'Test error',
        stack: 'Error: Test error\n    at Test.js:10:5'
      };

      errorHandler(err, req, res, next);

      const callArg = res.json.mock.calls[0][0];
      expect(callArg.error.stack).toBeUndefined();
    });

    it('should use default message for errors without message', () => {
      const err = {};

      errorHandler(err, req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected error occurred'
        }
      });
    });
  });

  describe('notFoundHandler', () => {
    it('should handle 404 for GET request', () => {
      req.method = 'GET';
      req.originalUrl = '/api/nonexistent';

      notFoundHandler(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Route GET /api/nonexistent not found'
        }
      });
    });

    it('should handle 404 for POST request', () => {
      req.method = 'POST';
      req.originalUrl = '/api/invalid';

      notFoundHandler(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Route POST /api/invalid not found'
        }
      });
    });

    it('should handle 404 for PUT request', () => {
      req.method = 'PUT';
      req.originalUrl = '/api/test/123';

      notFoundHandler(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Route PUT /api/test/123 not found'
        }
      });
    });

    it('should handle 404 for DELETE request', () => {
      req.method = 'DELETE';
      req.originalUrl = '/api/resource/456';

      notFoundHandler(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Route DELETE /api/resource/456 not found'
        }
      });
    });
  });
});
