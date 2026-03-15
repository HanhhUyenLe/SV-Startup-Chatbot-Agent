/**
 * Email Service
 * Handles sending emails via nodemailer (Gmail SMTP)
 */

const nodemailer = require('nodemailer');
const logger = require('../config/logger');

// Create transporter with Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com', // Set in .env
      pass: process.env.EMAIL_PASSWORD || 'your-app-password' // Gmail App Password
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

/**
 * Send OTP email for password reset
 * @param {string} email - Recipient email address
 * @param {string} otpCode - 6-digit OTP code
 * @param {string} fullName - User's full name (optional)
 * @returns {Promise<boolean>} - True if sent successfully
 */
const sendPasswordResetOTP = async (email, otpCode, fullName = 'Bạn') => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: {
        name: 'NTT Student Support',
        address: process.env.EMAIL_USER || 'noreply@ntt.edu.vn'
      },
      to: email,
      subject: 'Mã OTP Đặt Lại Mật Khẩu - NTT Student Support',
      html: `
        <!DOCTYPE html>
        <html lang="vi">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Đặt lại mật khẩu</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f4f4; padding: 20px;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <!-- Header -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
                      <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🔐 Đặt Lại Mật Khẩu</h1>
                    </td>
                  </tr>
                  
                  <!-- Content -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                        Xin chào <strong>${fullName}</strong>,
                      </p>
                      
                      <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 0 0 30px;">
                        Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. 
                        Vui lòng sử dụng mã OTP dưới đây để hoàn tất quá trình:
                      </p>
                      
                      <!-- OTP Box -->
                      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; padding: 30px; text-align: center; margin: 30px 0;">
                        <p style="color: #ffffff; font-size: 14px; margin: 0 0 10px; letter-spacing: 1px;">MÃ OTP CỦA BẠN</p>
                        <h2 style="color: #ffffff; font-size: 42px; font-weight: bold; margin: 0; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                          ${otpCode}
                        </h2>
                      </div>
                      
                      <!-- Warning Box -->
                      <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px;">
                        <p style="color: #856404; font-size: 13px; margin: 0; line-height: 1.5;">
                          ⚠️ <strong>Lưu ý quan trọng:</strong>
                        </p>
                        <ul style="color: #856404; font-size: 13px; margin: 10px 0 0 0; padding-left: 20px;">
                          <li>Mã OTP có hiệu lực trong <strong>15 phút</strong></li>
                          <li>Không chia sẻ mã này với bất kỳ ai</li>
                          <li>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này</li>
                        </ul>
                      </div>
                      
                      <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 20px 0 0;">
                        Nếu bạn gặp bất kỳ vấn đề gì, vui lòng liên hệ bộ phận hỗ trợ của chúng tôi.
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                      <p style="color: #6c757d; font-size: 12px; margin: 0 0 10px;">
                        © ${new Date().getFullYear()} Đại học Nguyễn Tất Thành
                      </p>
                      <p style="color: #6c757d; font-size: 12px; margin: 0;">
                        Email này được gửi tự động, vui lòng không trả lời.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
      text: `
Xin chào ${fullName},

Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.

Mã OTP của bạn là: ${otpCode}

Lưu ý:
- Mã OTP có hiệu lực trong 15 phút
- Không chia sẻ mã này với bất kỳ ai
- Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này

Trân trọng,
Đại học Nguyễn Tất Thành
      `.trim()
    };

    const info = await transporter.sendMail(mailOptions);
    
    logger.info(`OTP email sent to ${email}`, {
      messageId: info.messageId,
      response: info.response
    });

    return true;
  } catch (error) {
    logger.error('Failed to send OTP email:', {
      email,
      error: error.message,
      stack: error.stack
    });
    throw new Error('Failed to send OTP email');
  }
};

/**
 * Send password change confirmation email
 * @param {string} email - Recipient email address
 * @param {string} fullName - User's full name
 * @returns {Promise<boolean>}
 */
const sendPasswordChangeConfirmation = async (email, fullName = 'Bạn') => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: {
        name: 'NTT Student Support',
        address: process.env.EMAIL_USER || 'noreply@ntt.edu.vn'
      },
      to: email,
      subject: 'Mật Khẩu Đã Được Thay Đổi - NTT Student Support',
      html: `
        <!DOCTYPE html>
        <html lang="vi">
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
            <div style="background: white; padding: 30px; border-radius: 8px;">
              <h2 style="color: #28a745;">✅ Mật Khẩu Đã Được Thay Đổi Thành Công</h2>
              
              <p>Xin chào <strong>${fullName}</strong>,</p>
              
              <p>Mật khẩu của bạn đã được thay đổi thành công vào lúc ${new Date().toLocaleString('vi-VN')}.</p>
              
              <div style="background-color: #d1ecf1; border-left: 4px solid #0c5460; padding: 15px; margin: 20px 0;">
                <p style="color: #0c5460; margin: 0;">
                  🔒 Nếu bạn không thực hiện thay đổi này, vui lòng liên hệ ngay với bộ phận hỗ trợ.
                </p>
              </div>
              
              <p>Trân trọng,<br>Đại học Nguyễn Tất Thành</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Password change confirmation sent to ${email}`);
    return true;
  } catch (error) {
    logger.error('Failed to send confirmation email:', error);
    return false; // Don't throw error, just log
  }
};

module.exports = {
  sendPasswordResetOTP,
  sendPasswordChangeConfirmation
};
