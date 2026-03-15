/**
 * Tests for Database Models
 * Simple tests to import and validate model definitions
 */

const { User, Student, News } = require('../../src/models');
const { DataTypes } = require('sequelize');

describe('Database Models', () => {
  describe('User Model', () => {
    test('should be defined', () => {
      expect(User).toBeDefined();
    });

    test('should have model name', () => {
      expect(User.name).toBe('User');
    });

    test('should have email attribute', () => {
      const attributes = User.rawAttributes;
      expect(attributes.email).toBeDefined();
      expect(attributes.email.type).toBeInstanceOf(DataTypes.STRING);
    });

    test('should have password attribute', () => {
      const attributes = User.rawAttributes;
      expect(attributes.password).toBeDefined();
    });

    test('should have full_name attribute', () => {
      const attributes = User.rawAttributes;
      expect(attributes.full_name).toBeDefined();
    });

    test('should have role attribute', () => {
      const attributes = User.rawAttributes;
      expect(attributes.role).toBeDefined();
    });

    test('should have status attribute', () => {
      const attributes = User.rawAttributes;
      expect(attributes.status).toBeDefined();
    });

    test('should have timestamps', () => {
      const attributes = User.rawAttributes;
      expect(attributes.created_at).toBeDefined();
      expect(attributes.updated_at).toBeDefined();
    });

    test('should have comparePassword method', () => {
      expect(User.prototype.comparePassword).toBeDefined();
      expect(typeof User.prototype.comparePassword).toBe('function');
    });

    test('should have toJSON method', () => {
      expect(User.prototype.toJSON).toBeDefined();
      expect(typeof User.prototype.toJSON).toBe('function');
    });
  });

  describe('Student Model', () => {
    test('should be defined', () => {
      expect(Student).toBeDefined();
    });

    test('should have model name', () => {
      expect(Student.name).toBe('Student');
    });

    test('should have user_id attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.user_id).toBeDefined();
    });

    test('should have student_code attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.student_code).toBeDefined();
    });

    test('should have major_id attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.major_id).toBeDefined();
    });

    test('should have phone attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.phone).toBeDefined();
    });

    test('should have address attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.address).toBeDefined();
    });

    test('should have gender attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.gender).toBeDefined();
    });

    test('should have status attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.status).toBeDefined();
    });

    test('should have photo_url attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.photo_url).toBeDefined();
    });

    test('should have gpa attribute', () => {
      const attributes = Student.rawAttributes;
      expect(attributes.gpa).toBeDefined();
    });
  });

  describe('News Model', () => {
    test('should be defined', () => {
      expect(News).toBeDefined();
    });

    test('should have model name', () => {
      expect(News.name).toBe('News');
    });

    test('should have title attribute', () => {
      const attributes = News.rawAttributes;
      expect(attributes.title).toBeDefined();
    });

    test('should have content attribute', () => {
      const attributes = News.rawAttributes;
      expect(attributes.content).toBeDefined();
    });

    test('should have category attribute', () => {
      const attributes = News.rawAttributes;
      expect(attributes.category).toBeDefined();
    });

    test('should have status attribute', () => {
      const attributes = News.rawAttributes;
      expect(attributes.status).toBeDefined();
    });

    test('should have published_at attribute', () => {
      const attributes = News.rawAttributes;
      expect(attributes.published_at).toBeDefined();
    });
  });

  describe('Model Associations', () => {
    test('User should have associations', () => {
      expect(User.associations).toBeDefined();
    });

    test('Student should have associations', () => {
      expect(Student.associations).toBeDefined();
    });

    test('News should have associations', () => {
      expect(News.associations).toBeDefined();
    });
  });

  describe('Model Table Names', () => {
    test('User should have correct table name', () => {
      expect(User.tableName).toBe('users');
    });

    test('Student should have correct table name', () => {
      expect(Student.tableName).toBe('students');
    });

    test('News should have correct table name', () => {
      expect(News.tableName).toBe('news');
    });
  });
});
