const {sequelize} = require('./src/config/database');

(async() => {
  await sequelize.authenticate();
  
  // Get users table structure first
  const [structure] = await sequelize.query('DESCRIBE users');
  console.log('Users table columns:');
  console.log(structure.map(c => c.Field).join(', '));
  
  const [result] = await sequelize.query(`
    SELECT u.*, s.id as student_id 
    FROM users u 
    LEFT JOIN students s ON u.id = s.user_id 
    WHERE u.role = 'student' 
    LIMIT 3
  `);
  
  console.log('\nStudent users:');
  console.table(result);
  
  await sequelize.close();
})();
