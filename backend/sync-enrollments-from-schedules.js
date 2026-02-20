/**
 * Tự động tạo enrollments cho sinh viên có lịch học (course_schedules)
 * nhưng chưa có enrollment record
 */

const { sequelize, Student, Enrollment, CourseSchedule } = require('./src/models');

async function syncEnrollments() {
  try {
    console.log('🔄 Bắt đầu đồng bộ enrollments từ course_schedules...\n');

    // Lấy tất cả sinh viên có lịch học nhưng chưa đăng ký môn
    const result = await sequelize.query(`
      SELECT DISTINCT
        cs.student_id,
        cs.course_id,
        cs.semester,
        cs.year,
        s.student_code,
        c.code as course_code,
        c.name as course_name
      FROM course_schedules cs
      JOIN students s ON cs.student_id = s.id
      JOIN courses c ON cs.course_id = c.id
      LEFT JOIN enrollments e ON 
        e.student_id = cs.student_id 
        AND e.course_id = cs.course_id
        AND e.semester = cs.semester
        AND e.academic_year = cs.year
      WHERE cs.status = 'active'
        AND e.id IS NULL
      ORDER BY cs.course_id, cs.student_id
    `, {
      type: sequelize.QueryTypes.SELECT
    });

    console.log(`📊 Tìm thấy ${result.length} enrollment records cần tạo\n`);

    if (result.length === 0) {
      console.log('✅ Tất cả sinh viên đã có enrollment. Không cần đồng bộ.');
      return;
    }

    // Hiển thị danh sách sẽ tạo
    console.log('Danh sách enrollment sẽ tạo:');
    result.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.student_code} - ${item.course_code} (${item.course_name}) - HK${item.semester}/${item.year}`);
    });

    console.log('\n⏳ Đang tạo enrollment records...');

    // Tạo enrollment cho từng sinh viên
    const enrollments = result.map(item => ({
      student_id: item.student_id,
      course_id: item.course_id,
      semester: item.semester.toString(),
      academic_year: item.year,
      enrollment_date: new Date(),
      status: 'enrolled',
      attempts: 1,
      is_retake: false
    }));

    // Bulk insert
    await Enrollment.bulkCreate(enrollments, {
      ignoreDuplicates: true // Bỏ qua nếu đã tồn tại
    });

    console.log(`\n✅ Đã tạo thành công ${enrollments.length} enrollment records!`);

    // Verify kết quả
    const verification = await sequelize.query(`
      SELECT 
        course_id,
        c.code as course_code,
        COUNT(*) as enrollment_count
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      GROUP BY course_id, c.code
      ORDER BY course_id
    `, {
      type: sequelize.QueryTypes.SELECT
    });

    console.log('\n📈 Thống kê enrollments sau khi đồng bộ:');
    verification.forEach(item => {
      console.log(`  ${item.course_code}: ${item.enrollment_count} sinh viên`);
    });

  } catch (error) {
    console.error('❌ Lỗi khi đồng bộ enrollments:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Chạy script
syncEnrollments()
  .then(() => {
    console.log('\n🎉 Hoàn tất!');
    process.exit(0);
  })
  .catch(err => {
    console.error('\n💥 Script thất bại:', err);
    process.exit(1);
  });
