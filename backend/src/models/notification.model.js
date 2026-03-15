/**
 * Notification Model
 * Bảng: notifications
 * 
 * Lưu trữ thông báo cho sinh viên
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'ID sinh viên nhận thông báo'
  },
  type: {
    type: DataTypes.ENUM(
      'grade_update',      // Cập nhật điểm
      'schedule_change',   // Thay đổi lịch học
      'tuition_reminder',  // Nhắc học phí
      'exam_reminder',     // Nhắc lịch thi
      'announcement',      // Thông báo chung
      'news',              // Tin tức mới
      'system'             // Hệ thống
    ),
    allowNull: false,
    defaultValue: 'announcement'
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Tiêu đề thông báo'
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Nội dung thông báo'
  },
  link_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: 'Đường dẫn liên kết (nếu có)'
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Đã đọc chưa'
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Thời gian đọc'
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    allowNull: false,
    defaultValue: 'medium',
    comment: 'Mức độ ưu tiên'
  }
}, {
  tableName: 'notifications',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      name: 'idx_user_id',
      fields: ['user_id']
    },
    {
      name: 'idx_is_read',
      fields: ['is_read']
    },
    {
      name: 'idx_type',
      fields: ['type']
    }
  ]
});

module.exports = Notification;
