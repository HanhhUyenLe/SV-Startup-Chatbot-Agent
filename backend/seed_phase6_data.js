// ========================================
// SEED DATA FOR PHASE 6 - Student Portal
// Creates sample data for Schedule, Grades, Attendance, Tuition
// ========================================

const { sequelize } = require('./src/config/database');

async function seedPhase6Data() {
  try {
    console.log('🌱 Starting Phase 6 data seeding...\n');

    // Get student with user_id = 4 (logged in student)
    const [students] = await sequelize.query(
      'SELECT id, student_code FROM students WHERE user_id = 4 LIMIT 1'
    );

    if (students.length === 0) {
      console.log('❌ No student found with user_id = 4');
      console.log('Creating test student...');
      
      await sequelize.query(`
        INSERT INTO students (user_id, student_code, major_id, status, enrollment_year, created_at, updated_at)
        VALUES (4, '21110001', 1, 'active', 2021, NOW(), NOW())
      `);
      
      const [newStudents] = await sequelize.query(
        'SELECT id, student_code FROM students WHERE user_id = 4 LIMIT 1'
      );
      
      if (newStudents.length === 0) {
        throw new Error('Failed to create student');
      }
      
      students[0] = newStudents[0];
    }

    const studentId = students[0].id;
    const studentCode = students[0].student_code;
    console.log(`✅ Found student: ${studentCode} (ID: ${studentId})\n`);

    // ============================================
    // CLEAR OLD DATA FOR THIS STUDENT
    // ============================================
    console.log('🗑️  Clearing old Phase 6 data for this student...');
    
    await sequelize.query('DELETE FROM tuition_payments WHERE tuition_id IN (SELECT id FROM tuition WHERE student_id = ?)', { replacements: [studentId] });
    await sequelize.query('DELETE FROM tuition WHERE student_id = ?', { replacements: [studentId] });
    await sequelize.query('DELETE FROM attendance_records WHERE student_id = ?', { replacements: [studentId] });
    await sequelize.query('DELETE FROM student_grades WHERE student_id = ?', { replacements: [studentId] });
    await sequelize.query('DELETE FROM course_schedules WHERE student_id = ?', { replacements: [studentId] });
    
    console.log('✅ Old data cleared\n');

    // Get or create sample courses
    console.log('📚 Creating sample courses...');
    await sequelize.query(`
      INSERT IGNORE INTO courses (code, name, credits, description, status, created_at, updated_at)
      VALUES 
        ('CS101', 'Lập trình căn bản', 3, 'Môn học cơ bản về lập trình', 'active', NOW(), NOW()),
        ('CS102', 'Cấu trúc dữ liệu', 4, 'Cấu trúc dữ liệu và giải thuật', 'active', NOW(), NOW()),
        ('MATH201', 'Toán rời rạc', 3, 'Toán học rời rạc cho tin học', 'active', NOW(), NOW()),
        ('ENG101', 'Tiếng Anh 1', 2, 'Tiếng Anh cơ bản', 'active', NOW(), NOW()),
        ('PE101', 'Giáo dục thể chất', 1, 'Thể dục thể thao', 'active', NOW(), NOW())
    `);

    const [courses] = await sequelize.query('SELECT id, code, name, credits FROM courses LIMIT 5');
    console.log(`✅ Created/Found ${courses.length} courses\n`);

    // 1. CREATE COURSE SCHEDULES (Thời khóa biểu)
    console.log('📅 Creating course schedules...');
    
    const scheduleData = [
      { courseId: courses[0].id, day: 2, start: '07:30:00', end: '09:30:00', room: 'A101', building: 'Tòa A' }, // CS101 - Thứ 2
      { courseId: courses[0].id, day: 4, start: '07:30:00', end: '09:30:00', room: 'A101', building: 'Tòa A' }, // CS101 - Thứ 4
      { courseId: courses[1].id, day: 3, start: '09:45:00', end: '11:45:00', room: 'B205', building: 'Tòa B' }, // CS102 - Thứ 3
      { courseId: courses[1].id, day: 5, start: '09:45:00', end: '11:45:00', room: 'B205', building: 'Tòa B' }, // CS102 - Thứ 5
      { courseId: courses[2].id, day: 2, start: '13:00:00', end: '15:00:00', room: 'C301', building: 'Tòa C' }, // MATH201 - Thứ 2
      { courseId: courses[2].id, day: 4, start: '13:00:00', end: '15:00:00', room: 'C301', building: 'Tòa C' }, // MATH201 - Thứ 4
      { courseId: courses[3].id, day: 3, start: '13:00:00', end: '14:30:00', room: 'D102', building: 'Tòa D' }, // ENG101 - Thứ 3
      { courseId: courses[4].id, day: 6, start: '07:00:00', end: '08:30:00', room: 'Sân vận động', building: 'Khu thể thao' } // PE101 - Thứ 6
    ];

    for (const schedule of scheduleData) {
      await sequelize.query(`
        INSERT INTO course_schedules 
        (student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, 2024, 'active', NOW(), NOW())
      `, {
        replacements: [studentId, schedule.courseId, schedule.day, schedule.start, schedule.end, schedule.room, schedule.building]
      });
    }
    console.log(`✅ Created ${scheduleData.length} course schedules\n`);

    // 2. CREATE STUDENT GRADES (Điểm số)
    console.log('📊 Creating student grades...');
    
    const gradesData = [
      { course: courses[0], semester: 'HK1 2023-2024', attendance: 9.5, midterm: 8.0, final: 8.5, total: 8.4, grade: 'A', gpa: 4.0, status: 'passed' },
      { course: courses[1], semester: 'HK1 2023-2024', attendance: 10, midterm: 7.5, final: 8.0, total: 8.0, grade: 'A', gpa: 4.0, status: 'passed' },
      { course: courses[2], semester: 'HK1 2023-2024', attendance: 8.0, midterm: 7.0, final: 7.5, total: 7.3, grade: 'B+', gpa: 3.5, status: 'passed' },
      { course: courses[3], semester: 'HK2 2023-2024', attendance: 9.0, midterm: 8.5, final: 9.0, total: 8.8, grade: 'A+', gpa: 4.0, status: 'passed' },
      { course: courses[4], semester: 'HK2 2023-2024', attendance: 10, midterm: 9.0, final: 9.5, total: 9.3, grade: 'A+', gpa: 4.0, status: 'passed' }
    ];

    for (const grade of gradesData) {
      await sequelize.query(`
        INSERT INTO student_grades 
        (student_id, course_id, course_code, course_name, semester, credits, 
         attendance_score, midterm_score, final_score, total_score, grade, gpa_score, status, 
         grade_date, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())
      `, {
        replacements: [
          studentId, grade.course.id, grade.course.code, grade.course.name, grade.semester, grade.course.credits,
          grade.attendance, grade.midterm, grade.final, grade.total, grade.grade, grade.gpa, grade.status
        ]
      });
    }
    console.log(`✅ Created ${gradesData.length} student grades\n`);

    // 3. CREATE ATTENDANCE RECORDS (Điểm danh)
    console.log('✅ Creating attendance records...');
    
    // Generate 15 attendance records for the past 2 weeks
    const attendanceData = [];
    const today = new Date();
    
    for (let i = 0; i < 15; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      const courseIndex = i % courses.length;
      const statuses = ['present', 'present', 'present', 'late', 'absent']; // 60% present, 20% late, 20% absent
      const status = statuses[i % statuses.length];
      
      attendanceData.push({
        courseId: courses[courseIndex].id,
        date: date.toISOString().split('T')[0],
        status: status,
        notes: status === 'late' ? 'Đến muộn 10 phút' : (status === 'absent' ? 'Vắng không phép' : null)
      });
    }

    for (const attendance of attendanceData) {
      await sequelize.query(`
        INSERT IGNORE INTO attendance_records 
        (student_id, course_id, attendance_date, status, notes, semester, year, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 1, 2024, NOW(), NOW())
      `, {
        replacements: [studentId, attendance.courseId, attendance.date, attendance.status, attendance.notes]
      });
    }
    console.log(`✅ Created ${attendanceData.length} attendance records\n`);

    // 4. CREATE TUITION RECORDS (Học phí)
    console.log('💰 Creating tuition records...');
    
    const tuitionData = [
      { semester: '1', year: 2024, total: 12000000, paid: 12000000, status: 'paid', dueDate: '2024-08-15', discount: 0 },
      { semester: '2', year: 2024, total: 13500000, paid: 8000000, status: 'partial', dueDate: '2024-12-15', discount: 500000 },
      { semester: '3', year: 2024, total: 12000000, paid: 0, status: 'unpaid', dueDate: '2025-04-15', discount: 0 }
    ];

    for (const tuition of tuitionData) {
      await sequelize.query(`
        INSERT INTO tuition 
        (student_id, semester, academic_year, total_amount, paid_amount, due_date, status, discount, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, {
        replacements: [
          studentId, tuition.semester, tuition.year, tuition.total, tuition.paid, 
          tuition.dueDate, tuition.status, tuition.discount
        ]
      });
    }
    console.log(`✅ Created ${tuitionData.length} tuition records\n`);

    // 5. CREATE TUITION PAYMENTS (Thanh toán)
    console.log('💳 Creating tuition payments...');
    
    const [tuitions] = await sequelize.query(
      'SELECT id, semester, total_amount, paid_amount FROM tuition WHERE student_id = ? ORDER BY id',
      { replacements: [studentId] }
    );

    const paymentsData = [
      { tuitionId: tuitions[0].id, amount: 12000000, method: 'bank_transfer', date: '2024-08-10', transactionCode: 'TXN001', notes: 'Chuyển khoản ngân hàng' },
      { tuitionId: tuitions[1].id, amount: 5000000, method: 'vnpay', date: '2024-09-01', transactionCode: 'VNP002', notes: 'Thanh toán qua VNPay' },
      { tuitionId: tuitions[1].id, amount: 3000000, method: 'cash', date: '2024-10-15', transactionCode: 'CASH003', notes: 'Tiền mặt tại phòng kế toán' }
    ];

    for (const payment of paymentsData) {
      await sequelize.query(`
        INSERT INTO tuition_payments 
        (tuition_id, amount, payment_date, payment_method, transaction_code, notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
      `, {
        replacements: [
          payment.tuitionId, payment.amount, payment.date, payment.method, 
          payment.transactionCode, payment.notes
        ]
      });
    }
    console.log(`✅ Created ${paymentsData.length} tuition payments\n`);

    // Summary
    console.log('\n════════════════════════════════════════');
    console.log('✨ PHASE 6 DATA SEEDING COMPLETED!');
    console.log('════════════════════════════════════════');
    console.log(`📅 Course Schedules: ${scheduleData.length} records`);
    console.log(`📊 Student Grades: ${gradesData.length} records`);
    console.log(`✅ Attendance Records: ${attendanceData.length} records`);
    console.log(`💰 Tuition Records: ${tuitionData.length} records`);
    console.log(`💳 Tuition Payments: ${paymentsData.length} records`);
    console.log('════════════════════════════════════════\n');
    console.log('🎉 You can now test all 4 student portal pages!');
    console.log('   - /student/schedule → Thời khóa biểu');
    console.log('   - /student/grades → Điểm số');
    console.log('   - /student/attendance → Điểm danh');
    console.log('   - /student/tuition → Học phí\n');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the seeder
seedPhase6Data()
  .then(() => {
    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
