/**
 * Password Reset OTP Model
 * Stores OTP codes for password reset functionality
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PasswordResetOTP = sequelize.define(
  'PasswordResetOTP',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: {
          msg: 'Must be a valid email address'
        }
      },
      comment: 'Email address for password reset'
    },
    otp_code: {
      type: DataTypes.STRING(6),
      allowNull: false,
      validate: {
        len: {
          args: [6, 6],
          msg: 'OTP code must be exactly 6 characters'
        }
      },
      comment: '6-digit OTP code'
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: 'OTP expiration time (15 minutes from creation)'
    },
    is_used: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Whether OTP has been used'
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true,
      comment: 'IP address of requester (for security)'
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Browser user agent (for security)'
    }
  },
  {
    tableName: 'password_reset_otps',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['email']
      },
      {
        fields: ['otp_code']
      },
      {
        fields: ['expires_at']
      }
    ]
  }
);

module.exports = PasswordResetOTP;
