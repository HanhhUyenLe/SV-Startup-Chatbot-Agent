/**
 * Exam Model
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Exam = sequelize.define('Exam', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  exam_type: {
    type: DataTypes.ENUM('midterm', 'final', 'practical', 'quiz', 'makeup'),
    allowNull: false,
    defaultValue: 'final'
  },
  exam_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  exam_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Duration in minutes'
  },
  room: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  building: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  max_students: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'completed', 'cancelled', 'postponed'),
    defaultValue: 'scheduled'
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'e.g., HK1, HK2, HK3'
  },
  academic_year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'e.g., 2024'
  }
}, {
  tableName: 'exams',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['course_id'] },
    { fields: ['exam_date'] },
    { fields: ['semester', 'academic_year'] },
    { fields: ['status'] },
    { 
      unique: true,
      fields: ['course_id', 'exam_type', 'semester', 'academic_year']
    }
  ]
});

module.exports = Exam;
