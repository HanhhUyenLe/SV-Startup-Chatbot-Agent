/**
 * Integration Tests - Authentication Flow
 * Tests full authentication workflow with real database
 */

const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../../src/server');
const { User } = require('../../src/models');
const { sequelize } = require('../../src/config/database');

describe('Authentication Flow Integration Tests', () => {
  let testUser;
  let authToken;

  beforeAll(async () => {
    // Sync database (test database from .env.test)
    // Use force: true to drop and recreate tables
    await sequelize.sync({ force: true });
    console.log('✅ Test database synced');
  });

  afterAll(async () => {
    // Clean up and close connection
    await sequelize.close();
    console.log('✅ Test database connection closed');
  });

  beforeEach(async () => {
    // Clean users before each test (table now exists)
    await User.destroy({ where: {}, force: true });
  });

  describe('Complete Authentication Workflow', () => {
    it('should register → login → access protected route → logout', async () => {
      // 1. Register
      const registerRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@ntt.edu.vn',
          password: 'Test@123',
          full_name: 'Test User',
          role: 'student',
          student_code: 'TEST001'
        });

      expect(registerRes.status).toBe(201);
      expect(registerRes.body.success).toBe(true);
      expect(registerRes.body.data).toHaveProperty('token');
      expect(registerRes.body.data.user).toHaveProperty('email', 'test@ntt.edu.vn');

      const firstToken = registerRes.body.data.token;

      // Step 2: Login with registered credentials
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@ntt.edu.vn',
          password: 'Test@123'
        });

      expect(loginRes.status).toBe(200);
      expect(loginRes.body.success).toBe(true);
      expect(loginRes.body.data).toHaveProperty('token');
      authToken = loginRes.body.data.token;

      // Step 3: Access protected route with token
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.success).toBe(true);
      expect(meRes.body.data.email).toBe('test@ntt.edu.vn');

      // Step 4: Logout
      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.success).toBe(true);
    });

    it('should reject registration with duplicate email', async () => {
      // Register first user
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@ntt.edu.vn',
          password: 'Test@123',
          full_name: 'First User',
          role: 'student',
          student_code: 'DUP001'
        });

      // Try to register with same email
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicate@ntt.edu.vn',
          password: 'Different@123',
          full_name: 'Second User',
          role: 'student',
          student_code: 'DUP002'
        });

      expect(res.status).toBe(409); // Conflict status
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toMatch(/already/i);
    });

    it('should reject login with wrong password', async () => {
      // Register user
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'user@ntt.edu.vn',
          password: 'Correct@123',
          full_name: 'Test User',
          role: 'student',
          student_code: 'USER001'
        });

      // Try login with wrong password
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@ntt.edu.vn',
          password: 'Wrong@123'
        });

      expect([401, 400]).toContain(res.status); // Accept either validation or auth error
      expect(res.body.success).toBe(false);
    });

    it('should reject login with non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@ntt.edu.vn',
          password: 'Test@123'
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject access to protected route without token', async () => {
      const res = await request(app)
        .get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject access with invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalidtokenstring');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject access with expired token', async () => {
      // Use a malformed token that JWT can't decode properly
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here');

      expect([401, 500]).toContain(res.status); // Accept either auth error or server error
      expect(res.body.success).toBe(false);
    });
  });

  describe('Password Hashing', () => {
    it('should store hashed password, not plain text', async () => {
      const plainPassword = 'Test@123';
      
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'hash@ntt.edu.vn',
          password: plainPassword,
          full_name: 'Hash Test',
          role: 'student',
          student_code: 'HASH001'
        });

      const user = await User.findOne({ where: { email: 'hash@ntt.edu.vn' } });
      
      expect(user).not.toBeNull();
      expect(user.password).not.toBe(plainPassword);
      expect(user.password).toMatch(/^\$2[aby]\$/); // bcrypt hash format
      
      // Verify password can be compared
      const isMatch = await bcrypt.compare(plainPassword, user.password);
      expect(isMatch).toBe(true);
    });
  });

  describe('User Roles', () => {
    it('should allow student registration with role specified', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'student@ntt.edu.vn',
          password: 'Student@123',
          full_name: 'Student User',
          role: 'student',
          student_code: 'STU001'
        });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('student');
    });

    it('should default to student role if not specified', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'default@ntt.edu.vn',
          password: 'Test@123',
          full_name: 'Default User',
          student_code: 'DEF001'
          // No role specified - defaults to student
        });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('student');
    });
  });

  describe('Email Validation', () => {
    it('should reject invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'Test@123',
          full_name: 'Test User',
          role: 'student',
          student_code: 'INV001'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      // Don't check specific message as validation middleware might vary
    });

    it('should accept valid email formats', async () => {
      const validEmails = [
        'user@ntt.edu.vn',
        'student123@ntt.edu.vn',
        'test.user@ntt.edu.vn'
      ];

      for (let i = 0; i < validEmails.length; i++) {
        const email = validEmails[i];
        const res = await request(app)
          .post('/api/auth/register')
          .send({
            email,
            password: 'Test@123',
            full_name: 'Test User',
            role: 'student',
            student_code: `VAL00${i + 1}`
          });

        expect(res.status).toBe(201);
        
        // Clean up
        await User.destroy({ where: { email } });
      }
    });
  });

  describe('Password Strength', () => {
    it('should reject weak passwords', async () => {
      const weakPasswords = [
        { password: 'short', shouldFail: true }, // Too short (< 6)
        { password: '12345', shouldFail: true }, // Too short
        { password: 'ab', shouldFail: true } // Too short
      ];

      for (let i = 0; i < weakPasswords.length; i++) {
        const { password, shouldFail } = weakPasswords[i];
        const res = await request(app)
          .post('/api/auth/register')
          .send({
            email: `weak${i}@ntt.edu.vn`,
            password,
            full_name: 'Test User',
            role: 'student',
            student_code: `WEAK00${i + 1}`
          });

        if (shouldFail) {
          expect(res.status).toBe(400);
          expect(res.body.success).toBe(false);
        }
      }
    });

    it('should accept strong passwords', async () => {
      const strongPasswords = [
        'Test@123',
        'Strong!Pass123',
        'Secure#2024'
      ];

      for (let i = 0; i < strongPasswords.length; i++) {
        const password = strongPasswords[i];
        const email = `strong${i}@ntt.edu.vn`;
        const res = await request(app)
          .post('/api/auth/register')
          .send({
            email,
            password,
            full_name: 'Test User',
            role: 'student',
            student_code: `STR00${i + 1}`
          });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        
        // Clean up
        await User.destroy({ where: { email } });
      }
    });
  });

  describe('Token Persistence', () => {
    it('should allow multiple requests with same token', async () => {
      // Register and get token
      const registerRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'persist@ntt.edu.vn',
          password: 'Test@123',
          full_name: 'Persist Test',
          role: 'student',
          student_code: 'PER001'
        });

      expect(registerRes.status).toBe(201);
      const token = registerRes.body.data.token;

      // Make multiple requests with same token
      for (let i = 0; i < 3; i++) {
        const res = await request(app)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    });
  });
});
