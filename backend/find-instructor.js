const { sequelize } = require('./src/config/database');

(async () => {
  await sequelize.authenticate();
  
  const [users] = await sequelize.query(`
    SELECT u.id, u.email, u.role 
    FROM users u 
    WHERE u.role = 'instructor' 
    LIMIT 1
  `);
  
  console.log('Instructor user:', JSON.stringify(users, null, 2));
  
  await sequelize.close();
})();
