const axios = require('axios');
const { sequelize } = require('./src/config/database');

const BASE_URL = 'http://localhost:3000/api';

async function testUpsertFix() {
  try {
    console.log('\n=== TEST UPSERT FIX ===\n');
    
    // 1. Login
    console.log('[1] Đăng nhập giảng viên...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'gv.le@ntt.edu.vn',
      password: '123456'
    });
    const token = loginRes.data.data.token;
    console.log('✓ Login OK\n');
    
    // 2. CREATE - điểm danh lần đầu
    console.log('[2] CREATE - Điểm danh lần đầu...');
    await axios.post(`${BASE_URL}/instructor/attendance`, {
      schedule_id: 394,
      date: '2025-01-15',
      students: [
        { student_id: 2, status: 'present', note: '' },
        { student_id: 12, status: 'present', note: '' }
      ]
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✓ Điểm danh thành công');
    
    // Check database
    const [rows1] = await sequelize.query("SELECT COUNT(*) as cnt FROM attendance_records WHERE course_id=1 AND attendance_date='2025-01-15'");
    console.log(`  attendance_records: ${rows1[0].cnt} records\n`);
    
    // 3. UPDATE - sửa điểm danh
    console.log('[3] UPDATE - Sửa điểm danh (present → late)...');
    await axios.post(`${BASE_URL}/instructor/attendance`, {
      schedule_id: 394,
      date: '2025-01-15',
      students: [
        { student_id: 2, status: 'late', note: 'Updated' },
        { student_id: 12, status: 'late', note: 'Updated' }
      ]
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✓ Update thành công');
    
    // Check database again
    const [rows2] = await sequelize.query("SELECT COUNT(*) as cnt FROM attendance_records WHERE course_id=1 AND attendance_date='2025-01-15'");
    console.log(`  attendance_records: ${rows2[0].cnt} records`);
    
    // 4. Verify
    console.log('\n📊 KẾT QUẢ:');
    if (rows2[0].cnt === 2) {
      console.log('✅ PASS! Số lượng records giữ nguyên (2 → 2)');
      console.log('✅ UPSERT đã hoạt động đúng - UPDATE thay vì INSERT');
    } else {
      console.log(`❌ FAIL! Số lượng tăng lên (2 → ${rows2[0].cnt})`);
      console.log('❌ UPSERT vẫn tạo duplicate!');
    }
    
    // Cleanup
    await sequelize.query("DELETE FROM attendance WHERE schedule_id=394 AND date='2025-01-15'");
    await sequelize.query("DELETE FROM attendance_records WHERE course_id=1 AND attendance_date='2025-01-15'");
    
    await sequelize.close();
    process.exit(rows2[0].cnt === 2 ? 0 : 1);
    
  } catch (err) {
    console.error('\n❌ LỖI:', err.message);
    process.exit(1);
  }
}

testUpsertFix();
