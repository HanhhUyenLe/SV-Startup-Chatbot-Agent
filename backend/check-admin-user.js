/**
 * Check and create admin user for testing
 */

const { User } = require('./src/models');
const bcrypt = require('bcrypt');

async function checkAdminUser() {
  try {
    console.log('🔍 Checking for admin user...');

    // Check if admin exists
    let admin = await User.findOne({
      where: { email: 'admin@ntt.edu.vn' }
    });

    if (admin) {
      console.log('✅ Admin user already exists:');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   ID: ${admin.id}`);
      
      // Update password to ensure it matches
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await admin.update({ password: hashedPassword });
      console.log('🔄 Password updated to: Admin@123');
    } else {
      console.log('⚠️  Admin user not found. Creating new admin...');
      
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      admin = await User.create({
        email: 'admin@ntt.edu.vn',
        password: hashedPassword,
        full_name: 'System Administrator',
        role: 'admin',
        is_active: true
      });
      
      console.log('✅ Admin user created:');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Password: Admin@123`);
      console.log(`   Role: ${admin.role}`);
    }

    console.log('\n✨ Admin user is ready for testing!');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  checkAdminUser()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

module.exports = checkAdminUser;
