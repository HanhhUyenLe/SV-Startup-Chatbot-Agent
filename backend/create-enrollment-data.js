// backend/create-enrollment-data.js
// Creates test enrollment data for student1 (ID: 1)

require('dotenv').config();
const { sequelize } = require('./src/config/database');
const Enrollment = require('./src/models/enrollment.model');
const Course = require('./src/models/course.model');
const Student = require('./src/models/student.model');
const User = require('./src/models/user.model');

async function createEnrollmentData() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();

    // Create enrollments table if not exists
    console.log('📋 Creating enrollments table...');
    await Enrollment.sync({ force: true }); // ⚠️ This will drop and recreate the table

    console.log('✅ Enrollments table created successfully');

    // Get student1 (assuming ID = 1)
    const student = await Student.findOne({
      include: [{ model: User, as: 'user', where: { email: 'student1@ntt.edu.vn' } }]
    });
    if (!student) {
      console.error('❌ Student with email student1@ntt.edu.vn not found.');
      process.exit(1);
    }
    
    const studentId = student.id;
    console.log(`\n📚 Creating enrollments for student: ${student.student_code} (ID: ${studentId})`);
    
    // Get all available courses
    const courses = await Course.findAll({ limit: 5 });
    if (courses.length === 0) {
      console.error('❌ No courses found. Please create courses first.');
      process.exit(1);
    }
    
    console.log(`📚 Found ${courses.length} courses to enroll`);

    // Current semester enrollments (HK1/2024-2025)
    const currentEnrollments = [
      {
        student_id: studentId,
        course_id: courses[0]?.id || 1, // IT101
        semester: 'HK1/2024',
        academic_year: '2024-2025',
        status: 'enrolled',
        enrollment_date: new Date('2024-09-01')
      },
      {
        student_id: studentId,
        course_id: courses[1]?.id || 2, // IT102
        semester: 'HK1/2024',
        academic_year: '2024-2025',
        status: 'enrolled',
        enrollment_date: new Date('2024-09-01')
      },
      {
        student_id: studentId,
        course_id: courses[2]?.id || 3, // IT201
        semester: 'HK1/2024',
        academic_year: '2024-2025',
        status: 'enrolled',
        enrollment_date: new Date('2024-09-01')
      },
      {
        student_id: studentId,
        course_id: courses[3]?.id || 4, // IT202
        semester: 'HK1/2024',
        academic_year: '2024-2025',
        status: 'enrolled',
        enrollment_date: new Date('2024-09-01')
      }
    ];

    // Previous semester enrollments (HK2/2023-2024) - Completed with grades
    const previousEnrollments = [
      {
        student_id: studentId,
        course_id: courses[4]?.id || 5, // IT401
        semester: 'HK2/2023',
        academic_year: '2023-2024',
        status: 'completed',
        enrollment_date: new Date('2024-02-01'),
        completion_date: new Date('2024-06-15'),
        final_grade: 8.5,
        grade_letter: 'B+',
        credits_earned: 3
      }
    ];

    const allEnrollments = [...currentEnrollments, ...previousEnrollments];

    // Bulk insert
    console.log('\n💾 Inserting enrollment records...');
    const created = await Enrollment.bulkCreate(allEnrollments);

    console.log(`\n✅ Successfully created ${created.length} enrollments\n`);

    // Display summary
    console.log('📊 ENROLLMENT SUMMARY:');
    console.log('═══════════════════════════════════════════════════');
    
    const enrolledCount = allEnrollments.filter(e => e.status === 'enrolled').length;
    const completedCount = allEnrollments.filter(e => e.status === 'completed').length;
    
    console.log(`Student ID       : ${studentId}`);
    console.log(`Current Semester : HK1/2024 (2024-2025)`);
    console.log(`Total Enrollments: ${allEnrollments.length}`);
    console.log(`  - Enrolled     : ${enrolledCount} courses`);
    console.log(`  - Completed    : ${completedCount} courses`);
    console.log('═══════════════════════════════════════════════════');

    console.log('\n📋 ENROLLED COURSES (HK1/2024):');
    for (const enrollment of currentEnrollments) {
      const course = await Course.findByPk(enrollment.course_id);
      console.log(`  ✓ ${course?.course_code || 'N/A'}: ${course?.name || 'Unknown Course'} (${course?.credits || 0} credits)`);
    }

    console.log('\n📋 COMPLETED COURSES (HK2/2023):');
    for (const enrollment of previousEnrollments) {
      const course = await Course.findByPk(enrollment.course_id);
      console.log(`  ✓ ${course?.course_code || 'N/A'}: ${course?.name || 'Unknown Course'} - Grade: ${enrollment.grade_letter} (${enrollment.final_grade}/10)`);
    }

    console.log('\n🎉 Enrollment data creation complete!');
    console.log('💡 Next: Run API to test: GET /api/student/schedule');

  } catch (error) {
    console.error('\n❌ Error creating enrollment data:', error);
    console.error('Error details:', error.message);
    if (error.original) {
      console.error('SQL Error:', error.original.message);
    }
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Run the seeder
createEnrollmentData();
