const {sequelize} = require('./src/config/database');
const bcrypt = require('bcrypt');

(async () => {
  try {
    await sequelize.authenticate();
    
    console.log('\n=== INSTRUCTOR LOGIN CREDENTIALS ===\n');
    
    const [instructors] = await sequelize.query(`
      SELECT 
        u.id as user_id,
        u.email,
        u.full_name,
        u.password as password_hash,
        u.role,
        u.status,
        i.id as instructor_id
      FROM users u
      JOIN instructors i ON u.id = i.user_id
      ORDER BY u.id;
    `);
    
    console.log(`Found ${instructors.length} instructors:\n`);
    
    for (const inst of instructors) {
      console.log(`Instructor ID: ${inst.instructor_id}`);
      console.log(`  User ID: ${inst.user_id}`);
      console.log(`  Full Name: ${inst.full_name}`);
      console.log(`  Email: ${inst.email}`);
      console.log(`  Role: ${inst.role}`);
      console.log(`  Status: ${inst.status}`);
      console.log(`  Password Hash: ${inst.password_hash.substring(0, 30)}...`);
      
      // Test common passwords
      const testPasswords = ['123456', 'password', 'admin', 'instructor', inst.email.split('@')[0]];
      console.log(`  Testing passwords:`);
      for (const pwd of testPasswords) {
        const match = await bcrypt.compare(pwd, inst.password_hash);
        if (match) {
          console.log(`    ✅ Password matched: "${pwd}"`);
        }
      }
      console.log('');
    }
    
    // Show one sample for creating new password
    console.log('\n=== TO CREATE NEW PASSWORD ===');
    console.log('Example: const hash = await bcrypt.hash("newpassword", 10);');
    const sampleHash = await bcrypt.hash('123456', 10);
    console.log(`Sample hash for "123456": ${sampleHash}`);
    
    process.exit(0);
  } catch(err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
