/**
 * Major Model
 * 
 * Represents academic majors/programs
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Major = sequelize.define('Major', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  faculty_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'faculties',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'name' // Real DB column is 'name'
  },
  major_name: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.getDataValue('name'); // Virtual field for backward compatibility
    }
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    field: 'code' // Map to database column 'code'
  },
  major_code: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.getDataValue('code');
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 4,
    comment: 'Duration in years'
  },
  degree_type: {
    type: DataTypes.ENUM('bachelor', 'master', 'doctor'),
    defaultValue: 'bachelor'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'majors',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Note: Associations are defined in models/index.js to avoid circular dependencies

module.exports = Major;
