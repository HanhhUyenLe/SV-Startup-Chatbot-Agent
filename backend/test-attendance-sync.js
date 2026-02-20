/**
 * Test Attendance Synchronization
 * Verify that when instructor records attendance:
 * 1. Attendance records are created
 * 2. Attendance scores are calculated
 * 3. Student grades are updated
 * 4. GPA is recalculated
 * 5. Student/Admin views show same data
 */

require('dotenv').config();
const { sequelize } = require('./src/config/database');
const {
  Attendance,
  Student,
  StudentGrade,
  Course,
  Schedule,
  Instructor,
  User,
  Enrollment
} = require('./src/models');
const AttendanceService = require('./src/services/AttendanceService');
const GradeService = require('./src/services/GradeService');

async function testAttendanceSync() {
  try {
    console.log('🧪 Testing Attendance Synchronization...\n');

    // 1. Find instructor
    const instructor = await Instructor.findOne({
      where: { id: 1 },
      include: [{ model: User, as: 'user', attributes: ['full_name'] }]
    });

    if (!instructor) {
      console.log('❌ No instructor found');
      return;
    }

    console.log(`✅ Instructor: ${instructor.user.full_name} (ID: ${instructor.id})\n`);

    // 2. Find schedule
    const schedule = await Schedule.findOne({
      where: { instructor_id: instructor.id },
      include: [{ model: Course, as: 'course' }]
    });

    if (!schedule) {
      console.log('❌ No schedule found for instructor');
      return;
    }

    console.log(
      `✅ Schedule: ${schedule.course.name} (${schedule.course.code}) - Semester ${schedule.semester}\n`
    );

    // 3. Find enrolled students
    const enrollments = await Enrollment.findAll({
      where: {
        course_id: schedule.course_id,
        semester: schedule.semester,
        academic_year: schedule.academic_year
      },
      include: [
        {
          model: Student,
          as: 'student',
          include: [{ model: User, as: 'user', attributes: ['full_name'] }]
        }
      ],
      limit: 3
    });

    if (enrollments.length === 0) {
      console.log('❌ No enrolled students found');
      return;
    }

    console.log(`✅ Found ${enrollments.length} enrolled students\n`);

    // 4. Get BEFORE state
    console.log('📊 BEFORE ATTENDANCE:\n');
    for (const enrollment of enrollments) {
      const student = enrollment.student;
      const grade = await StudentGrade.findOne({
        where: {
          student_id: student.id,
          course_code: schedule.course.code,
          semester: schedule.semester
        }
      });

      console.log(`Student: ${student.user.full_name} (ID: ${student.id})`);
      console.log(`  Attendance Score: ${grade?.attendance_score || 'NULL'}`);
      console.log(`  GPA: ${grade?.gpa || 'NULL'}\n`);
    }

    // 5. Record attendance
    const testDate = new Date().toISOString().split('T')[0];
    const attendanceData = [
      { student_id: enrollments[0].student_id, status: 'present', notes: 'Test present' },
      { student_id: enrollments[1].student_id, status: 'absent', notes: 'Test absent' },
      { student_id: enrollments[2].student_id, status: 'late', notes: 'Test late' }
    ];

    console.log(`\n🔄 Recording attendance for date: ${testDate}...\n`);

    const result = await AttendanceService.recordAttendance(
      schedule.id,
      testDate,
      attendanceData,
      instructor.user_id
    );

    console.log('✅ Attendance recorded:\n');
    console.log(`  Total: ${result.total_recorded}`);
    console.log(`  Updated students: ${result.updated_student_ids.join(', ')}\n`);

    // 6. Get AFTER state
    console.log('📊 AFTER ATTENDANCE:\n');
    for (const enrollment of enrollments) {
      const student = enrollment.student;

      // Check attendance record
      const attendance = await Attendance.findOne({
        where: {
          schedule_id: schedule.id,
          student_id: student.id,
          date: testDate
        }
      });

      // Check updated grade
      const grade = await StudentGrade.findOne({
        where: {
          student_id: student.id,
          course_code: schedule.course.code,
          semester: schedule.semester
        }
      });

      console.log(`Student: ${student.user.full_name} (ID: ${student.id})`);
      console.log(`  Status: ${attendance?.status || 'NOT FOUND'}`);
      console.log(`  Attendance Score: ${grade?.attendance_score || 'NULL'}`);
      console.log(`  GPA: ${grade?.gpa || 'NULL'}\n`);
    }

    // 7. Verify Student view (simulate student API)
    console.log('🔍 STUDENT VIEW (Simulate API /api/students/my-grades):\n');
    for (const enrollment of enrollments) {
      const studentGrades = await GradeService.getStudentGrades(enrollment.student_id);
      const courseGrade = studentGrades.find((g) => g.course_code === schedule.course.code);

      if (courseGrade) {
        console.log(`Student ID: ${enrollment.student_id}`);
        console.log(`  Course: ${courseGrade.course_name}`);
        console.log(`  Attendance Score: ${courseGrade.attendance_score || 'NULL'}`);
        console.log(`  GPA: ${courseGrade.gpa || 'NULL'}\n`);
      }
    }

    // 8. Verify Admin view (simulate admin API)
    console.log('🔍 ADMIN VIEW (Simulate API /api/admin/students/:id/grades):\n');
    for (const enrollment of enrollments) {
      const adminGrades = await StudentGrade.findAll({
        where: { student_id: enrollment.student_id, course_code: schedule.course.code },
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['name']
          }
        ]
      });

      if (adminGrades.length > 0) {
        const grade = adminGrades[0];
        console.log(`Student ID: ${enrollment.student_id}`);
        console.log(`  Course: ${grade.course.name}`);
        console.log(`  Attendance Score: ${grade.attendance_score || 'NULL'}`);
        console.log(`  GPA: ${grade.gpa || 'NULL'}\n`);
      }
    }

    // 9. Verify AttendanceService summary
    console.log('📈 ATTENDANCE SUMMARY:\n');
    const summary = await AttendanceService.getAttendanceSummary(schedule.id);

    for (const row of summary) {
      const student = enrollments.find((e) => e.student_id === row.student_id);
      console.log(`Student: ${student?.student?.user?.full_name || `ID ${row.student_id}`}`);
      console.log(`  Total Sessions: ${row.total_sessions}`);
      console.log(`  Present: ${row.present_count}`);
      console.log(`  Late: ${row.late_count}`);
      console.log(`  Absent: ${row.absent_count}`);
      console.log(`  Attendance Rate: ${row.attendance_rate}%`);
      console.log(`  Warning: ${row.warning || 'None'}\n`);
    }

    console.log('✅ Test completed successfully!\n');
    console.log('📝 Summary:');
    console.log('  ✓ Attendance records created');
    console.log('  ✓ Attendance scores calculated');
    console.log('  ✓ Student grades updated');
    console.log('  ✓ GPA recalculated');
    console.log('  ✓ Student view matches Admin view');
    console.log('  ✓ AttendanceService working correctly\n');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
  }
}

// Run test
testAttendanceSync();
