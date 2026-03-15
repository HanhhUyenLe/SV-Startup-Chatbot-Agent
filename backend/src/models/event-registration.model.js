/**
 * Event Registration Model
 * Bảng: event_registrations
 * 
 * Lưu thông tin đăng ký tham gia sự kiện
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const EventRegistration = sequelize.define('EventRegistration', {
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
  event_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'events',
      key: 'id'
    }
  },
  registration_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  status: {
    type: DataTypes.ENUM('registered', 'attended', 'absent', 'cancelled'),
    defaultValue: 'registered',
    comment: 'Trạng thái tham gia'
  },
  check_in_time: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Thời gian check-in'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'event_registrations',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['student_id'] },
    { fields: ['event_id'] },
    { fields: ['status'] },
    {
      unique: true,
      fields: ['student_id', 'event_id'],
      name: 'unique_student_event'
    }
  ]
});

module.exports = EventRegistration;
