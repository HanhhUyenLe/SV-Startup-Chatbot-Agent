const axios = require('axios');
const { sequelize } = require('./src/config/database');

const BASE_URL = 'http://localhost:3000/api';

async function debugAttendanceSync() {
  try {
    console.log('\n=== DEBUG ATTENDANCE SYNC ISSUE ===\n');

    // 1. Login giảng viên
    console.log('[1] Đăng nhập giảng viên...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'gv.le@ntt.edu.vn',
      password: '123456'
    });
    const token = loginRes.data.data?.token || loginRes.data.token;
    if (!token) {
      console.error('❌ Không lấy được token:', JSON.stringify(loginRes.data));
      return;
    }
    console.log('✓ Token:', token.substring(0, 30) + '...');

    // 2. Lấy schedule
    console.log('\n[2] Lấy danh sách lớp...');
    const scheduleRes = await axios.get(`${BASE_URL}/instructor/schedule`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('  Response structure:', Object.keys(scheduleRes.data));
    
    // Tìm lớp IT101 hoặc bất kỳ lớp nào
    const schedule_array = scheduleRes.data.data?.schedule || scheduleRes.data.schedules || [];
    let schedule = null;
    
    // Flat map để lấy tất cả classes
    const allClasses = schedule_array.flatMap(day => day.classes || []);
    console.log(`  Tìm thấy ${allClasses.length} lớp học`);
    
    schedule = allClasses.find(s => s.course_code === 'IT101');
    if (!schedule && allClasses.length > 0) {
      // Dùng lớp đầu tiên
      schedule = allClasses[0];
      console.log(`  Không tìm thấy IT101, dùng lớp đầu tiên: ${schedule.course_code}`);
    }
    
    if (!schedule) {
      console.error('Không tìm thấy lớp học nào!');
      return;
    }
    
    console.log('✓ Schedule ID:', schedule.id);
    console.log('  Course Code:', schedule.course_code);
    console.log('  Semester:', schedule.semester);

    // 3. Bỏ qua roster, đi thẳng vào điểm danh

    // 4. Điểm danh 1 sinh viên
    console.log('\n[4] Điểm danh 1 sinh viên...');
    const attendanceData = {
      schedule_id: schedule.id,
      date: '2025-01-20',
      students: [
        {
          student_id: 2,  // Nguyen Van An
          status: 'present',
          note: ''
        }
      ]
    };

    console.log('  Request payload:', JSON.stringify(attendanceData, null, 2));
    
    const recordRes = await axios.post(
      `${BASE_URL}/instructor/attendance`,
      attendanceData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('✓ Response:', JSON.stringify(recordRes.data, null, 2));

    // 5. Kiểm tra database
    console.log('\n[5] Kiểm tra database...');
    
    await sequelize.query(`
      SELECT schedule_id, date, student_id, status
      FROM attendance
      WHERE date = '2025-01-20'
      ORDER BY id DESC LIMIT 3
    `).then(([rows]) => {
      console.log('\n  📊 ATTENDANCE table:');
      rows.forEach(row => {
        console.log(`    schedule_id=${row.schedule_id}, student=${row.student_id}, status=${row.status}`);
      });
    });

    await sequelize.query(`
      SELECT course_id, attendance_date, semester, year, student_id, status
      FROM attendance_records
      WHERE attendance_date = '2025-01-20'
      ORDER BY id DESC LIMIT 3
    `).then(([rows]) => {
      console.log('\n  📊 ATTENDANCE_RECORDS table:');
      if (rows.length === 0) {
        console.log('    ⚠️  EMPTY - NO RECORDS!');
      } else {
        rows.forEach(row => {
          console.log(`    course_id=${row.course_id}, date=${row.attendance_date}, semester=${row.semester}, year=${row.year}, student=${row.student_id}, status=${row.status}`);
        });
      }
    });

    // 6. Kiểm tra schedule table để xem semester
    console.log('\n[6] Kiểm tra schedule table...');
    await sequelize.query(`
      SELECT id, course_id, semester
      FROM schedules
      WHERE id = ?
    `, {
      replacements: [schedule.id]
    }).then(([rows]) => {
      const sched = rows[0];
      console.log(`  Schedule ${sched.id}:`);
      console.log(`    course_id: ${sched.course_id} (${typeof sched.course_id})`);
      console.log(`    semester: "${sched.semester}" (${typeof sched.semester})`);
    });

    console.log('\n=== DONE ===\n');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ LỖI:', error.response?.data || error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

debugAttendanceSync();
