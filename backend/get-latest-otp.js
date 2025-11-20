/**
 * Get Latest OTP from Database
 * Helper script to retrieve the most recent OTP code
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

const getLatestOTP = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    const [results] = await sequelize.query(`
      SELECT 
        email,
        otp_code,
        expires_at,
        is_used,
        created_at,
        CASE 
          WHEN expires_at > NOW() THEN 'Valid'
          ELSE 'Expired'
        END as status,
        TIMESTAMPDIFF(SECOND, NOW(), expires_at) as seconds_remaining
      FROM password_reset_otps 
      WHERE email = 'admin@ntt.edu.vn'
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    if (results.length === 0) {
      console.log('❌ No OTP found for admin@ntt.edu.vn');
      process.exit(1);
    }

    console.log('📧 Latest OTP Codes for admin@ntt.edu.vn:\n');
    console.log('═══════════════════════════════════════════════════════════════');
    
    results.forEach((otp, index) => {
      console.log(`\n${index + 1}. OTP Code: ${otp.otp_code}`);
      console.log(`   Status: ${otp.status} ${otp.is_used ? '(USED)' : '(UNUSED)'}`);
      console.log(`   Expires: ${otp.expires_at}`);
      console.log(`   Created: ${otp.created_at}`);
      
      if (otp.status === 'Valid' && !otp.is_used) {
        const minutes = Math.floor(otp.seconds_remaining / 60);
        const seconds = otp.seconds_remaining % 60;
        console.log(`   ⏱️  Time Left: ${minutes}m ${seconds}s`);
        
        if (index === 0) {
          console.log('\n   ✅ USE THIS OTP FOR TESTING');
        }
      }
    });
    
    console.log('\n═══════════════════════════════════════════════════════════════\n');
    
    const latestValid = results.find(otp => otp.status === 'Valid' && !otp.is_used);
    if (latestValid) {
      console.log(`🔑 Current Valid OTP: ${latestValid.otp_code}`);
      console.log(`📧 Email: ${latestValid.email}\n`);
      
      // Test command
      console.log('🧪 Test Reset Password Command:');
      console.log('─'.repeat(80));
      console.log(`Invoke-RestMethod -Uri "http://localhost:3000/api/auth/reset-password-otp" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"email":"admin@ntt.edu.vn","otp":"${latestValid.otp_code}","new_password":"Admin@123456"}' | ConvertTo-Json -Depth 10`);
      console.log('─'.repeat(80));
    } else {
      console.log('⚠️  No valid unused OTP found. Request a new one.');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

getLatestOTP();
