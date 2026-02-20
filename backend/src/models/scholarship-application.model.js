/**
 * Scholarship Application Model
 * Bảng: scholarship_applications
 * 
 * Lưu đơn xin học bổng của sinh viên
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ScholarshipApplication = sequelize.define('ScholarshipApplication', {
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
  scholarship_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'scholarships',
      key: 'id'
    }
  },
  application_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  status: {
    type: DataTypes.ENUM('pending', 'reviewing', 'approved', 'rejected', 'withdrawn', 'needs_more_info'),
    defaultValue: 'pending',
    comment: 'Trạng thái đơn'
  },
  motivation_letter: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Thư bày tỏ nguyện vọng'
  },
  family_income: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    comment: 'Thu nhập gia đình (cho học bổng chính sách)'
  },
  achievements: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Thành tích nổi bật (JSON)'
  },
  documents: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Danh sách file đính kèm (JSON array)'
  },
  reviewer_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ID người duyệt'
  },
  review_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  review_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Ghi chú của người duyệt'
  },
  awarded_amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    comment: 'Số tiền thực nhận (có thể khác số tiền đăng ký)'
  }
}, {
  tableName: 'scholarship_applications',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['student_id'] },
    { fields: ['scholarship_id'] },
    { fields: ['status'] },
    { fields: ['application_date'] },
    {
      unique: true,
      fields: ['student_id', 'scholarship_id'],
      name: 'unique_student_scholarship'
    }
  ]
});

module.exports = ScholarshipApplication;
