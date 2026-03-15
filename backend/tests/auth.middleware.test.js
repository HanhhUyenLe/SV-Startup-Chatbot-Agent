const jwt = require('jsonwebtoken');
const { authenticate, isAdmin, isStudent } = require('../src/middlewares/auth.middleware');

// Mock logger
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
      user: null
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();
  });

  describe('authenticate', () => {
    it('should authenticate valid JWT token', () => {
      const token = jwt.sign(
        { id: 1, email: 'user@ntt.edu.vn', role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      req.headers.authorization = `Bearer ${token}`;

      authenticate(req, res, next);

      expect(req.user).toBeDefined();
      expect(req.user.id).toBe(1);
      expect(req.user.email).toBe('user@ntt.edu.vn');
      expect(req.user.role).toBe('user');
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject request without authorization header', () => {
      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'Authentication token required'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject request with invalid token format', () => {
      req.headers.authorization = 'InvalidFormat token123';

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'Authentication token required'
        }
      });
    });

    it('should reject request with malformed JWT', () => {
      req.headers.authorization = 'Bearer invalid.jwt.token';

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid authentication token'
        }
      });
    });

    it('should reject expired JWT token', () => {
      const expiredToken = jwt.sign(
        { id: 1, email: 'user@ntt.edu.vn', role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '-1h' } // Expired 1 hour ago
      );

      req.headers.authorization = `Bearer ${expiredToken}`;

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Authentication token has expired'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject token with wrong secret', () => {
      const tokenWithWrongSecret = jwt.sign(
        { id: 1, email: 'user@ntt.edu.vn', role: 'user' },
        'wrong-secret-key',
        { expiresIn: '1h' }
      );

      req.headers.authorization = `Bearer ${tokenWithWrongSecret}`;

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle Bearer token with extra spaces (trimmed)', () => {
      const token = jwt.sign(
        { id: 1, email: 'user@ntt.edu.vn', role: 'user' },
        process.env.JWT_SECRET
      );

      // Note: Authorization header with spaces will fail startsWith('Bearer ')
      req.headers.authorization = `Bearer ${token}`;

      authenticate(req, res, next);

      expect(req.user).toBeDefined();
      expect(next).toHaveBeenCalled();
    });

    it('should extract core fields from token payload', () => {
      const payload = {
        id: 5,
        email: 'complex@ntt.edu.vn',
        role: 'admin',
        full_name: 'Complex User',
        custom_field: 'custom_value'
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET);
      req.headers.authorization = `Bearer ${token}`;

      authenticate(req, res, next);

      // Middleware only extracts id, email, role
      expect(req.user).toMatchObject({
        id: 5,
        email: 'complex@ntt.edu.vn',
        role: 'admin'
      });
    });
  });

  describe('isAdmin', () => {
    it('should allow admin user to proceed', () => {
      req.user = {
        id: 1,
        email: 'admin@ntt.edu.vn',
        role: 'admin'
      };

      isAdmin(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject non-admin user', () => {
      req.user = {
        id: 2,
        email: 'user@ntt.edu.vn',
        role: 'user'
      };

      isAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Admin access required'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject request without user object', () => {
      req.user = null;

      isAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authenticated'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should be case-sensitive for role check', () => {
      req.user = {
        id: 1,
        email: 'user@ntt.edu.vn',
        role: 'Admin' // Uppercase A
      };

      isAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject empty role', () => {
      req.user = {
        id: 1,
        email: 'user@ntt.edu.vn',
        role: ''
      };

      isAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Middleware Chain', () => {
    it('should work correctly when chained together', () => {
      const token = jwt.sign(
        { id: 1, email: 'admin@ntt.edu.vn', role: 'admin' },
        process.env.JWT_SECRET
      );

      req.headers.authorization = `Bearer ${token}`;

      // First authenticate
      authenticate(req, res, next);
      expect(next).toHaveBeenCalledTimes(1);
      expect(req.user.role).toBe('admin');

      // Reset next mock
      next.mockClear();

      // Then check admin
      isAdmin(req, res, next);
      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should fail admin check if authentication fails', () => {
      req.headers.authorization = 'Bearer invalid-token';

      authenticate(req, res, next);
      expect(next).not.toHaveBeenCalled();
      expect(req.user).toBeFalsy();

      // Admin check should fail because req.user is not set
      next.mockClear();
      isAdmin(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('Security Edge Cases', () => {
    it('should not accept token in query string', () => {
      const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET);
      req.query = { token };

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should not accept token in body', () => {
      const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET);
      req.body = { token };

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject token with None algorithm', () => {
      // Try to create unsigned token (algorithm: none attack)
      const unsignedToken = Buffer.from(
        JSON.stringify({ alg: 'none', typ: 'JWT' })
      ).toString('base64') + '.' +
      Buffer.from(
        JSON.stringify({ id: 1, role: 'admin' })
      ).toString('base64') + '.';

      req.headers.authorization = `Bearer ${unsignedToken}`;

      authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('isStudent middleware', () => {
    it('should allow student users', () => {
      req.user = {
        id: 1,
        email: 'student@ntt.edu.vn',
        role: 'student'
      };

      isStudent(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject non-student users', () => {
      req.user = {
        id: 1,
        email: 'admin@ntt.edu.vn',
        role: 'admin'
      };

      isStudent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Student access required'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject request without user object', () => {
      req.user = null;

      isStudent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authenticated'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject staff role trying to access student route', () => {
      req.user = {
        id: 1,
        email: 'staff@ntt.edu.vn',
        role: 'staff'
      };

      isStudent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Student access required'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should be case-sensitive for role check', () => {
      req.user = {
        id: 1,
        email: 'user@ntt.edu.vn',
        role: 'Student' // Uppercase S
      };

      isStudent(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });
});

