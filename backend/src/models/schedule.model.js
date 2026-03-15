const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Schedule Model
 * Represents class schedules for courses
 */
const Schedule = sequelize.define('Schedule', {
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
    },
    comment: 'Reference to course'
  },
  instructor_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'instructors',
      key: 'id'
    },
    comment: 'Reference to instructor teaching this schedule'
  },
  room: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'Room number or location (e.g., "A301", "Lab B2")'
  },
  day_of_week: {
    type: DataTypes.ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
    allowNull: false,
    comment: 'Day of the week'
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: 'Class start time (HH:MM:SS format)'
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: 'Class end time (HH:MM:SS format)'
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: true,  // Changed to true - semester is optional
    comment: 'Semester identifier (e.g., "2024-1", "Fall 2024")'
  },
  academic_year: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Academic year (e.g., 2024, 2025)'
  },
  max_students: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 40,
    comment: 'Maximum number of students allowed'
  },
  enrolled_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Current number of enrolled students'
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'scheduled',
    comment: 'Schedule status'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Additional notes or instructions'
  }
}, {
  tableName: 'schedules',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      name: 'idx_course_id',
      fields: ['course_id']
    },
    {
      name: 'idx_instructor_id',
      fields: ['instructor_id']
    },
    {
      name: 'idx_semester',
      fields: ['semester']
    },
    {
      name: 'idx_day_of_week',
      fields: ['day_of_week']
    },
    {
      name: 'idx_status',
      fields: ['status']
    },
    {
      name: 'idx_room',
      fields: ['room']
    },
    {
      // Composite index for conflict detection
      name: 'idx_schedule_conflict',
      fields: ['room', 'day_of_week', 'semester']
    }
  ]
});

// Note: Associations are defined in models/index.js to avoid circular dependencies

module.exports = Schedule;
