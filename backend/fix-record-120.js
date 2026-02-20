const { sequelize } = require('./src/config/database');

(async () => {
  await sequelize.authenticate();
  await sequelize.query('UPDATE student_grades SET semester="HK1" WHERE id=120');
  console.log('✅ Fixed record 120');
  
  const [check] = await sequelize.query('SELECT id, course_code, semester FROM student_grades WHERE id=120');
  console.log('Verified:', check[0]);
  
  await sequelize.close();
})();
