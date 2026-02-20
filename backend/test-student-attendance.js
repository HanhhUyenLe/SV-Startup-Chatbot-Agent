const { sequelize, Student, User } = require('./src/models');
const AttendanceService = require('./src/services/AttendanceService');

async function testStudentAttendance() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Get student1
    const user = await User.findOne({
      where: { email: 'student1@ntt.edu.vn' },
      include: [{ model: Student, as: 'student' }]
    });

    if (!user || !user.student) {
      console.log('❌ Student not found');
      process.exit(1);
    }

    console.log(`📝 Testing for: ${user.full_name} (student_id=${user.student.id})\n`);

    // Test getAttendanceSummary
    console.log('🔍 Calling AttendanceService.getAttendanceSummary...');
    const summary = await AttendanceService.getAttendanceSummary(user.student.id);

    console.log('\n📊 SUMMARY RESULT:');
    console.log(JSON.stringify(summary, null, 2));

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testStudentAttendance();
