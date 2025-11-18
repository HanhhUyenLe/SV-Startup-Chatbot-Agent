const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * CourseSchedule Model
 * Represents student-specific course schedules (their personal timetable)
 * This is different from the admin Schedule model which is for course scheduling
 */
const CourseSchedule = sequelize.define('CourseSchedule', {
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
    comment: 'Reference to student who has this class in their schedule'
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
  day_of_week: {
    type: DataTypes.ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
    allowNull: false,
    comment: 'Day of the week this class occurs'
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
  room: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Room number or location (e.g., "A301", "Lab B2")'
  },
  building: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Building name (e.g., "Nhà A", "Main Building")'
  },
  semester: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Semester number (1, 2, 3...)'
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Academic year (e.g., 2024)'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'completed', 'dropped'),
    allowNull: false,
    defaultValue: 'active',
    comment: 'Schedule status'
  }
}, {
  tableName: 'course_schedules',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  underscored: true,
  indexes: [
    {
      name: 'idx_student_semester',
      fields: ['student_id', 'semester', 'year']
    },
    {
      name: 'idx_course',
      fields: ['course_id']
    },
    {
      name: 'idx_day_time',
      fields: ['day_of_week', 'start_time']
    }
  ]
});

module.exports = CourseSchedule;
