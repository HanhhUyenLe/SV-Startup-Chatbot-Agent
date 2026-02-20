const { User, Instructor, Student, Course, Schedule, Enrollment, StudentGrade, AttendanceRecord } = require('./src/models');
const bcrypt = require('bcrypt');

async function seedData() {
  try {
    console.log('📊 Creating sample data...\n');
    
    // Disable hooks to prevent database locks during bulk creation
    StudentGrade.removeHook('afterSave', 'updateStudentGPA');
    StudentGrade.removeHook('afterDestroy', 'updateStudentGPA');
    console.log('🔧 Disabled auto-update GPA hooks\n');

    // 1. Get instructor user
    const instructorUser = await User.findOne({ where: { email: 'instructor@ntt.edu.vn' } });
    if (!instructorUser) {
      console.error('❌ Instructor user not found!');
      return;
    }

    // 2. Create or get Instructor record
    let instructor = await Instructor.findOne({ 
      where: { 
        user_id: instructorUser.id
      } 
    });
    if (!instructor) {
      instructor = await Instructor.create({
        user_id: instructorUser.id,
        instructor_code: 'GV001',
        department: 'Khoa CNTT',
        specialization: ['Lập trình', 'Cơ sở dữ liệu'],
        degree: 'master',
        employment_type: 'full-time'
      });
      console.log('✅ Created instructor:', instructor.instructor_code);
    } else {
      console.log('✅ Using existing instructor:', instructor.instructor_code);
    }

    // 3. Create courses
    const coursesData = [
      { code: 'CNTT101', name: 'Lập trình cơ bản', credits: 3 },
      { code: 'CNTT201', name: 'Cơ sở dữ liệu', credits: 3 },
      { code: 'CNTT301', name: 'Lập trình Web', credits: 4 }
    ];

    const courses = [];
    for (const courseData of coursesData) {
      const [course] = await Course.findOrCreate({
        where: { code: courseData.code },
        defaults: {
          ...courseData,
          semester: 1,
          is_required: true,
          status: 'active'
        }
      });
      courses.push(course);
      console.log('✅ Course:', course.code, '-', course.name);

      // Create one schedule for each course (recurring weekly)
      await Schedule.findOrCreate({
        where: { course_id: course.id, day_of_week: 'monday' },
        defaults: {
          course_id: course.id,
          instructor_id: instructor.id,
          day_of_week: 'monday',
          start_time: '08:00:00',
          end_time: '10:00:00',
          room: 'A101',
          semester: 1,
          max_students: 50,
          enrolled_count: 0,
          status: 'active'
        }
      });
    }

    // 4. Create students
    console.log('\n👨‍🎓 Creating students...');
    for (let i = 1; i <= 5; i++) {
      const email = `student${i}@ntt.edu.vn`;
      const hash = await bcrypt.hash('student123', 10);
      
      const [user] = await User.findOrCreate({
        where: { email },
        defaults: {
          email,
          password: hash,
          role: 'student',
          full_name: `Sinh viên ${i}`
        }
      });

      let student = await Student.findOne({ where: { user_id: user.id } });
      if (!student) {
        student = await Student.create({
          user_id: user.id,
          student_code: `SV00${i}`,
          major_id: null,
          admission_year: 2021,
          class_code: 'D21CQCN01',
          status: 'active'
        });
        console.log(`✅ Created student: ${student.student_code}`);
      } else {
        console.log(`✅ Using existing student: ${student.student_code}`);
      }

      // Enroll in all courses
      for (const course of courses) {
        await Enrollment.findOrCreate({
          where: { student_id: student.id, course_id: course.id },
          defaults: {
            student_id: student.id,
            course_id: course.id,
            semester: 'HK1',
            academic_year: 2025,
            enrollment_date: new Date('2025-01-01'),
            status: 'enrolled'
          }
        });
      }
    }

    // 5. Create sample attendance records (for 10 dates)
    console.log('\n📝 Creating sample attendance records...');
    const firstCourse = courses[0];
    const students = await Student.findAll({ limit: 5 });
    const statuses = ['present', 'present', 'present', 'late', 'absent']; // Mix of statuses

    // Bulk create attendance records to avoid individual transactions
    const attendanceRecords = [];
    for (let day = 1; day <= 10; day++) {
      const attendanceDate = new Date(2025, 0, day * 2); // Every 2 days in January 2025
      
      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        const status = statuses[i % statuses.length];
        
        attendanceRecords.push({
          student_id: student.id,
          course_id: firstCourse.id,
          attendance_date: attendanceDate,
          status,
          notes: status === 'absent' ? 'Vắng không phép' : null,
          semester: 1,
          year: 2025
        });
      }
    }
    
    await AttendanceRecord.bulkCreate(attendanceRecords, { 
      ignoreDuplicates: true,
      validate: false 
    });
    console.log(`✅ Created ${attendanceRecords.length} attendance records`);

    console.log('\n✅ Sample data created successfully!\n');
    console.log('📚 Summary:');
    console.log('  - 3 courses with schedules');
    console.log('  - 5 students enrolled in all courses');
    console.log('  - 10 attendance dates recorded for CNTT101');
    console.log('  - Mix of present/late/absent statuses\n');
    console.log('📖 Ready for attendance testing!');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    console.error(err);
    process.exit(1);
  }
}

seedData();
