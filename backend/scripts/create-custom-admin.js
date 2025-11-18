/**
 * Script để tạo tài khoản admin tùy chỉnh
 * Tài khoản: ad@gmail.com
 * Mật khẩu: 123456
 */

require('dotenv').config();
const { User } = require('../src/models');
const logger = require('../src/config/logger');

const createCustomAdmin = async () => {
  try {
    console.log('🔧 Đang tạo tài khoản admin mới...\n');

    const adminEmail = 'ad@gmail.com';
    const adminPassword = '123456';

    // Kiểm tra xem admin đã tồn tại chưa
    const existingAdmin = await User.findOne({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log(`⚠️  Tài khoản ${adminEmail} đã tồn tại!`);
      console.log('📝 Đang cập nhật mật khẩu...\n');
      
      // Cập nhật mật khẩu và đảm bảo tài khoản active
      existingAdmin.password = adminPassword; // Model sẽ tự động hash
      existingAdmin.status = 'active';
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      
      console.log('✅ Đã cập nhật tài khoản admin thành công!');
    } else {
      // Tạo admin mới
      const admin = await User.create({
        email: adminEmail,
        password: adminPassword, // Model sẽ tự động hash qua beforeCreate hook
        full_name: 'Admin',
        role: 'admin',
        status: 'active'
      });

      console.log('✅ Tạo tài khoản admin mới thành công!');
    }

    // Lấy thông tin admin để verify
    const admin = await User.findOne({
      where: { email: adminEmail }
    });

    console.log('\n📋 Thông tin tài khoản:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email:      ${admin.email}`);
    console.log(`Mật khẩu:   123456`);
    console.log(`Họ tên:     ${admin.full_name}`);
    console.log(`Role:       ${admin.role}`);
    console.log(`Status:     ${admin.status}`);
    console.log(`Created:    ${admin.created_at}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Test password
    const isPasswordValid = await admin.comparePassword(adminPassword);
    console.log(`🔐 Kiểm tra mật khẩu: ${isPasswordValid ? '✅ ĐÚNG' : '❌ SAI'}\n`);

    if (!isPasswordValid) {
      console.log('⚠️  CẢNH BÁO: Mật khẩu không khớp! Có thể có vấn đề với bcrypt hashing.');
    } else {
      console.log('🎉 Tài khoản admin đã sẵn sàng sử dụng!');
      console.log('\n📝 Bạn có thể đăng nhập với:');
      console.log('   Email: ad@gmail.com');
      console.log('   Password: 123456');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi tạo admin:', error);
    logger.error('Create admin error:', error);
    process.exit(1);
  }
};

// Chạy script
createCustomAdmin();
