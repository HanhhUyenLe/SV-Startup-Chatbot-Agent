/**
 * Routes Configuration Tests
 * Tests that route files can be imported without errors
 */

describe('Routes Configuration', () => {
  test('should import auth routes', () => {
    const authRoutes = require('../../src/routes/auth.routes');
    expect(authRoutes).toBeDefined();
  });

  test('should import student routes', () => {
    const studentRoutes = require('../../src/routes/student.routes');
    expect(studentRoutes).toBeDefined();
  });

  test('should import news routes', () => {
    const newsRoutes = require('../../src/routes/news.routes');
    expect(newsRoutes).toBeDefined();
  });

  test('should import major routes', () => {
    const majorRoutes = require('../../src/routes/major.routes');
    expect(majorRoutes).toBeDefined();
  });

  test('should import admin routes', () => {
    const adminRoutes = require('../../src/routes/admin.routes');
    expect(adminRoutes).toBeDefined();
  });

  test('should import chat routes', () => {
    const chatRoutes = require('../../src/routes/chat.routes');
    expect(chatRoutes).toBeDefined();
  });

  test('should import upload routes', () => {
    const uploadRoutes = require('../../src/routes/upload.routes');
    expect(uploadRoutes).toBeDefined();
  });
});
