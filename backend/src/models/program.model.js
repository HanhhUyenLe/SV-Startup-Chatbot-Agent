const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Program = sequelize.define('Program', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  faculty_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'faculties',
      key: 'id'
    }
  },
  level: {
    type: DataTypes.ENUM('bachelor', 'master', 'phd'),
    defaultValue: 'bachelor'
  },
  duration_years: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 4
  },
  total_credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 120
  },
  tuition_per_credit: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  admission_quota: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active'
  }
}, {
  tableName: 'programs',
  timestamps: true,
  underscored: true
});

module.exports = Program;
