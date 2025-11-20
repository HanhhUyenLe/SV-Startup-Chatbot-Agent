/**
 * Test Email Configuration
 * Quick script to verify Gmail SMTP connection
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

const testEmail = async () => {
  console.log('🧪 Testing Gmail SMTP Configuration...\n');
  
  console.log('📧 Email User:', process.env.EMAIL_USER);
  console.log('🔑 Password Length:', process.env.EMAIL_PASSWORD?.length || 0);
  console.log('');

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    },
    debug: true, // Enable debug output
    logger: true  // Log information
  });

  try {
    // Verify connection
    console.log('🔍 Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully!\n');

    // Send test email
    console.log('📤 Sending test email...');
    const info = await transporter.sendMail({
      from: {
        name: 'NTT Student Support',
        address: process.env.EMAIL_USER
      },
      to: process.env.EMAIL_USER, // Send to yourself
      subject: '🧪 Test Email - NTT Student Support',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #667eea;">✅ Email Configuration Test Successful!</h2>
          <p>This is a test email from NTT Student Support Platform.</p>
          <p><strong>Sent at:</strong> ${new Date().toLocaleString('vi-VN')}</p>
          <p>If you received this email, your Gmail SMTP configuration is working correctly! 🎉</p>
        </div>
      `,
      text: 'Email configuration test successful! Sent at: ' + new Date().toLocaleString('vi-VN')
    });

    console.log('✅ Test email sent successfully!');
    console.log('📬 Message ID:', info.messageId);
    console.log('📮 Response:', info.response);
    console.log('\n🎉 All tests passed! Check your inbox:', process.env.EMAIL_USER);
    
  } catch (error) {
    console.error('❌ Email test failed!');
    console.error('Error:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('\n🔴 Authentication Error - Possible Solutions:');
      console.error('1. Check if EMAIL_PASSWORD is correct App Password (16 chars without spaces)');
      console.error('2. Ensure 2-Step Verification is enabled on Gmail account');
      console.error('3. Generate new App Password at: https://myaccount.google.com/apppasswords');
      console.error('4. Make sure EMAIL_USER matches the Gmail account that generated App Password');
    } else if (error.code === 'ESOCKET') {
      console.error('\n🔴 Network Error - Check internet connection');
    }
    
    console.error('\nFull Error Details:', error);
  }

  process.exit(0);
};

testEmail();
