/**
 * Scholarship Model
 * Bảng: scholarships
 * 
 * Quản lý học bổng cho sinh viên
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Scholarship = sequelize.define('Scholarship', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Tên học bổng'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Mô tả học bổng'
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    comment: 'Số tiền học bổng (VNĐ)'
  },
  type: {
    type: DataTypes.ENUM(
      'merit',          // Học bổng khuyến khích học tập
      'need_based',     // Học bổng chính sách (hoàn cảnh)
      'full',           // Học bổng toàn phần
      'partial',        // Học bổng một phần
      'research',       // Học bổng nghiên cứu
      'sports',         // Học bổng thể thao
      'talent'          // Học bổng tài năng
    ),
    allowNull: false,
    defaultValue: 'merit'
  },
  provider: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Nhà tài trợ'
  },
  eligibility: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Điều kiện nhận học bổng (JSON string hoặc text)'
  },
  min_gpa: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    comment: 'GPA tối thiểu (ví dụ: 3.00)'
  },
  max_recipients: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Số lượng tối đa'
  },
  current_recipients: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Số người đã nhận'
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Học kỳ áp dụng (HK1, HK2...)'
  },
  academic_year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Năm học (2024)'
  },
  start_date: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: 'Ngày mở đơn'
  },
  end_date: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: 'Deadline nộp đơn'
  },
  announcement_date: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Ngày công bố kết quả'
  },
  status: {
    type: DataTypes.ENUM('upcoming', 'open', 'closed', 'announced'),
    defaultValue: 'upcoming',
    comment: 'Trạng thái học bổng'
  },
  required_documents: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Hồ sơ yêu cầu (JSON array)'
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
  tableName: 'scholarships',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['type'] },
    { fields: ['status'] },
    { fields: ['academic_year'] },
    { fields: ['end_date'] },
    { fields: ['min_gpa'] }
  ]
});

module.exports = Scholarship;
