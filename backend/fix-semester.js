const { sequelize } = require('./src/config/database');

(async () => {
  await sequelize.authenticate();
  await sequelize.query("UPDATE student_grades SET semester='HK1' WHERE semester='' OR semester IS NULL");
  console.log('✅ Fixed all empty semesters');
  await sequelize.close();
})();
