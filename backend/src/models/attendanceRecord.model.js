const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * AttendanceRecord Model
 * Tracks student attendance for courses with semester/year tracking
 * Different from Attendance model (which uses schedule_id and date)
 * This model uses course_id and attendance_date with semester/year
 */
const AttendanceRecord = sequelize.define(
  'AttendanceRecord',
  {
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
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
      comment: 'Reference to student'
    },
    course_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'courses',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
      comment: 'Reference to course'
    },
    schedule_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'course_schedules',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'Optional reference to specific schedule slot'
    },
    attendance_date: {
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
    semester: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Semester (1 or 2)'
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Academic year (e.g., 2024)'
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
    tableName: 'attendance_records',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['student_id'],
        name: 'attendance_records_student_id_idx'
      },
      {
        fields: ['course_id'],
        name: 'attendance_records_course_id_idx'
      },
      {
        fields: ['attendance_date'],
        name: 'attendance_records_date_idx'
      },
      {
        fields: ['semester', 'year'],
        name: 'attendance_records_semester_year_idx'
      },
      {
        fields: ['student_id', 'semester', 'year'],
        name: 'attendance_records_student_semester_idx'
      },
      {
        fields: ['status'],
        name: 'attendance_records_status_idx'
      }
    ]
  }
);

module.exports = AttendanceRecord;
