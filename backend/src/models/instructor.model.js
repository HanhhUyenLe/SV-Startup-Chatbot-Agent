const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Instructor Model
 * Represents teaching staff at NTT University
 */
const Instructor = sequelize.define('Instructor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Link to user account'
  },
  instructor_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    comment: 'Unique instructor code (e.g., GV001, GV002)'
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Department/Faculty (e.g., Công nghệ thông tin)'
  },
  specialization: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Array of specializations (e.g., ["Machine Learning", "Data Science"])'
  },
  degree: {
    type: DataTypes.ENUM('bachelor', 'master', 'phd', 'professor', 'associate_professor'),
    allowNull: false,
    defaultValue: 'bachelor',
    comment: 'Academic degree'
  },
  employment_type: {
    type: DataTypes.ENUM('full-time', 'part-time', 'visiting', 'contract'),
    allowNull: false,
    defaultValue: 'full-time',
    comment: 'Employment type'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'on-leave', 'retired'),
    allowNull: false,
    defaultValue: 'active',
    comment: 'Instructor status'
  },
  office_location: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Office location (e.g., Building A, Room 301)'
  },
  office_hours: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Office hours schedule (JSON format)'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Contact phone number'
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Brief biography'
  },
  research_interests: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Research interests and areas'
  },
  publications: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'List of publications (optional)'
  },
  teaching_experience_years: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: 'Years of teaching experience'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'instructors',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['instructor_code']
    },
    {
      fields: ['department']
    },
    {
      fields: ['status']
    },
    {
      fields: ['employment_type']
    }
  ]
});

// Define associations
Instructor.associate = (models) => {
  // Instructor belongs to User
  Instructor.belongsTo(models.User, {
    foreignKey: 'user_id',
    as: 'user'
  });
};

module.exports = Instructor;
