/**
 * Tuition Payment Model
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TuitionPayment = sequelize.define('TuitionPayment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  tuition_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'tuition',
      key: 'id'
    }
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    comment: 'Số tiền thanh toán'
  },
  payment_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Ngày thanh toán'
  },
  payment_method: {
    type: DataTypes.ENUM('cash', 'bank_transfer', 'credit_card', 'momo', 'vnpay'),
    defaultValue: 'bank_transfer'
  },
  transaction_code: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Mã giao dịch'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  sequelize,
  tableName: 'tuition_payments',
  timestamps: false,
  underscored: true,
  indexes: [
    {
      fields: ['tuition_id']
    },
    {
      fields: ['payment_date']
    }
  ]
});

module.exports = TuitionPayment;
