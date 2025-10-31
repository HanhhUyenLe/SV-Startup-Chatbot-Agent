// Test setup file - runs before all tests

// Load test environment variables from .env.test
require('dotenv').config({ path: '.env.test' });

// Ensure NODE_ENV is test
process.env.NODE_ENV = 'test';

// Extend Jest matchers
expect.extend({
  toBeValidJWT(received) {
    const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
    const pass = jwtRegex.test(received);
    
    return {
      pass,
      message: () => pass
        ? `expected ${received} not to be a valid JWT`
        : `expected ${received} to be a valid JWT`
    };
  }
});

// Global test helpers
global.mockUser = {
  id: 1,
  email: 'test@ntt.edu.vn',
  full_name: 'Test User',
  role: 'user'
};

global.mockAdmin = {
  id: 2,
  email: 'admin@ntt.edu.vn',
  full_name: 'Admin User',
  role: 'admin'
};

global.mockStudent = {
  id: 1,
  user_id: 1,
  student_code: 'NTT2024001',
  major_id: 1,
  phone: '0123456789',
  status: 'active',
  gpa: 3.5,
  enrollment_year: 2024
};

// Console suppression for cleaner test output
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});
