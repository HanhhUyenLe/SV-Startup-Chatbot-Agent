/**
 * Enrollment Model
 * Represents student course enrollments
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Enrollment = sequelize.define('Enrollment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'students',
      key: 'id'
    }
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'HK1, HK2, HK3'
  },
  academic_year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Năm học: 2024, 2025...'
  },
  enrollment_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  status: {
    type: DataTypes.ENUM('enrolled', 'dropped', 'completed', 'failed'),
    defaultValue: 'enrolled'
  },
  midterm_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 10
    }
  },
  final_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 10
    }
  },
  total_score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 10
    }
  },
  grade: {
    type: DataTypes.STRING(2),
    allowNull: true,
    comment: 'A+, A, B+, B, C+, C, D+, D, F'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  attempts: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: 'Số lần học môn này (1 = lần đầu, 2+ = học lại)'
  },
  is_retake: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'TRUE nếu đây là lần học lại'
  },
  previous_enrollment_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'enrollments',
      key: 'id'
    },
    comment: 'ID của enrollment trước đó nếu là học lại'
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
  sequelize,
  tableName: 'enrollments',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['student_id', 'course_id', 'semester', 'academic_year']
    },
    {
      fields: ['student_id']
    },
    {
      fields: ['course_id']
    },
    {
      fields: ['semester', 'academic_year']
    },
    {
      fields: ['status']
    },
    {
      fields: ['attempts']
    },
    {
      fields: ['is_retake']
    }
  ]
});

module.exports = Enrollment;
