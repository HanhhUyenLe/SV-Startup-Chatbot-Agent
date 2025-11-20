/**
 * Migration script to add 'instructor' role to users table ENUM
 * Run this to update the database schema manually
 */

const { sequelize } = require('./src/config/database');

async function alterUserRoleEnum() {
  try {
    console.log('🔄 Altering users table to add instructor role...');
    
    await sequelize.query(`
      ALTER TABLE users 
      MODIFY COLUMN role ENUM('admin', 'student', 'instructor') 
      NOT NULL DEFAULT 'student'
    `);
    
    console.log('✅ Successfully updated users.role ENUM to include instructor');
    console.log('   New values: admin, student, instructor');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to alter table:', error.message);
    console.error(error);
    process.exit(1);
  }
}

alterUserRoleEnum();
