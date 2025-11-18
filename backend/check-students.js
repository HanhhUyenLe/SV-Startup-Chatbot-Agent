// backend/check-students.js
require('dotenv').config();
const { sequelize } = require('./src/config/database');
const Student = require('./src/models/student.model');
const User = require('./src/models/user.model');

async function checkStudents() {
  try {
    await sequelize.authenticate();
    
    const students = await Student.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'full_name', 'role']
      }],
      limit: 10
    });
    
    console.log('\n📋 STUDENTS IN DATABASE:');
    console.log('═══════════════════════════════════════');
    
    if (students.length === 0) {
      console.log('❌ No students found');
    } else {
      students.forEach(s => {
        console.log(`\n✓ Student ID: ${s.id}`);
        console.log(`  Student Code: ${s.student_code}`);
        console.log(`  User Email: ${s.user?.email || 'N/A'}`);
        console.log(`  Full Name: ${s.user?.full_name || 'N/A'}`);
        console.log(`  User ID: ${s.user_id}`);
      });
    }
    
    console.log('\n═══════════════════════════════════════');
    console.log(`Total: ${students.length} students\n`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

checkStudents();
