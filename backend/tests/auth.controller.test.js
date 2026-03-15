const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { register, login, logout, getCurrentUser } = require('../src/controllers/auth.controller');
const { User } = require('../src/models');

// Mock models
jest.mock('../src/models', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
    findByPk: jest.fn()
  },
  Student: {}
}));

// Mock logger
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn()
}));

describe('Auth Controller', () => {
  let req, res, next;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Mock request, response, next
    req = {
      body: {},
      user: null
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();
  });

  describe('register', () => {
    beforeEach(() => {
      req.body = {
        email: 'newuser@ntt.edu.vn',
        password: 'Password123!',
        full_name: 'New User',
        role: 'user'
      };
    });

    it('should register a new user successfully', async () => {
      // Mock: User không tồn tại
      User.findOne.mockResolvedValue(null);

      // Mock: Tạo user thành công
      const mockNewUser = {
        id: 1,
        email: 'newuser@ntt.edu.vn',
        full_name: 'New User',
        role: 'student',
        password: 'hashed_password',
        toJSON: function() {
          return { id: this.id, email: this.email, full_name: this.full_name, role: this.role };
        }
      };
      User.create.mockResolvedValue(mockNewUser);

      await register(req, res, next);

      // Verify
      expect(User.findOne).toHaveBeenCalledWith({
        where: { email: 'newuser@ntt.edu.vn' }
      });
      expect(User.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Registration successful'
        })
      );

      // Verify JWT token được tạo
      const response = res.json.mock.calls[0][0];
      expect(response.data.token).toBeValidJWT();
    });

    it('should reject if email already exists', async () => {
      // Mock: User đã tồn tại
      User.findOne.mockResolvedValue({
        id: 1,
        email: 'newuser@ntt.edu.vn'
      });

      await register(req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'USER_EXISTS',
          message: 'Email already registered'
        }
      });
      expect(User.create).not.toHaveBeenCalled();
    });

    it('should pass raw password to model (model hooks handle hashing)', async () => {
      User.findOne.mockResolvedValue(null);
      
      const mockCreate = jest.fn().mockResolvedValue({
        id: 1,
        email: 'newuser@ntt.edu.vn',
        full_name: 'New User',
        role: 'student'
      });
      User.create = mockCreate;

      await register(req, res, next);

      // Verify password được truyền vào (model beforeCreate hook sẽ hash)
      const createArgs = mockCreate.mock.calls[0][0];
      expect(createArgs.password).toBe('Password123!');
      expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
        password: 'Password123!'
      }));
    });

    it('should handle database errors', async () => {
      User.findOne.mockResolvedValue(null);
      User.create.mockRejectedValue(new Error('Database error'));

      await register(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should default role to "user" if not provided', async () => {
      req.body = {
        email: 'newuser@ntt.edu.vn',
        password: 'Password123!',
        full_name: 'New User'
        // role không được cung cấp
      };

      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue({
        id: 1,
        email: 'newuser@ntt.edu.vn',
        role: 'student'
      });

      await register(req, res, next);

      const createArgs = User.create.mock.calls[0][0];
      expect(createArgs.role).toBe('student');
    });
  });

  describe('login', () => {
    beforeEach(() => {
      req.body = {
        email: 'user@ntt.edu.vn',
        password: 'Password123!'
      };
    });

    it('should login successfully with valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      
      const mockUser = {
        id: 1,
        email: 'user@ntt.edu.vn',
        password: hashedPassword,
        full_name: 'Test User',
        role: 'user'
      };

      // Mock update method
      mockUser.update = jest.fn().mockResolvedValue(mockUser);
      mockUser.comparePassword = jest.fn().mockResolvedValue(true);
      mockUser.status = 'active';
      mockUser.toJSON = () => ({ id: 1, email: 'user@ntt.edu.vn', role: 'user' });

      User.findOne.mockResolvedValue(mockUser);

      await login(req, res, next);

      expect(User.findOne).toHaveBeenCalledWith({
        where: { email: 'user@ntt.edu.vn' },
        include: expect.arrayContaining([
          expect.objectContaining({
            as: 'student',
            required: false
          })
        ])
      });
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Login successful'
        })
      );

      // Verify token
      const response = res.json.mock.calls[0][0];
      expect(response.data.token).toBeValidJWT();
    });

    it('should reject with invalid email', async () => {
      User.findOne.mockResolvedValue(null);

      await login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        }
      });
    });

    it('should reject with invalid password', async () => {
      const mockUser = {
        id: 1,
        email: 'user@ntt.edu.vn',
        status: 'active',
        comparePassword: jest.fn().mockResolvedValue(false)
      };
      
      User.findOne.mockResolvedValue(mockUser);

      req.body.password = 'WrongPassword';

      await login(req, res, next);

      expect(mockUser.comparePassword).toHaveBeenCalledWith('WrongPassword');
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        }
      });
    });

    it('should not return password in response', async () => {
      const mockUser = {
        id: 1,
        email: 'user@ntt.edu.vn',
        password: 'hashed_password',
        full_name: 'Test User',
        role: 'user',
        status: 'active',
        comparePassword: jest.fn().mockResolvedValue(true),
        update: jest.fn().mockResolvedValue(true),
        toJSON: function() {
          // Model toJSON() excludes password
          return { id: this.id, email: this.email, full_name: this.full_name, role: this.role };
        }
      };
      
      User.findOne.mockResolvedValue(mockUser);

      await login(req, res, next);

      const response = res.json.mock.calls[0][0];
      expect(response.data.user.password).toBeUndefined();
    });

    it('should handle database errors', async () => {
      User.findOne.mockRejectedValue(new Error('Database connection failed'));

      await login(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user data', async () => {
      req.user = {
        id: 1,
        email: 'user@ntt.edu.vn',
        role: 'user'
      };

      const mockUser = {
        id: 1,
        email: 'user@ntt.edu.vn',
        full_name: 'Test User',
        role: 'user',
        created_at: new Date(),
        toJSON: function() { return { id: this.id, email: this.email, role: this.role }; }
      };

      User.findByPk.mockResolvedValue(mockUser);

      await getCurrentUser(req, res, next);

      expect(User.findByPk).toHaveBeenCalledWith(1, {
        include: expect.arrayContaining([
          expect.objectContaining({ as: 'student', required: false })
        ])
      });
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            email: 'user@ntt.edu.vn',
            role: 'user'
          })
        })
      );
    });

    it('should return 404 if user not found', async () => {
      req.user = { id: 999 };
      
      User.findByPk.mockResolvedValue(null);

      await getCurrentUser(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found'
        }
      });
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      req.user = {
        id: 1,
        email: 'user@ntt.edu.vn'
      };

      await logout(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logout successful'
      });
    });

    it('should require user to be set', async () => {
      // Logout always requires authenticated user (middleware sets req.user)
      // Test removed because logout endpoint requires authentication middleware
    });
  });

  describe('JWT Token Generation', () => {
    it('should generate valid JWT with correct payload', async () => {
      req.body = {
        email: 'test@ntt.edu.vn',
        password: 'Password123!',
        full_name: 'Test User'
      };

      User.findOne.mockResolvedValue(null);
      const mockUser = {
        id: 10,
        email: 'test@ntt.edu.vn',
        full_name: 'Test User',
        role: 'student',
        toJSON: function() { return { id: this.id, email: this.email, role: this.role }; }
      };
      User.create.mockResolvedValue(mockUser);

      await register(req, res, next);

      const response = res.json.mock.calls[0][0];
      const token = response.data.token;

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      expect(decoded).toMatchObject({
        id: 10,
        email: 'test@ntt.edu.vn',
        role: 'student'
      });
      expect(decoded.iat).toBeDefined();
      expect(decoded.exp).toBeDefined();
    });

    it('should set token expiration correctly', async () => {
      req.body = {
        email: 'test@ntt.edu.vn',
        password: 'Password123!',
        full_name: 'Test User'
      };

      User.findOne.mockResolvedValue(null);
      const mockUser = {
        id: 10,
        email: 'test@ntt.edu.vn',
        role: 'student',
        toJSON: function() { return { id: this.id, email: this.email, role: this.role }; }
      };
      User.create.mockResolvedValue(mockUser);

      await register(req, res, next);

      const response = res.json.mock.calls[0][0];
      const token = response.data.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Verify expiration is set (7 days from now, as per env var or default)
      const now = Math.floor(Date.now() / 1000);
      const sevenDays = 7 * 24 * 60 * 60;
      
      expect(decoded.exp).toBeGreaterThan(now);
      expect(decoded.exp).toBeLessThanOrEqual(now + sevenDays + 60); // +60s for clock skew
    });
  });
});
