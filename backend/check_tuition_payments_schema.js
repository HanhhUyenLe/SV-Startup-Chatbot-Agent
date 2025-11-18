const { sequelize } = require('./src/config/database');

(async () => {
  try {
    const [results] = await sequelize.query('DESC tuition_payments');
    console.log('tuition_payments table schema:');
    console.log(JSON.stringify(results.map(r => r.Field), null, 2));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
