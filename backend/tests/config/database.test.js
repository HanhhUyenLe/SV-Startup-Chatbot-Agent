/**
 * Tests for Database Configuration
 * Tests Sequelize connection and configuration
 */

const { sequelize } = require('../../src/config/database');
const { Sequelize } = require('sequelize');

describe('Database Configuration', () => {
  describe('Sequelize Instance', () => {
    test('should export sequelize instance', () => {
      expect(sequelize).toBeDefined();
    });

    test('should be instance of Sequelize', () => {
      expect(sequelize).toBeInstanceOf(Sequelize);
    });

    test('should have config object', () => {
      expect(sequelize.config).toBeDefined();
    });

    test('should have options object', () => {
      expect(sequelize.options).toBeDefined();
    });

    test('should have dialect configured', () => {
      expect(sequelize.options.dialect).toBeDefined();
      expect(sequelize.options.dialect).toBe('mysql');
    });

    test('should have database name', () => {
      expect(sequelize.config.database).toBeDefined();
    });

    test('should have host configured', () => {
      expect(sequelize.config.host).toBeDefined();
    });

    test('should have logging configured', () => {
      expect(sequelize.options.logging).toBeDefined();
    });

    test('should have pool configuration', () => {
      expect(sequelize.options.pool).toBeDefined();
      expect(sequelize.options.pool.max).toBeDefined();
      expect(sequelize.options.pool.min).toBeDefined();
    });
  });

  describe('Database Methods', () => {
    test('should have authenticate method', () => {
      expect(sequelize.authenticate).toBeDefined();
      expect(typeof sequelize.authenticate).toBe('function');
    });

    test('should have sync method', () => {
      expect(sequelize.sync).toBeDefined();
      expect(typeof sequelize.sync).toBe('function');
    });

    test('should have close method', () => {
      expect(sequelize.close).toBeDefined();
      expect(typeof sequelize.close).toBe('function');
    });

    test('should have query method', () => {
      expect(sequelize.query).toBeDefined();
      expect(typeof sequelize.query).toBe('function');
    });

    test('should have transaction method', () => {
      expect(sequelize.transaction).toBeDefined();
      expect(typeof sequelize.transaction).toBe('function');
    });
  });

  describe('Sequelize Types', () => {
    test('should export DataTypes', () => {
      const { DataTypes } = require('sequelize');
      expect(DataTypes).toBeDefined();
      expect(DataTypes.STRING).toBeDefined();
      expect(DataTypes.INTEGER).toBeDefined();
      expect(DataTypes.DATE).toBeDefined();
    });

    test('should export Model', () => {
      const { Model } = require('sequelize');
      expect(Model).toBeDefined();
    });

    test('should export Op (operators)', () => {
      const { Op } = require('sequelize');
      expect(Op).toBeDefined();
      expect(Op.eq).toBeDefined();
      expect(Op.like).toBeDefined();
    });
  });
});
