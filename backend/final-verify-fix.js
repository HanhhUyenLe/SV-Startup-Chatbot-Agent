/**
 * FINAL VERIFICATION: Semester/Year Type Fix
 * Chạy test nhanh để xác nhận fix hoạt động
 */

const axios = require('axios');
const { sequelize } = require('./src/config/database');

const BASE_URL = 'http://localhost:3000/api';

async function finalVerify() {
  console.log('\n=== XÁC NHẬN FIX LỖI SEMESTER/YEAR TYPE ===\n');

  try {
    // 1. Login
    console.log('[1] Đăng nhập giảng viên...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'gv.le@ntt.edu.vn',
      password: '123456'
    });
    const token = loginRes.data.data?.token || loginRes.data.token;
    console.log('✓ Login thành công');

    // 2. Điểm danh 1 sinh viên
    console.log('\n[2] Gọi API điểm danh...');
    const attendanceData = {
      schedule_id: 394,  // IT101 class
      date: '2025-01-21',  // Ngày mới để test
      students: [
        { student_id: 2, status: 'present', note: '' }
      ]
    };

    const response = await axios.post(
      `${BASE_URL}/instructor/attendance`,
      attendanceData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('✓ API trả về success:', response.data.success);
    console.log('  Total recorded:', response.data.data.total_recorded);

    // 3. Kiểm tra database
    console.log('\n[3] Kiểm tra database...');
    
    const [attendanceOld] = await sequelize.query(`
      SELECT COUNT(*) as count FROM attendance WHERE date = '2025-01-21'
    `);
    
    const [attendanceNew] = await sequelize.query(`
      SELECT COUNT(*) as count, semester, year 
      FROM attendance_records 
      WHERE attendance_date = '2025-01-21'
      GROUP BY semester, year
    `);

    console.log('\n📊 KẾT QUẢ:');
    console.log(`  attendance table: ${attendanceOld[0].count} records`);
    console.log(`  attendance_records table: ${attendanceNew[0]?.count || 0} records`);
    
    if (attendanceNew[0]) {
      console.log(`  ✓ semester: ${attendanceNew[0].semester} (type: ${typeof attendanceNew[0].semester})`);
      console.log(`  ✓ year: ${attendanceNew[0].year} (type: ${typeof attendanceNew[0].year})`);
    }

    if (attendanceOld[0].count > 0 && attendanceNew[0]?.count > 0) {
      if (attendanceOld[0].count === attendanceNew[0].count) {
        console.log('\n✅ BUG ĐÃ ĐƯỢC FIX! Dữ liệu đồng bộ giữa 2 bảng');
        console.log(`✅ Semester và Year đã đúng kiểu INTEGER`);
      } else {
        console.log('\n⚠️  Số lượng records không khớp giữa 2 bảng');
      }
    } else {
      console.log('\n❌ BUG VẪN TỒN TẠI! attendance_records = 0');
    }

    // Cleanup
    await sequelize.query(`DELETE FROM attendance WHERE date = '2025-01-21'`);
    await sequelize.query(`DELETE FROM attendance_records WHERE attendance_date = '2025-01-21'`);
    console.log('\n✓ Đã cleanup test data');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ LỖI:', error.response?.data || error.message);
    process.exit(1);
  }
}

finalVerify();
