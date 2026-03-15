const {sequelize} = require('./src/config/database');
const bcrypt = require('bcrypt');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('\n=== RESET INSTRUCTOR PASSWORDS ===\n');
    
    // New password to set
    const newPassword = '123456';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    console.log(`Setting all instructor passwords to: "${newPassword}"`);
    console.log(`Hashed value: ${hashedPassword}\n`);
    
    // Get all instructor user_ids
    const [instructors] = await sequelize.query(`
      SELECT u.id, u.email, u.full_name
      FROM users u
      JOIN instructors i ON u.id = i.user_id
    `);
    
    if (instructors.length === 0) {
      console.log('No instructors found!');
      process.exit(0);
    }
    
    console.log(`Found ${instructors.length} instructors:\n`);
    instructors.forEach(inst => {
      console.log(`  - ${inst.full_name} (${inst.email}) - User ID: ${inst.id}`);
    });
    
    // Update passwords
    const [result] = await sequelize.query(`
      UPDATE users u
      JOIN instructors i ON u.id = i.user_id
      SET u.password = ?
    `, {
      replacements: [hashedPassword]
    });
    
    console.log(`\n✅ Updated ${result.affectedRows} passwords`);
    console.log(`\nYou can now log in with:`);
    instructors.forEach(inst => {
      console.log(`  Email: ${inst.email}`);
      console.log(`  Password: ${newPassword}\n`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
})();
