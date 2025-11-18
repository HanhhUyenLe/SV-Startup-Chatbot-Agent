/**
 * Tuition Model
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Tuition = sequelize.define('Tuition', {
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
  semester: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'HK1, HK2, HK3'
  },
  academic_year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Năm học: 2024, 2025'
  },
  total_amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    comment: 'Tổng học phí (VNĐ)'
  },
  paid_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Số tiền đã thanh toán'
  },
  remaining_amount: {
    type: DataTypes.VIRTUAL,
    get() {
      const total = parseFloat(this.getDataValue('total_amount')) || 0;
      const paid = parseFloat(this.getDataValue('paid_amount')) || 0;
      return total - paid;
    }
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Hạn thanh toán'
  },
  status: {
    type: DataTypes.ENUM('unpaid', 'partial', 'paid', 'overdue'),
    defaultValue: 'unpaid'
  },
  discount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Giảm giá/học bổng'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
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
  tableName: 'tuition',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['student_id', 'semester', 'academic_year']
    },
    {
      fields: ['student_id']
    },
    {
      fields: ['status']
    },
    {
      fields: ['due_date']
    }
  ]
});

module.exports = Tuition;
