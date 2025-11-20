/**
 * Password Reset Controller
 * Handles forgot password and reset password functionality with OTP
 */

const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { User, PasswordResetOTP } = require('../models');
const { sendPasswordResetOTP, sendPasswordChangeConfirmation } = require('../services/email.service');
const logger = require('../config/logger');

/**
 * Generate random 6-digit OTP
 * @returns {string} - 6-digit numeric string
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP to email for password reset
 * POST /api/auth/forgot-password
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if user exists
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      // Don't reveal if email exists for security
      return res.status(200).json({
        success: true,
        message: 'Nếu email tồn tại trong hệ thống, mã OTP đã được gửi đến email của bạn',
        data: null
      });
    }

    // Check if user account is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên',
        data: null,
        error: {
          code: 'ACCOUNT_INACTIVE'
        }
      });
    }

    // Generate OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now

    // Invalidate all previous OTPs for this email
    await PasswordResetOTP.update(
      { is_used: true },
      { 
        where: { 
          email,
          is_used: false 
        } 
      }
    );

    // Create new OTP record
    await PasswordResetOTP.create({
      email,
      otp_code: otpCode,
      expires_at: expiresAt,
      is_used: false,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    // Send OTP email
    try {
      await sendPasswordResetOTP(email, otpCode, user.full_name);
      
      logger.info(`Password reset OTP sent to ${email}`, {
        userId: user.id,
        ip: req.ip
      });

      return res.status(200).json({
        success: true,
        message: 'Mã OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư',
        data: {
          email,
          expires_in_minutes: 15
        }
      });
    } catch (emailError) {
      logger.error('Failed to send OTP email:', emailError);
      
      return res.status(500).json({
        success: false,
        message: 'Không thể gửi email OTP. Vui lòng thử lại sau',
        data: null,
        error: {
          code: 'EMAIL_SEND_FAILED',
          details: emailError.message
        }
      });
    }
  } catch (error) {
    logger.error('Forgot password error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Đã xảy ra lỗi khi xử lý yêu cầu',
      data: null,
      error: {
        code: 'SERVER_ERROR',
        details: error.message
      }
    });
  }
};

/**
 * Verify OTP and reset password
 * POST /api/auth/reset-password
 */
const resetPassword = async (req, res) => {
  try {
    const { email, otp_code, new_password } = req.body;

    // Find valid OTP
    const otpRecord = await PasswordResetOTP.findOne({
      where: {
        email,
        otp_code,
        is_used: false,
        expires_at: {
          [Op.gt]: new Date() // Not expired
        }
      },
      order: [['created_at', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Mã OTP không hợp lệ hoặc đã hết hạn',
        data: null,
        error: {
          code: 'INVALID_OTP'
        }
      });
    }

    // Find user
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng',
        data: null,
        error: {
          code: 'USER_NOT_FOUND'
        }
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // Update user password
    await user.update({ password: hashedPassword });

    // Mark OTP as used
    await otpRecord.update({ is_used: true });

    // Send confirmation email (don't wait for it)
    sendPasswordChangeConfirmation(email, user.full_name).catch(err => {
      logger.error('Failed to send confirmation email:', err);
    });

    logger.info(`Password reset successful for ${email}`, {
      userId: user.id,
      ip: req.ip
    });

    return res.status(200).json({
      success: true,
      message: 'Mật khẩu đã được đặt lại thành công. Bạn có thể đăng nhập với mật khẩu mới',
      data: {
        email: user.email
      }
    });
  } catch (error) {
    logger.error('Reset password error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Đã xảy ra lỗi khi đặt lại mật khẩu',
      data: null,
      error: {
        code: 'SERVER_ERROR',
        details: error.message
      }
    });
  }
};

/**
 * Verify OTP without resetting password (for frontend validation)
 * POST /api/auth/verify-otp
 */
const verifyOTP = async (req, res) => {
  try {
    const { email, otp_code } = req.body;

    const otpRecord = await PasswordResetOTP.findOne({
      where: {
        email,
        otp_code,
        is_used: false,
        expires_at: {
          [Op.gt]: new Date()
        }
      },
      order: [['created_at', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Mã OTP không hợp lệ hoặc đã hết hạn',
        data: null,
        error: {
          code: 'INVALID_OTP'
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Mã OTP hợp lệ',
      data: {
        email,
        expires_at: otpRecord.expires_at
      }
    });
  } catch (error) {
    logger.error('Verify OTP error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Đã xảy ra lỗi khi xác thực OTP',
      data: null,
      error: {
        code: 'SERVER_ERROR'
      }
    });
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
  verifyOTP
};
