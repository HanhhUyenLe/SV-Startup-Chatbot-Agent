/**
 * Check all user passwords - detect plaintext vs bcrypt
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

const checkPasswords = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    const [users] = await sequelize.query(`
      SELECT id, email, full_name, password, role 
      FROM users 
      ORDER BY id
      LIMIT 20
    `);

    console.log('📋 Password Analysis:\n');
    console.log('═'.repeat(100));
    
    let bcryptCount = 0;
    let plaintextCount = 0;

    users.forEach(user => {
      const isBcrypt = /^\$2[aby]\$/.test(user.password);
      const type = isBcrypt ? '🔒 BCRYPT' : '⚠️  PLAINTEXT';
      
      if (isBcrypt) bcryptCount++;
      else plaintextCount++;
      
      console.log(`${type.padEnd(15)} | ID: ${user.id.toString().padEnd(3)} | ${user.email.padEnd(30)} | ${user.role.padEnd(10)} | Hash: ${user.password.substring(0, 20)}...`);
    });

    console.log('═'.repeat(100));
    console.log(`\n📊 Summary:`);
    console.log(`   🔒 Bcrypt hashed: ${bcryptCount}`);
    console.log(`   ⚠️  Plaintext: ${plaintextCount}`);
    console.log(`\n💡 Plaintext passwords will auto-upgrade to bcrypt on next login`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

checkPasswords();
