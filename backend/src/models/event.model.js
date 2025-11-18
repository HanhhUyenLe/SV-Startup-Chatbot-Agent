/**
 * Event Model
 * Bảng: events
 * 
 * Quản lý sự kiện sinh viên (hội thảo, workshop, talkshow...)
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Tên sự kiện'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Mô tả chi tiết'
  },
  category: {
    type: DataTypes.ENUM(
      'workshop',       // Workshop kỹ năng
      'seminar',        // Hội thảo
      'competition',    // Cuộc thi
      'career_fair',    // Ngày hội việc làm
      'cultural',       // Văn hóa - Văn nghệ
      'sports',         // Thể thao
      'volunteer',      // Tình nguyện
      'orientation'     // Định hướng nghề nghiệp
    ),
    allowNull: false,
    defaultValue: 'seminar'
  },
  organizer: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Đơn vị tổ chức'
  },
  speaker: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Diễn giả/Khách mời'
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Địa điểm tổ chức'
  },
  event_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Ngày tổ chức'
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: false,
    comment: 'Giờ bắt đầu'
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: true,
    comment: 'Giờ kết thúc'
  },
  max_participants: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Số lượng tối đa'
  },
  current_participants: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Số người đã đăng ký'
  },
  registration_deadline: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Hạn đăng ký'
  },
  status: {
    type: DataTypes.ENUM('upcoming', 'ongoing', 'completed', 'cancelled'),
    defaultValue: 'upcoming',
    comment: 'Trạng thái sự kiện'
  },
  is_registration_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Yêu cầu đăng ký'
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: 'Ảnh poster sự kiện'
  },
  benefits: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Quyền lợi/Lợi ích (JSON array)'
  },
  requirements: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Yêu cầu tham gia'
  },
  contact_email: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  contact_phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  }
}, {
  tableName: 'events',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['category'] },
    { fields: ['status'] },
    { fields: ['event_date'] },
    { fields: ['registration_deadline'] }
  ]
});

module.exports = Event;
