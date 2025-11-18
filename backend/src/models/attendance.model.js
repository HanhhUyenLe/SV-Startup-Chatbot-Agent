const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Attendance Model
 * Tracks student attendance for scheduled classes
 */
const Attendance = sequelize.define(
  'Attendance',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    schedule_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'schedules',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
      comment: 'Reference to schedule (class session)'
    },
    student_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'students',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
      comment: 'Reference to student'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: 'Date of attendance (YYYY-MM-DD)'
    },
    status: {
      type: DataTypes.ENUM('present', 'absent', 'late', 'excused'),
      allowNull: false,
      defaultValue: 'present',
      comment: 'Attendance status'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Additional notes (reason for absence, etc.)'
    },
    recorded_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
      comment: 'Admin/instructor who recorded the attendance'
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
  },
  {
    tableName: 'attendance',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['schedule_id'],
        name: 'attendance_schedule_id_idx'
      },
      {
        fields: ['student_id'],
        name: 'attendance_student_id_idx'
      },
      {
        fields: ['date'],
        name: 'attendance_date_idx'
      },
      {
        fields: ['status'],
        name: 'attendance_status_idx'
      },
      {
        fields: ['recorded_by'],
        name: 'attendance_recorded_by_idx'
      },
      {
        // Composite index for unique constraint and performance
        fields: ['schedule_id', 'student_id', 'date'],
        unique: true,
        name: 'attendance_schedule_student_date_unique_idx'
      },
      {
        // Composite index for querying by student and date range
        fields: ['student_id', 'date'],
        name: 'attendance_student_date_idx'
      }
    ]
  }
);

// Note: Associations are defined in models/index.js to avoid circular dependencies

module.exports = Attendance;
