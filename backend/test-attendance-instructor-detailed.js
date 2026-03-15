/**
 * TEST CHI TIẾT CHỨC NĂNG ĐIỂM DANH GIẢNG VIÊN
 * 
 * Mục đích:
 * - Kiểm tra logic điểm danh của giảng viên
 * - Kiểm tra xem dữ liệu điểm danh của sinh viên  
 * - Tìm lỗi không đồng nhất dữ liệu
 * - Kiểm tra việc cập nhật dữ liệu
 * 
 * Test cases:
 * 1. Giảng viên xem roster điểm danh
 * 2. Giảng viên điểm danh cho sinh viên
 * 3. Sinh viên xem dữ liệu điểm danh của mình
 * 4. So sánh dữ liệu giữa 2 bảng (attendance vs attendance_records)
 * 5. Kiểm tra tính nhất quán dữ liệu
 * 6. Test update điểm danh
 */

const axios = require('axios');
const { sequelize } = require('./src/config/database');

// Configuration
const BASE_URL = 'http://localhost:3000';
const COLORS = {
  RESET: '\x1b[0m',
  BRIGHT: '\x1b[1m',
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  CYAN: '\x1b[36m',
  MAGENTA: '\x1b[35m'
};

// Helper functions
function log(message, color = COLORS.RESET) {
  console.log(`${color}${message}${COLORS.RESET}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(80));
  log(`  ${title}`, COLORS.BRIGHT + COLORS.CYAN);
  console.log('='.repeat(80) + '\n');
}

function logStep(step, message) {
  log(`[STEP ${step}] ${message}`, COLORS.BLUE);
}

function logSuccess(message) {
  log(`✅ ${message}`, COLORS.GREEN);
}

function logError(message) {
  log(`❌ ${message}`, COLORS.RED);
}

function logWarning(message) {
  log(`⚠️  ${message}`, COLORS.YELLOW);
}

function logData(label, data) {
  log(`📊 ${label}:`, COLORS.MAGENTA);
  console.log(JSON.stringify(data, null, 2));
}

// Global test data
let testData = {
  instructorToken: null,
  studentToken: null,
  instructorId: null,
  studentId: null,
  scheduleId: null,
  courseId: null,
  testDate: null
};

/**
 * TEST 1: Login giảng viên
 */
async function loginInstructor() {
  logSection('TEST 1: LOGIN GIẢNG VIÊN');
  
  try {
    logStep(1, 'Đăng nhập với tài khoản giảng viên');
    
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'gv.le@ntt.edu.vn',
      password: '123456'
    });

    if (response.data.success) {
      testData.instructorToken = response.data.data.token;
      testData.instructorId = response.data.data.user.id;
      
      logSuccess('Đăng nhập giảng viên thành công');
      logData('User Info', {
        id: response.data.data.user.id,
        username: response.data.data.user.username,
        role: response.data.data.user.role,
        full_name: response.data.data.user.full_name
      });
    } else {
      logError('Đăng nhập giảng viên thất bại');
      return false;
    }
    
    return true;
  } catch (error) {
    logError(`Login instructor error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

/**
 * TEST 2: Login sinh viên
 */
async function loginStudent() {
  logSection('TEST 2: LOGIN SINH VIÊN');
  
  try {
    logStep(1, 'Đăng nhập với tài khoản sinh viên');
    
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'vu@gmail.com',
      password: '123123'
    });

    if (response.data.success) {
      testData.studentToken = response.data.data.token;
      testData.studentId = response.data.data.user.id;
      
      logSuccess('Đăng nhập sinh viên thành công');
      logData('User Info', {
        id: response.data.data.user.id,
        username: response.data.data.user.username,
        role: response.data.data.user.role,
        full_name: response.data.data.user.full_name
      });
    } else {
      logError('Đăng nhập sinh viên thất bại');
      return false;
    }
    
    return true;
  } catch (error) {
    logError(`Login student error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

/**
 * TEST 3: Lấy danh sách lớp học của giảng viên
 */
async function getInstructorSchedules() {
  logSection('TEST 3: LẤY DANH SÁCH LỚP HỌC CỦA GIẢNG VIÊN');
  
  try {
    logStep(1, 'Gọi API lấy danh sách lớp học');
    
    const response = await axios.get(`${BASE_URL}/api/instructor/schedule`, {
      headers: {
        'Authorization': `Bearer ${testData.instructorToken}`
      }
    });

    if (response.data.success && response.data.data) {
      // Tìm lớp IT101 (có sinh viên đăng ký)
      let targetClass = null;
      for (const day of response.data.data.schedule) {
        if (day.classes && day.classes.length > 0) {
          targetClass = day.classes.find(c => c.course_code === 'IT101');
          if (targetClass) break;
          
          // Nếu không tìm thấy IT101, lấy lớp đầu tiên
          if (!targetClass) targetClass = day.classes[0];
        }
      }
      
      if (targetClass) {
        testData.scheduleId = targetClass.id;
        
        logSuccess(`Tìm thấy ${response.data.data.statistics.total_classes} lớp học`);
        logData('Lớp học được chọn', {
          id: targetClass.id,
          course_code: targetClass.course_code,
          course_name: targetClass.course_name,
          room: targetClass.room,
          time: `${targetClass.start_time} - ${targetClass.end_time}`,
          semester: targetClass.semester
        });
        
        return true;
      } else {
        logError('Không có lớp học trong lịch dạy');
        return false;
      }
    } else {
      logError('Không tìm thấy lớp học nào');
      return false;
    }
  } catch (error) {
    logError(`Get schedules error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

/**
 * TEST 4: Xem roster điểm danh
 */
async function getAttendanceRoster() {
  logSection('TEST 4: XEM ROSTER ĐIỂM DANH');
  
  try {
    // Sử dụng ngày hôm nay hoặc ngày cụ thể
    testData.testDate = '2025-01-15';
    
    logStep(1, `Lấy roster cho schedule_id=${testData.scheduleId}, date=${testData.testDate}`);
    
    const response = await axios.get(`${BASE_URL}/api/instructors/attendance/roster`, {
      params: {
        schedule_id: testData.scheduleId,
        date: testData.testDate
      },
      headers: {
        'Authorization': `Bearer ${testData.instructorToken}`
      }
    });

    if (response.data.success) {
      const roster = response.data.data.roster;
      
      logSuccess(`Roster có ${roster.length} sinh viên`);
      logData('Roster Summary', {
        total_students: roster.length,
        schedule_id: response.data.data.schedule.id,
        course: response.data.data.schedule.course,
        date: response.data.data.schedule.date
      });
      
      // Hiển thị 3 sinh viên đầu tiên
      log('\n📋 Danh sách 3 sinh viên đầu tiên:', COLORS.CYAN);
      roster.slice(0, 3).forEach((student, idx) => {
        console.log(`  ${idx + 1}. ${student.student_code} - ${student.full_name}`);
        console.log(`     Email: ${student.email}`);
        console.log(`     Status: ${student.status || 'Chưa điểm danh'}`);
        console.log(`     Note: ${student.note || 'Không có'}`);
      });
      
      return { success: true, roster };
    } else {
      logError('Lấy roster thất bại');
      return { success: false, roster: [] };
    }
  } catch (error) {
    logError(`Get roster error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return { success: false, roster: [] };
  }
}

/**
 * TEST 5: Giảng viên điểm danh
 */
async function recordAttendance(roster) {
  logSection('TEST 5: GIẢNG VIÊN ĐIỂM DANH');
  
  try {
    if (!roster || roster.length === 0) {
      logWarning('Roster rỗng, không thể điểm danh');
      return false;
    }
    
    // Tạo dữ liệu điểm danh (80% present, 10% absent, 10% late)
    const attendanceData = roster.map((student, idx) => {
      let status;
      const rand = idx % 10;
      if (rand < 8) status = 'present';
      else if (rand === 8) status = 'absent';
      else status = 'late';
      
      return {
        student_id: student.student_id,
        status: status,
        note: status === 'absent' ? 'Vắng không phép' : (status === 'late' ? 'Đi muộn 10 phút' : '')
      };
    });
    
    logStep(1, `Điểm danh cho ${attendanceData.length} sinh viên`);
    logData('Attendance Stats', {
      total: attendanceData.length,
      present: attendanceData.filter(a => a.status === 'present').length,
      absent: attendanceData.filter(a => a.status === 'absent').length,
      late: attendanceData.filter(a => a.status === 'late').length
    });
    
    logStep(2, 'Gọi API record attendance');
    
    const response = await axios.post(
      `${BASE_URL}/api/instructors/attendance`,
      {
        schedule_id: testData.scheduleId,
        date: testData.testDate,
        students: attendanceData
      },
      {
        headers: {
          'Authorization': `Bearer ${testData.instructorToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success) {
      logSuccess('Điểm danh thành công');
      logData('Result', {
        total_recorded: response.data.data.total_recorded,
        statistics: response.data.data.statistics
      });
      return true;
    } else {
      logError('Điểm danh thất bại');
      logData('Error', response.data);
      return false;
    }
  } catch (error) {
    logError(`Record attendance error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
      logData('Error Stack', error.response.data.error);
    }
    return false;
  }
}

/**
 * TEST 6: Sinh viên xem điểm danh của mình
 */
async function getStudentAttendance() {
  logSection('TEST 6: SINH VIÊN XEM ĐIỂM DANH CỦA MÌNH');
  
  try {
    logStep(1, 'Gọi API lấy điểm danh của sinh viên');
    
    const response = await axios.get(`${BASE_URL}/api/students/attendance`, {
      headers: {
        'Authorization': `Bearer ${testData.studentToken}`
      }
    });

    if (response.data.success) {
      const data = response.data.data;
      
      logSuccess('Lấy dữ liệu điểm danh thành công');
      logData('Attendance Statistics', {
        total_sessions: data.statistics.totalSessions,
        present: data.statistics.presentCount,
        absent: data.statistics.absentCount,
        late: data.statistics.lateCount,
        excused: data.statistics.excusedCount,
        attendance_rate: data.statistics.overallAttendanceRate + '%'
      });
      
      // Hiển thị chi tiết từng môn học
      if (data.courses && data.courses.length > 0) {
        log('\n📚 Chi tiết điểm danh theo môn học:', COLORS.CYAN);
        data.courses.forEach((course, idx) => {
          console.log(`\n  ${idx + 1}. ${course.courseCode} - ${course.courseName}`);
          console.log(`     Total Classes: ${course.totalClasses}`);
          console.log(`     Present: ${course.present}, Absent: ${course.absent}, Late: ${course.late}`);
          console.log(`     Attendance Rate: ${course.attendanceRate}%`);
        });
      }
      
      return { success: true, data };
    } else {
      logError('Lấy dữ liệu điểm danh thất bại');
      return { success: false, data: null };
    }
  } catch (error) {
    logError(`Get student attendance error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return { success: false, data: null };
  }
}

/**
 * TEST 7: Kiểm tra dữ liệu trong database (2 bảng)
 */
async function checkDatabaseConsistency() {
  logSection('TEST 7: KIỂM TRA TÍNH NHẤT QUÁN DỮ LIỆU TRONG DATABASE');
  
  try {
    logStep(1, 'Truy vấn bảng attendance (legacy)');
    
    const [attendanceRows] = await sequelize.query(`
      SELECT 
        id, student_id, schedule_id, date, status, notes,
        created_at, updated_at
      FROM attendance
      WHERE schedule_id = :scheduleId
        AND date = :date
      ORDER BY student_id
    `, {
      replacements: {
        scheduleId: testData.scheduleId,
        date: testData.testDate
      }
    });
    
    logData('Bảng attendance (legacy)', {
      table: 'attendance',
      count: attendanceRows.length,
      schedule_id: testData.scheduleId,
      date: testData.testDate
    });
    
    if (attendanceRows.length > 0) {
      log('\n📋 Mẫu 3 records đầu tiên từ bảng attendance:', COLORS.CYAN);
      attendanceRows.slice(0, 3).forEach((row, idx) => {
        console.log(`  ${idx + 1}. ID: ${row.id}, Student: ${row.student_id}, Status: ${row.status}`);
        console.log(`     Date: ${row.date}, Notes: ${row.notes || 'N/A'}`);
        console.log(`     Created: ${row.created_at}`);
      });
    }
    
    logStep(2, 'Truy vấn bảng attendance_records (new)');
    
    const [recordRows] = await sequelize.query(`
      SELECT 
        id, student_id, course_id, schedule_id, attendance_date, 
        status, notes, semester, year,
        created_at, updated_at
      FROM attendance_records
      WHERE course_id = :courseId
        AND attendance_date = :date
      ORDER BY student_id
    `, {
      replacements: {
        courseId: testData.courseId,
        date: testData.testDate
      }
    });
    
    logData('Bảng attendance_records (new)', {
      table: 'attendance_records',
      count: recordRows.length,
      course_id: testData.courseId,
      attendance_date: testData.testDate
    });
    
    if (recordRows.length > 0) {
      log('\n📋 Mẫu 3 records đầu tiên từ bảng attendance_records:', COLORS.CYAN);
      recordRows.slice(0, 3).forEach((row, idx) => {
        console.log(`  ${idx + 1}. ID: ${row.id}, Student: ${row.student_id}, Status: ${row.status}`);
        console.log(`     Course: ${row.course_id}, Schedule: ${row.schedule_id}`);
        console.log(`     Date: ${row.attendance_date}, Semester: ${row.semester}, Year: ${row.year}`);
        console.log(`     Notes: ${row.notes || 'N/A'}`);
        console.log(`     Created: ${row.created_at}`);
      });
    }
    
    // So sánh dữ liệu giữa 2 bảng
    logStep(3, 'So sánh dữ liệu giữa 2 bảng');
    
    log('\n🔍 Phân tích sự khác biệt:', COLORS.YELLOW);
    console.log(`  - Attendance (legacy): ${attendanceRows.length} records`);
    console.log(`  - Attendance_records (new): ${recordRows.length} records`);
    
    if (attendanceRows.length !== recordRows.length) {
      logWarning(`Số lượng records không khớp! Chênh lệch: ${Math.abs(attendanceRows.length - recordRows.length)}`);
    } else {
      logSuccess('Số lượng records khớp nhau');
    }
    
    // Kiểm tra từng student_id
    const attendanceStudentIds = new Set(attendanceRows.map(r => r.student_id));
    const recordStudentIds = new Set(recordRows.map(r => r.student_id));
    
    const missingInRecords = [...attendanceStudentIds].filter(id => !recordStudentIds.has(id));
    const missingInAttendance = [...recordStudentIds].filter(id => !attendanceStudentIds.has(id));
    
    if (missingInRecords.length > 0) {
      logWarning(`Có ${missingInRecords.length} sinh viên có trong attendance nhưng không có trong attendance_records`);
      console.log('  Student IDs:', missingInRecords);
    }
    
    if (missingInAttendance.length > 0) {
      logWarning(`Có ${missingInAttendance.length} sinh viên có trong attendance_records nhưng không có trong attendance`);
      console.log('  Student IDs:', missingInAttendance);
    }
    
    // So sánh status của từng sinh viên
    let statusMismatch = 0;
    attendanceRows.forEach(aRow => {
      const rRow = recordRows.find(r => r.student_id === aRow.student_id);
      if (rRow && aRow.status !== rRow.status) {
        statusMismatch++;
        logWarning(`Student ${aRow.student_id}: attendance.status='${aRow.status}' != attendance_records.status='${rRow.status}'`);
      }
    });
    
    if (statusMismatch === 0 && attendanceRows.length > 0 && recordRows.length > 0) {
      logSuccess('Tất cả status khớp nhau giữa 2 bảng');
    } else if (statusMismatch > 0) {
      logWarning(`Có ${statusMismatch} sinh viên có status không khớp giữa 2 bảng`);
    }
    
    return {
      success: true,
      attendanceCount: attendanceRows.length,
      recordsCount: recordRows.length,
      missingInRecords,
      missingInAttendance,
      statusMismatch
    };
    
  } catch (error) {
    logError(`Database consistency check error: ${error.message}`);
    console.error(error);
    return { success: false };
  }
}

/**
 * TEST 8: Test cập nhật điểm danh (update)
 */
async function testUpdateAttendance(roster) {
  logSection('TEST 8: TEST CẬP NHẬT ĐIỂM DANH');
  
  try {
    if (!roster || roster.length === 0) {
      logWarning('Roster rỗng, không thể test update');
      return false;
    }
    
    // Lấy 5 sinh viên đầu tiên và thay đổi status
    const updateData = roster.slice(0, 5).map((student, idx) => {
      // Thay đổi status ngược lại
      let newStatus;
      if (student.status === 'present') newStatus = 'absent';
      else if (student.status === 'absent') newStatus = 'present';
      else newStatus = 'late';
      
      return {
        student_id: student.student_id,
        status: newStatus,
        note: `Updated - ${newStatus}`
      };
    });
    
    logStep(1, `Cập nhật điểm danh cho ${updateData.length} sinh viên`);
    logData('Update Data', updateData);
    
    logStep(2, 'Gọi API để cập nhật (gọi lại recordAttendance với dữ liệu mới)');
    
    const response = await axios.post(
      `${BASE_URL}/api/instructors/attendance`,
      {
        schedule_id: testData.scheduleId,
        date: testData.testDate,
        students: updateData
      },
      {
        headers: {
          'Authorization': `Bearer ${testData.instructorToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success) {
      logSuccess('Cập nhật điểm danh thành công');
      logData('Update Result', response.data.data);
      
      // Kiểm tra lại dữ liệu sau khi update
      logStep(3, 'Kiểm tra dữ liệu sau khi update');
      
      const [updatedRows] = await sequelize.query(`
        SELECT student_id, status, notes, updated_at
        FROM attendance
        WHERE schedule_id = :scheduleId
          AND date = :date
          AND student_id IN (:studentIds)
        ORDER BY student_id
      `, {
        replacements: {
          scheduleId: testData.scheduleId,
          date: testData.testDate,
          studentIds: updateData.map(u => u.student_id)
        }
      });
      
      log('\n📊 Dữ liệu sau khi update (bảng attendance):', COLORS.CYAN);
      updatedRows.forEach((row, idx) => {
        const expectedStatus = updateData.find(u => u.student_id === row.student_id)?.status;
        const match = row.status === expectedStatus ? '✓' : '✗';
        console.log(`  ${idx + 1}. Student ${row.student_id}: ${row.status} ${match}`);
        console.log(`     Expected: ${expectedStatus}`);
        console.log(`     Updated at: ${row.updated_at}`);
      });
      
      // Kiểm tra attendance_records
      const [updatedRecords] = await sequelize.query(`
        SELECT student_id, status, notes, updated_at
        FROM attendance_records
        WHERE course_id = :courseId
          AND attendance_date = :date
          AND student_id IN (:studentIds)
        ORDER BY student_id
      `, {
        replacements: {
          courseId: testData.courseId,
          date: testData.testDate,
          studentIds: updateData.map(u => u.student_id)
        }
      });
      
      log('\n📊 Dữ liệu sau khi update (bảng attendance_records):', COLORS.CYAN);
      updatedRecords.forEach((row, idx) => {
        const expectedStatus = updateData.find(u => u.student_id === row.student_id)?.status;
        const match = row.status === expectedStatus ? '✓' : '✗';
        console.log(`  ${idx + 1}. Student ${row.student_id}: ${row.status} ${match}`);
        console.log(`     Expected: ${expectedStatus}`);
        console.log(`     Updated at: ${row.updated_at}`);
      });
      
      return true;
    } else {
      logError('Cập nhật điểm danh thất bại');
      return false;
    }
  } catch (error) {
    logError(`Update attendance error: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

/**
 * TEST 9: Test điểm danh nhiều ngày khác nhau
 */
async function testMultipleDates() {
  logSection('TEST 9: TEST ĐIỂM DANH NHIỀU NGÀY KHÁC NHAU');
  
  try {
    const dates = ['2025-01-16', '2025-01-17', '2025-01-18'];
    const results = [];
    
    for (const date of dates) {
      logStep(`Date ${date}`, `Điểm danh cho ngày ${date}`);
      
      testData.testDate = date;
      
      // Lấy roster
      const rosterResult = await getAttendanceRoster();
      if (!rosterResult.success) {
        logWarning(`Không lấy được roster cho ngày ${date}`);
        continue;
      }
      
      // Điểm danh
      const recordResult = await recordAttendance(rosterResult.roster);
      results.push({
        date,
        success: recordResult
      });
      
      // Đợi 1 giây giữa các request
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    logSuccess('Hoàn thành test điểm danh nhiều ngày');
    logData('Results', results);
    
    return true;
  } catch (error) {
    logError(`Multiple dates test error: ${error.message}`);
    return false;
  }
}

/**
 * MAIN TEST RUNNER
 */
async function runAllTests() {
  log('\n' + '█'.repeat(80), COLORS.BRIGHT + COLORS.CYAN);
  log('█' + ' '.repeat(78) + '█', COLORS.BRIGHT + COLORS.CYAN);
  log('█' + '  TEST CHI TIẾT CHỨC NĂNG ĐIỂM DANH GIẢNG VIÊN & SINH VIÊN'.padEnd(78) + ' █', COLORS.BRIGHT + COLORS.CYAN);
  log('█' + ' '.repeat(78) + '█', COLORS.BRIGHT + COLORS.CYAN);
  log('█'.repeat(80) + '\n', COLORS.BRIGHT + COLORS.CYAN);
  
  const startTime = Date.now();
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };
  
  try {
    // Test 1: Login giảng viên
    const test1 = await loginInstructor();
    results.tests.push({ name: 'Login Giảng Viên', passed: test1 });
    test1 ? results.passed++ : results.failed++;
    
    if (!test1) {
      logError('Không thể tiếp tục test do không đăng nhập được');
      return;
    }
    
    // Test 2: Login sinh viên
    const test2 = await loginStudent();
    results.tests.push({ name: 'Login Sinh Viên', passed: test2 });
    test2 ? results.passed++ : results.failed++;
    
    // Test 3: Lấy schedules
    const test3 = await getInstructorSchedules();
    results.tests.push({ name: 'Get Instructor Schedules', passed: test3 });
    test3 ? results.passed++ : results.failed++;
    
    if (!test3) {
      logError('Không thể tiếp tục test do không có lớp học');
      return;
    }
    
    // Test 4: Lấy roster
    const rosterResult = await getAttendanceRoster();
    results.tests.push({ name: 'Get Attendance Roster', passed: rosterResult.success });
    rosterResult.success ? results.passed++ : results.failed++;
    
    // Test 5: Điểm danh
    const test5 = await recordAttendance(rosterResult.roster);
    results.tests.push({ name: 'Record Attendance', passed: test5 });
    test5 ? results.passed++ : results.failed++;
    
    // Test 6: Sinh viên xem điểm danh
    const test6 = await getStudentAttendance();
    results.tests.push({ name: 'Student View Attendance', passed: test6.success });
    test6.success ? results.passed++ : results.failed++;
    
    // Test 7: Kiểm tra database consistency
    const test7 = await checkDatabaseConsistency();
    results.tests.push({ name: 'Database Consistency Check', passed: test7.success });
    test7.success ? results.passed++ : results.failed++;
    
    // Test 8: Test update
    const test8 = await testUpdateAttendance(rosterResult.roster);
    results.tests.push({ name: 'Update Attendance', passed: test8 });
    test8 ? results.passed++ : results.failed++;
    
    // Test 9: Test nhiều ngày
    const test9 = await testMultipleDates();
    results.tests.push({ name: 'Multiple Dates Test', passed: test9 });
    test9 ? results.passed++ : results.failed++;
    
  } catch (error) {
    logError(`Test runner error: ${error.message}`);
    console.error(error);
  } finally {
    await sequelize.close();
  }
  
  // Summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  logSection('KẾT QUẢ TỔNG HỢP');
  
  log('\n📊 Chi tiết từng test:', COLORS.CYAN);
  results.tests.forEach((test, idx) => {
    const status = test.passed ? '✅ PASSED' : '❌ FAILED';
    const color = test.passed ? COLORS.GREEN : COLORS.RED;
    log(`  ${idx + 1}. ${test.name.padEnd(35)} ${status}`, color);
  });
  
  console.log('\n' + '─'.repeat(80));
  log(`\n  Tổng số tests: ${results.passed + results.failed}`, COLORS.BRIGHT);
  logSuccess(`Passed: ${results.passed}`);
  logError(`Failed: ${results.failed}`);
  log(`  Thời gian: ${duration}s`, COLORS.CYAN);
  console.log('\n' + '═'.repeat(80) + '\n');
  
  if (results.failed === 0) {
    log('🎉 TẤT CẢ TESTS ĐỀU PASSED! 🎉', COLORS.BRIGHT + COLORS.GREEN);
  } else {
    log('⚠️  CÓ TESTS BỊ FAILED - VUI LÒNG KIỂM TRA LẠI ⚠️', COLORS.BRIGHT + COLORS.RED);
  }
  
  console.log('\n');
}

// Run tests
if (require.main === module) {
  runAllTests().catch(error => {
    logError('Fatal error:');
    console.error(error);
    process.exit(1);
  });
}

module.exports = { runAllTests };
