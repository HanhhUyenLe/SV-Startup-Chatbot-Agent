require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { sequelize } = require('./src/config/database');
const { 
  User, 
  Student, 
  Faculty, 
  Major, 
  Instructor, 
  Course, 
  Schedule, 
  Attendance,
  Program 
} = require('./src/models');
const bcrypt = require('bcrypt');

async function seed() {
  console.log('🌱 Starting database seeding...\n');
  
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // 1. Create test users
    console.log('1️⃣ Creating users...');
    
    const studentUser = await User.create({
      email: 'student1@ntt.edu.vn',
      password: await bcrypt.hash('Password123!', 10),
      full_name: 'Nguyễn Văn A',
      role: 'student',
      status: 'active'
    });
    console.log('   ✅ Student user created: student1@ntt.edu.vn / Password123!');

    const adminUser = await User.create({
      email: 'admin@ntt.edu.vn',
      password: await bcrypt.hash('Admin123!', 10),
      full_name: 'Admin User',
      role: 'admin',
      status: 'active'
    });
    console.log('   ✅ Admin user created: admin@ntt.edu.vn / Admin123!');

    const instructorUser = await User.create({
      email: 'instructor1@ntt.edu.vn',
      password: await bcrypt.hash('Instructor123!', 10),
      full_name: 'Dr. Trần Văn B',
      role: 'instructor',
      status: 'active'
    });
    console.log('   ✅ Instructor user created: instructor1@ntt.edu.vn / Instructor123!\n');

    // 2. Create faculty
    console.log('2️⃣ Creating faculties...');
    const faculty = await Faculty.create({
      faculty_name: 'Khoa Công Nghệ Thông Tin',
      faculty_code: 'IT',
      description: 'Faculty of Information Technology',
      status: 'active'
    });
    console.log('   ✅ Faculty created: Khoa Công Nghệ Thông Tin (IT)\n');

    // 3. Create program
    console.log('3️⃣ Creating programs...');
    const program = await Program.create({
      program_name: 'Chương trình Đại học Công Nghệ Thông Tin',
      program_code: 'IT-UG',
      faculty_id: faculty.id,
      duration_years: 4,
      total_credits: 140,
      description: 'Undergraduate program in IT',
      status: 'active'
    });
    console.log('   ✅ Program created: IT Undergraduate Program\n');

    // 4. Create major
    console.log('4️⃣ Creating majors...');
    const major = await Major.create({
      major_name: 'Khoa học Máy tính',
      major_code: 'CS',
      faculty_id: faculty.id,
      description: 'Computer Science major',
      status: 'active'
    });
    console.log('   ✅ Major created: Khoa học Máy tính (CS)\n');

    // 5. Create student
    console.log('5️⃣ Creating students...');
    const student = await Student.create({
      user_id: studentUser.id,
      student_code: '21110001',
      major_id: major.id,
      enrollment_year: 2021,
      status: 'active',
      phone: '0901234567',
      date_of_birth: '2003-05-15',
      gender: 'male',
      address: 'Ho Chi Minh City'
    });
    console.log('   ✅ Student created: 21110001 - Nguyễn Văn A\n');

    // 6. Create instructor
    console.log('6️⃣ Creating instructors...');
    const instructor = await Instructor.create({
      user_id: instructorUser.id,
      employee_id: 'GV001',
      department: 'Khoa Công Nghệ Thông Tin',
      position: 'Giảng viên',
      specialization: 'Lập trình, Cơ sở dữ liệu',
      status: 'active'
    });
    console.log('   ✅ Instructor created: GV001 - Dr. Trần Văn B\n');

    // 7. Create courses
    console.log('7️⃣ Creating courses...');
    const course1 = await Course.create({
      course_code: 'CS101',
      course_name: 'Nhập môn Lập trình',
      credits: 3,
      program_id: program.id,
      description: 'Introduction to Programming',
      prerequisites: null,
      status: 'active'
    });
    console.log('   ✅ Course created: CS101 - Nhập môn Lập trình');

    const course2 = await Course.create({
      course_code: 'CS201',
      course_name: 'Cơ sở dữ liệu',
      credits: 4,
      program_id: program.id,
      description: 'Database Management Systems',
      prerequisites: 'CS101',
      status: 'active'
    });
    console.log('   ✅ Course created: CS201 - Cơ sở dữ liệu\n');

    // 8. Create schedules
    console.log('8️⃣ Creating schedules...');
    const schedule1 = await Schedule.create({
      course_id: course1.id,
      instructor_id: instructor.id,
      semester: '2024-1',
      day_of_week: 'Monday',
      start_time: '08:00',
      end_time: '10:00',
      room: 'A101',
      max_students: 40,
      enrolled_count: 1,
      status: 'active'
    });
    console.log('   ✅ Schedule created: CS101 - Monday 08:00-10:00 (Room A101)');

    const schedule2 = await Schedule.create({
      course_id: course2.id,
      instructor_id: instructor.id,
      semester: '2024-1',
      day_of_week: 'Wednesday',
      start_time: '13:00',
      end_time: '15:30',
      room: 'B205',
      max_students: 35,
      enrolled_count: 1,
      status: 'active'
    });
    console.log('   ✅ Schedule created: CS201 - Wednesday 13:00-15:30 (Room B205)\n');

    // 9. Create attendance records
    console.log('9️⃣ Creating attendance records...');
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    await Attendance.create({
      schedule_id: schedule1.id,
      student_id: student.id,
      date: yesterday,
      status: 'present',
      notes: null,
      recorded_by: adminUser.id
    });
    console.log('   ✅ Attendance record created: Student present (yesterday)');

    await Attendance.create({
      schedule_id: schedule1.id,
      student_id: student.id,
      date: today,
      status: 'present',
      notes: null,
      recorded_by: instructorUser.id
    });
    console.log('   ✅ Attendance record created: Student present (today)\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🎉 SEED DATA CREATED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('📝 Login Credentials:');
    console.log('   👨‍🎓 Student:     student1@ntt.edu.vn / Password123!');
    console.log('   👨‍💼 Admin:       admin@ntt.edu.vn / Admin123!');
    console.log('   👨‍🏫 Instructor:  instructor1@ntt.edu.vn / Instructor123!\n');

    console.log('📊 Created Entities:');
    console.log('   - Users: 3 (1 student, 1 admin, 1 instructor)');
    console.log('   - Faculties: 1 (IT)');
    console.log('   - Programs: 1 (IT Undergraduate)');
    console.log('   - Majors: 1 (Computer Science)');
    console.log('   - Students: 1 (21110001)');
    console.log('   - Instructors: 1 (GV001)');
    console.log('   - Courses: 2 (CS101, CS201)');
    console.log('   - Schedules: 2 (Monday & Wednesday)');
    console.log('   - Attendance: 2 records\n');

    console.log('🚀 You can now test the API with these accounts!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    console.error('Error details:', error.message);
    process.exit(1);
  }
}

seed();
