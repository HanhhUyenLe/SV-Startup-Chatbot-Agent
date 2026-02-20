/**
 * ============================================================================
 * TEST HOÀN CHỈNH CHỨC NĂNG ĐIỂM DANH GIẢNG VIÊN
 * ============================================================================
 * 
 * MÔ TẢ:
 * File test này kiểm tra toàn bộ quy trình điểm danh của giảng viên,
 * bao gồm việc lưu điểm danh và kiểm tra dữ liệu được cập nhật chính xác
 * trong cả 2 bảng: attendance (OLD) và attendance_records (NEW)
 * 
 * MỤC ĐÍCH:
 * 1. Đảm bảo khi giảng viên điểm danh, dữ liệu được lưu đúng
 * 2. Kiểm tra dữ liệu sinh viên được cập nhật chính xác
 * 3. Kiểm tra thống kê điểm danh của giảng viên được cập nhật
 * 4. Tìm lỗi không đồng bộ giữa 2 bảng attendance và attendance_records
 * 5. Dễ dàng debug khi có lỗi xảy ra
 * 
 * CẤU TRÚC TEST:
 * - TEST 1: Setup - Login giảng viên và sinh viên
 * - TEST 2: Lấy danh sách lớp và roster điểm danh
 * - TEST 3: Giảng viên điểm danh (CREATE)
 * - TEST 4: Kiểm tra dữ liệu sinh viên sau khi điểm danh
 * - TEST 5: Kiểm tra thống kê giảng viên sau khi điểm danh
 * - TEST 6: So sánh dữ liệu giữa 2 bảng (attendance vs attendance_records)
 * - TEST 7: Cập nhật điểm danh (UPDATE)
 * - TEST 8: Kiểm tra lại dữ liệu sau khi update
 * - TEST 9: Cleanup - Xóa dữ liệu test
 * 
 * LÝ DO CẦN TEST KỸ:
 * - Hệ thống có 2 bảng lưu điểm danh (attendance và attendance_records)
 * - attendance table: Sử dụng schedule_id + date
 * - attendance_records table: Sử dụng course_id + attendance_date + semester/year
 * - Cần đảm bảo dữ liệu đồng bộ giữa 2 bảng
 * - Tránh việc ghi nhầm course_id = schedule_id (bug đã từng xảy ra)
 * - Đảm bảo thống kê của giảng viên và sinh viên nhất quán
 */

const axios = require('axios');
const { sequelize } = require('./src/config/database');
const { Attendance, AttendanceRecord, Student, Instructor, Enrollment } = require('./src/models');

// ============================================================================
// CONFIGURATION
// ============================================================================
const BASE_URL = 'http://localhost:3000';
const TEST_CONFIG = {
  instructor: {
    email: 'gv.le@ntt.edu.vn',
    password: '123456'
  },
  student: {
    email: 'vu@gmail.com',
    password: '123123'
  }
};

// ============================================================================
// COLOR UTILITIES
// ============================================================================
const COLORS = {
  RESET: '\x1b[0m',
  BRIGHT: '\x1b[1m',
  DIM: '\x1b[2m',
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  CYAN: '\x1b[36m',
  MAGENTA: '\x1b[35m',
  WHITE: '\x1b[37m'
};

function log(message, color = COLORS.RESET) {
  console.log(`${color}${message}${COLORS.RESET}`);
}

function logSection(title) {
  console.log('\n' + '━'.repeat(100));
  log(`  ${title}`, COLORS.BRIGHT + COLORS.CYAN);
  console.log('━'.repeat(100) + '\n');
}

function logSubSection(title) {
  console.log('\n' + '─'.repeat(80));
  log(`  ${title}`, COLORS.BLUE);
  console.log('─'.repeat(80));
}

function logStep(step, message) {
  log(`\n[STEP ${step}] ${message}`, COLORS.BRIGHT + COLORS.BLUE);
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

function logInfo(message) {
  log(`ℹ️  ${message}`, COLORS.CYAN);
}

function logData(label, data, color = COLORS.MAGENTA) {
  log(`📊 ${label}:`, color);
  console.log(JSON.stringify(data, null, 2));
}

function logReason(reason) {
  log(`💡 LÝ DO: ${reason}`, COLORS.YELLOW + COLORS.DIM);
}

// ============================================================================
// GLOBAL TEST DATA
// ============================================================================
const testData = {
  instructorToken: null,
  studentToken: null,
  instructorId: null,
  studentId: null,
  scheduleId: null,
  courseId: null,
  testDate: null,
  semester: null,
  academicYear: null,
  attendanceRecords: [],
  studentList: []
};

// ============================================================================
// TEST 1: SETUP - LOGIN
// ============================================================================
async function loginInstructor() {
  logSection('TEST 1A: LOGIN GIẢNG VIÊN');
  
  try {
    logReason('Cần token để gọi các API điểm danh của giảng viên');
    
    logStep(1, 'Gửi request đăng nhập');
    const response = await axios.post(`${BASE_URL}/api/auth/login`, TEST_CONFIG.instructor);
    
    if (response.data.success && response.data.data.token) {
      testData.instructorToken = response.data.data.token;
      testData.instructorId = response.data.data.user.instructor_id;
      
      logSuccess('Đăng nhập giảng viên thành công');
      logInfo(`Token: ${testData.instructorToken.substring(0, 20)}...`);
      logInfo(`Instructor ID: ${testData.instructorId}`);
      return true;
    } else {
      logError('Đăng nhập thất bại - Response không đúng format');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Đăng nhập giảng viên thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

async function loginStudent() {
  logSection('TEST 1B: LOGIN SINH VIÊN');
  
  try {
    logReason('Cần token để xem dữ liệu điểm danh từ góc nhìn sinh viên');
    
    logStep(1, 'Gửi request đăng nhập');
    const response = await axios.post(`${BASE_URL}/api/auth/login`, TEST_CONFIG.student);
    
    if (response.data.success && response.data.data.token) {
      testData.studentToken = response.data.data.token;
      testData.studentId = response.data.data.user.student_id;
      
      logSuccess('Đăng nhập sinh viên thành công');
      logInfo(`Token: ${testData.studentToken.substring(0, 20)}...`);
      logInfo(`Student ID: ${testData.studentId}`);
      return true;
    } else {
      logError('Đăng nhập thất bại - Response không đúng format');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Đăng nhập sinh viên thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

// ============================================================================
// TEST 2: LẤY DANH SÁCH LỚP VÀ ROSTER ĐIỂM DANH
// ============================================================================
async function getInstructorSchedules() {
  logSection('TEST 2A: LẤY DANH SÁCH LỚP CỦA GIẢNG VIÊN');
  
  try {
    logReason('Cần schedule_id để điểm danh cho lớp cụ thể');
    
    logStep(1, 'Gọi API lấy danh sách lớp');
    const response = await axios.get(`${BASE_URL}/api/instructor/schedule`, {
      headers: { Authorization: `Bearer ${testData.instructorToken}` }
    });
    
    if (response.data.success && response.data.data) {
      // Tìm lớp từ schedule (API trả về theo ngày)
      let schedule = null;
      if (response.data.data.schedule) {
        // Tìm lớp IT101 (schedule_id 394) hoặc lớp có sinh viên
        for (const day of response.data.data.schedule) {
          if (day.classes && day.classes.length > 0) {
            for (const cls of day.classes) {
              // Ưu tiên lớp IT101 hoặc schedule_id 394
              if (cls.course_code === 'IT101' || cls.id === 394) {
                schedule = cls;
                break;
              }
              // Hoặc lớp có semester và academic_year
              if (!schedule && cls.semester && cls.academic_year) {
                schedule = cls;
              }
            }
            if (schedule) break;
          }
        }
        // Nếu không tìm thấy, lấy lớp đầu tiên
        if (!schedule) {
          for (const day of response.data.data.schedule) {
            if (day.classes && day.classes.length > 0) {
              schedule = day.classes[0];
              break;
            }
          }
        }
      }
      
      if (schedule) {
        testData.scheduleId = schedule.id;
        // Lưu ý: schedule không có course_id, phải query lại sau
        testData.semester = schedule.semester;
        testData.academicYear = schedule.academic_year;
      
        logSuccess(`Tìm thấy lớp học`);
        logInfo(`Schedule ID: ${testData.scheduleId}`);
        logInfo(`Course ID: ${testData.courseId}`);
        logInfo(`Semester: ${testData.semester}, Year: ${testData.academicYear}`);
        logData('Schedule Info', {
          id: schedule.id,
          course_code: schedule.course_code,
          course_name: schedule.course_name,
          semester: schedule.semester,
          academic_year: schedule.academic_year,
          room: schedule.room,
          day_of_week: schedule.day_of_week,
          start_time: schedule.start_time
        });
        return true;
      }
    } else {
      logError('Không tìm thấy lớp nào');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Lấy danh sách lớp thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

async function getAttendanceRoster() {
  logSection('TEST 2B: LẤY ROSTER ĐIỂM DANH');
  
  try {
    logReason('Cần danh sách sinh viên để biết ai cần điểm danh và trạng thái hiện tại');
    
    // Sử dụng ngày cố định để test (ngày có lịch học IT101)
    testData.testDate = '2025-01-15';
    
    logStep(1, `Gọi API lấy roster cho ngày ${testData.testDate}`);
    const response = await axios.get(`${BASE_URL}/api/instructors/attendance/roster`, {
      headers: { Authorization: `Bearer ${testData.instructorToken}` },
      params: {
        schedule_id: testData.scheduleId,
        date: testData.testDate
      }
    });
    
    if (response.data.success) {
      testData.studentList = response.data.data.students || [];
      
      // Lấy courseId từ roster response
      if (response.data.data.schedule && response.data.data.schedule.course) {
        testData.courseId = response.data.data.schedule.course.id;
        logInfo(`Course ID từ roster: ${testData.courseId}`);
      }
      
      // Nếu roster rỗng, lấy sinh viên trực tiếp từ database qua enrollment
      if (testData.studentList.length === 0) {
        logWarning('Roster API trả về 0 sinh viên, thử query trực tiếp từ database...');
        logStep(2, 'Query sinh viên từ enrollment table');
        
        const [students] = await sequelize.query(`
          SELECT DISTINCT
            s.id as student_id,
            s.student_code,
            u.full_name,
            u.email
          FROM enrollments e
          INNER JOIN students s ON e.student_id = s.id
          INNER JOIN users u ON s.user_id = u.id
          WHERE e.course_id = :courseId
          ORDER BY s.student_code
        `, {
          replacements: { courseId: testData.courseId }
        });
        
        testData.studentList = students;
        logInfo(`Tìm thấy ${students.length} sinh viên từ enrollment`);
      }
      
      logSuccess(`Lấy được roster với ${testData.studentList.length} sinh viên`);
      
      if (testData.studentList.length > 0) {
        logSubSection('Chi tiết sinh viên trong roster');
        testData.studentList.slice(0, 3).forEach((student, idx) => {
          console.log(`\n${idx + 1}. ${student.full_name} (${student.student_code})`);
          console.log(`   Student ID: ${student.student_id}`);
          console.log(`   Status: ${student.status || 'Chưa điểm danh'}`);
        });
        if (testData.studentList.length > 3) {
          log(`   ... và ${testData.studentList.length - 3} sinh viên khác`, COLORS.DIM);
        }
      }
      
      return true;
    } else {
      logError('Lấy roster thất bại');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Lấy roster thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

// ============================================================================
// TEST 3: GIẢNG VIÊN ĐIỂM DANH (CREATE)
// ============================================================================
async function recordAttendance() {
  logSection('TEST 3: GIẢNG VIÊN ĐIỂM DANH (CREATE)');
  
  try {
    logReason([
      'Đây là chức năng chính cần test',
      'Khi điểm danh, dữ liệu phải được lưu vào CẢ 2 bảng:',
      '  1. attendance table (schedule_id + date)',
      '  2. attendance_records table (course_id + attendance_date + semester/year)',
      'Cần đảm bảo course_id được lưu đúng, KHÔNG phải schedule_id'
    ].join('\n        '));
    
    if (testData.studentList.length === 0) {
      logWarning('Không có sinh viên để điểm danh');
      return false;
    }
    
    // Tạo dữ liệu điểm danh: 70% present, 15% absent, 10% late, 5% excused
    const students = testData.studentList.map((student, idx) => {
      let status;
      const rand = Math.random();
      if (rand < 0.70) status = 'present';
      else if (rand < 0.85) status = 'absent';
      else if (rand < 0.95) status = 'late';
      else status = 'excused';
      
      return {
        student_id: student.student_id,
        status: status,
        note: status === 'absent' ? 'Test absence' : status === 'late' ? 'Test late' : ''
      };
    });
    
    logStep(1, `Chuẩn bị điểm danh cho ${students.length} sinh viên`);
    
    // Thống kê trước khi gửi
    const statusCount = students.reduce((acc, s) => {
      acc[s.status] = (acc[s.status] || 0) + 1;
      return acc;
    }, {});
    logInfo(`Phân bố: ${JSON.stringify(statusCount)}`);
    
    logStep(2, 'Gửi request điểm danh');
    const attendanceData = {
      schedule_id: testData.scheduleId,
      date: testData.testDate,
      students: students
    };
    
    const response = await axios.post(
      `${BASE_URL}/api/instructor/attendance`,
      attendanceData,
      { headers: { Authorization: `Bearer ${testData.instructorToken}` } }
    );
    
    if (response.data.success) {
      logSuccess('Điểm danh thành công');
      logData('Response', response.data.data);
      
      // Lưu lại để so sánh sau
      testData.attendanceRecords = students;
      
      return true;
    } else {
      logError('Điểm danh thất bại');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Điểm danh thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

// ============================================================================
// TEST 4: KIỂM TRA DỮ LIỆU SINH VIÊN SAU KHI ĐIỂM DANH
// ============================================================================
async function verifyStudentData() {
  logSection('TEST 4: KIỂM TRA DỮ LIỆU SINH VIÊN SAU KHI ĐIỂM DANH');
  
  try {
    logReason([
      'Sinh viên phải thấy được điểm danh của mình',
      'Dữ liệu phải khớp với những gì giảng viên đã điểm danh',
      'API sinh viên query từ attendance_records table'
    ].join('\n        '));
    
    logStep(1, 'Gọi API lấy dữ liệu điểm danh của sinh viên');
    const response = await axios.get(`${BASE_URL}/api/students/attendance`, {
      headers: { Authorization: `Bearer ${testData.studentToken}` },
      params: {
        course_id: testData.courseId,
        semester: testData.semester,
        academic_year: testData.academicYear
      }
    });
    
    if (response.data.success) {
      const records = response.data.data.records || [];
      
      logSuccess(`Lấy được ${records.length} bản ghi điểm danh`);
      
      // Tìm record cho ngày test
      logStep(2, `Tìm bản ghi cho ngày ${testData.testDate}`);
      const todayRecord = records.find(r => r.attendance_date === testData.testDate);
      
      if (todayRecord) {
        logSuccess('Tìm thấy bản ghi điểm danh hôm nay');
        logData('Record hôm nay', todayRecord);
        
        // So sánh với dữ liệu đã điểm danh
        logStep(3, 'So sánh với dữ liệu giảng viên đã điểm danh');
        const expectedRecord = testData.attendanceRecords.find(r => r.student_id === testData.studentId);
        
        if (expectedRecord) {
          if (todayRecord.status === expectedRecord.status) {
            logSuccess(`✓ Status khớp: ${todayRecord.status}`);
          } else {
            logError(`✗ Status KHÔNG khớp! Expected: ${expectedRecord.status}, Got: ${todayRecord.status}`);
            return false;
          }
          
          if (todayRecord.course_id === testData.courseId) {
            logSuccess(`✓ Course ID đúng: ${todayRecord.course_id}`);
          } else {
            logError(`✗ Course ID SAI! Expected: ${testData.courseId}, Got: ${todayRecord.course_id}`);
            logWarning('Có thể đã lưu nhầm schedule_id thay vì course_id!');
            return false;
          }
        } else {
          logWarning('Sinh viên này không có trong danh sách điểm danh');
        }
        
        return true;
      } else {
        logError(`Không tìm thấy bản ghi cho ngày ${testData.testDate}`);
        logData('Tất cả records', records);
        return false;
      }
    } else {
      logError('Lấy dữ liệu điểm danh sinh viên thất bại');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Kiểm tra dữ liệu sinh viên thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

// ============================================================================
// TEST 5: KIỂM TRA THỐNG KÊ GIẢNG VIÊN SAU KHI ĐIỂM DANH
// ============================================================================
async function verifyInstructorStats() {
  logSection('TEST 5: KIỂM TRA THỐNG KÊ GIẢNG VIÊN SAU KHI ĐIỂM DANH');
  
  try {
    logReason([
      'Giảng viên phải thấy được thống kê tổng hợp',
      'Số liệu phải khớp với dữ liệu đã điểm danh',
      'API giảng viên có thể query từ cả 2 bảng attendance và attendance_records'
    ].join('\n        '));
    
    logStep(1, 'Gọi API lấy thống kê điểm danh');
    const response = await axios.get(`${BASE_URL}/api/instructors/attendance/summary/${testData.scheduleId}`, {
      headers: { Authorization: `Bearer ${testData.instructorToken}` }
    });
    
    if (response.data.success) {
      const summary = response.data.data;
      
      logSuccess('Lấy được thống kê điểm danh');
      logData('Summary', summary);
      
      // Tính toán thống kê từ dữ liệu đã điểm danh
      logStep(2, 'So sánh với dữ liệu thực tế đã điểm danh');
      const expectedStats = testData.attendanceRecords.reduce((acc, record) => {
        acc[record.status] = (acc[record.status] || 0) + 1;
        acc.total = (acc.total || 0) + 1;
        return acc;
      }, {});
      
      logInfo('Thống kê mong đợi:');
      logData('Expected Stats', expectedStats);
      
      // Kiểm tra từng số liệu
      let allMatch = true;
      const statusList = ['present', 'absent', 'late', 'excused'];
      
      for (const status of statusList) {
        const expected = expectedStats[status] || 0;
        const actual = summary[status] || summary[`${status}_count`] || 0;
        
        if (expected === actual) {
          logSuccess(`✓ ${status}: ${actual} (khớp)`);
        } else {
          logError(`✗ ${status}: Expected ${expected}, Got ${actual}`);
          allMatch = false;
        }
      }
      
      return allMatch;
    } else {
      logError('Lấy thống kê thất bại');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Kiểm tra thống kê thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

// ============================================================================
// TEST 6: SO SÁNH DỮ LIỆU GIỮA 2 BẢNG
// ============================================================================
async function compareDatabaseTables() {
  logSection('TEST 6: SO SÁNH DỮ LIỆU GIỮA 2 BẢNG ATTENDANCE');
  
  try {
    logReason([
      'ĐÂY LÀ TEST QUAN TRỌNG NHẤT!',
      'Hệ thống có 2 bảng lưu điểm danh:',
      '  1. attendance (OLD): schedule_id + date',
      '  2. attendance_records (NEW): course_id + attendance_date + semester/year',
      'Cần đảm bảo dữ liệu ĐỒNG BỘ giữa 2 bảng',
      'Nếu không đồng bộ, sinh viên và giảng viên sẽ thấy dữ liệu khác nhau'
    ].join('\n        '));
    
    logStep(1, 'Query dữ liệu từ bảng ATTENDANCE (OLD)');
    const [attendanceData] = await sequelize.query(`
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
    
    logInfo(`Tìm thấy ${attendanceData.length} records trong bảng attendance`);
    
    if (attendanceData.length > 0) {
      logSubSection('Mẫu 3 records đầu tiên từ bảng attendance');
      attendanceData.slice(0, 3).forEach((row, idx) => {
        console.log(`  ${idx + 1}. ID: ${row.id}, Student: ${row.student_id}, Status: ${row.status}`);
        console.log(`     Date: ${row.date}, Notes: ${row.notes || 'N/A'}`);
        console.log(`     Created: ${row.created_at}`);
      });
    }
    
    logStep(2, 'Query dữ liệu từ bảng ATTENDANCE_RECORDS (NEW)');
    const [attendanceRecordsData] = await sequelize.query(`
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
    
    logInfo(`Tìm thấy ${attendanceRecordsData.length} records trong bảng attendance_records`);
    
    if (attendanceRecordsData.length > 0) {
      logSubSection('Mẫu 3 records đầu tiên từ bảng attendance_records');
      attendanceRecordsData.slice(0, 3).forEach((row, idx) => {
        console.log(`  ${idx + 1}. ID: ${row.id}, Student: ${row.student_id}, Status: ${row.status}`);
        console.log(`     Course: ${row.course_id}, Schedule: ${row.schedule_id}`);
        console.log(`     Date: ${row.attendance_date}, Semester: ${row.semester}, Year: ${row.year}`);
        console.log(`     Notes: ${row.notes || 'N/A'}`);
        console.log(`     Created: ${row.created_at}`);
      });
    } else {
      logWarning('⚠️  KHÔNG CÓ DỮ LIỆU TRONG BẢNG attendance_records!');
      logWarning('⚠️  Đây là BUG: Dữ liệu chỉ được lưu vào attendance, không lưu vào attendance_records!');
    }
    
    logStep(3, 'So sánh số lượng records');
    if (attendanceData.length !== attendanceRecordsData.length) {
      logError(`SỐ LƯỢNG KHÔNG KHỚP! attendance: ${attendanceData.length}, attendance_records: ${attendanceRecordsData.length}`);
      logWarning('Có thể một trong 2 bảng không được cập nhật khi điểm danh');
      return false;
    } else {
      logSuccess(`✓ Số lượng khớp: ${attendanceData.length} records`);
    }
    
    logStep(4, 'So sánh chi tiết từng record');
    let mismatchCount = 0;
    
    for (const record of testData.attendanceRecords) {
      const studentId = record.student_id;
      const expectedStatus = record.status;
      
      // Tìm trong attendance table
      const attRecord = attendanceData.find(r => r.student_id === studentId);
      // Tìm trong attendance_records table
      const attRecordRecord = attendanceRecordsData.find(r => r.student_id === studentId);
      
      console.log(`\n  Student ID ${studentId}:`);
      
      // Kiểm tra attendance table
      if (attRecord) {
        if (attRecord.status === expectedStatus) {
          logSuccess(`    ✓ attendance table: ${attRecord.status}`);
        } else {
          logError(`    ✗ attendance table: Expected ${expectedStatus}, Got ${attRecord.status}`);
          mismatchCount++;
        }
        
        // Kiểm tra schedule_id
        if (attRecord.schedule_id === testData.scheduleId) {
          logSuccess(`    ✓ schedule_id đúng: ${attRecord.schedule_id}`);
        } else {
          logError(`    ✗ schedule_id SAI: Expected ${testData.scheduleId}, Got ${attRecord.schedule_id}`);
          mismatchCount++;
        }
      } else {
        logError(`    ✗ KHÔNG tìm thấy trong attendance table`);
        mismatchCount++;
      }
      
      // Kiểm tra attendance_records table
      if (attRecordRecord) {
        if (attRecordRecord.status === expectedStatus) {
          logSuccess(`    ✓ attendance_records table: ${attRecordRecord.status}`);
        } else {
          logError(`    ✗ attendance_records table: Expected ${expectedStatus}, Got ${attRecordRecord.status}`);
          mismatchCount++;
        }
        
        // Kiểm tra course_id - ĐÂY LÀ CHỖ HAY BỊ LỖI
        if (attRecordRecord.course_id === testData.courseId) {
          logSuccess(`    ✓ course_id đúng: ${attRecordRecord.course_id}`);
        } else {
          logError(`    ✗ course_id SAI: Expected ${testData.courseId}, Got ${attRecordRecord.course_id}`);
          if (attRecordRecord.course_id === testData.scheduleId) {
            logWarning(`    ⚠️  ĐÃ LƯU NHẦMschedule_id (${testData.scheduleId}) VÀO course_id!`);
            logWarning(`    ⚠️  BUG NÀY ĐÃ XẢY RA TRƯỚC ĐÂY - CẦN FIX URGENT!`);
          }
          mismatchCount++;
        }
        
        // Kiểm tra semester và year (nếu có)
        if (testData.semester) {
          if (attRecordRecord.semester === testData.semester) {
            logSuccess(`    ✓ semester đúng: ${attRecordRecord.semester}`);
          } else {
            logError(`    ✗ semester SAI: Expected ${testData.semester}, Got ${attRecordRecord.semester}`);
            mismatchCount++;
          }
        }
        
        if (testData.academicYear) {
          if (attRecordRecord.year === testData.academicYear) {
            logSuccess(`    ✓ year đúng: ${attRecordRecord.year}`);
          } else {
            logError(`    ✗ year SAI: Expected ${testData.academicYear}, Got ${attRecordRecord.year}`);
            mismatchCount++;
          }
        }
      } else {
        logError(`    ✗ KHÔNG tìm thấy trong attendance_records table`);
        mismatchCount++;
      }
      
      // So sánh status giữa 2 bảng
      if (attRecord && attRecordRecord) {
        if (attRecord.status === attRecordRecord.status) {
          logSuccess(`    ✓ Status giữa 2 bảng khớp: ${attRecord.status}`);
        } else {
          logError(`    ✗ Status giữa 2 bảng KHÔNG khớp!`);
          logError(`      attendance: ${attRecord.status}`);
          logError(`      attendance_records: ${attRecordRecord.status}`);
          mismatchCount++;
        }
      }
    }
    
    logStep(5, 'Tổng kết so sánh');
    if (mismatchCount === 0) {
      logSuccess('✓✓✓ TẤT CẢ DỮ LIỆU ĐỒNG BỘ HOÀN HẢO!');
      return true;
    } else {
      logError(`✗✗✗ CÓ ${mismatchCount} LỖI KHÔNG ĐỒNG BỘ!`);
      logWarning('Cần kiểm tra lại logic lưu điểm danh trong controller');
      return false;
    }
  } catch (error) {
    logError(`So sánh dữ liệu thất bại: ${error.message}`);
    console.error(error);
    return false;
  }
}

// ============================================================================
// TEST 7: CẬP NHẬT ĐIỂM DANH (UPDATE)
// ============================================================================
async function updateAttendance() {
  logSection('TEST 7: CẬP NHẬT ĐIỂM DANH (UPDATE)');
  
  try {
    logReason([
      'Giảng viên có thể sửa lại điểm danh đã lưu',
      'Khi update, cả 2 bảng phải được cập nhật',
      'Test này kiểm tra chức năng UPDATE hoạt động đúng'
    ].join('\n        '));
    
    if (testData.studentList.length === 0) {
      logWarning('Không có sinh viên để update điểm danh');
      return false;
    }
    
    logStep(1, 'Chọn sinh viên để update điểm danh');
    // Lấy 3 sinh viên đầu tiên và đổi status
    const studentsToUpdate = testData.attendanceRecords.slice(0, 3).map(record => {
      let newStatus;
      if (record.status === 'present') newStatus = 'late';
      else if (record.status === 'absent') newStatus = 'excused';
      else if (record.status === 'late') newStatus = 'present';
      else newStatus = 'absent';
      
      return {
        student_id: record.student_id,
        status: newStatus,
        note: `Updated from ${record.status} to ${newStatus}`
      };
    });
    
    logInfo(`Sẽ update ${studentsToUpdate.length} sinh viên:`);
    studentsToUpdate.forEach((s, idx) => {
      const oldRecord = testData.attendanceRecords.find(r => r.student_id === s.student_id);
      console.log(`  ${idx + 1}. Student ${s.student_id}: ${oldRecord.status} → ${s.status}`);
    });
    
    logStep(2, 'Gửi request update điểm danh');
    const updateData = {
      schedule_id: testData.scheduleId,
      date: testData.testDate,
      students: studentsToUpdate
    };
    
    const response = await axios.post(
      `${BASE_URL}/api/instructor/attendance`,
      updateData,
      { headers: { Authorization: `Bearer ${testData.instructorToken}` } }
    );
    
    if (response.data.success) {
      logSuccess('Update điểm danh thành công');
      logData('Response', response.data.data);
      
      // Cập nhật testData để so sánh sau
      studentsToUpdate.forEach(updatedStudent => {
        const idx = testData.attendanceRecords.findIndex(r => r.student_id === updatedStudent.student_id);
        if (idx !== -1) {
          testData.attendanceRecords[idx] = updatedStudent;
        }
      });
      
      return true;
    } else {
      logError('Update điểm danh thất bại');
      logData('Response', response.data);
      return false;
    }
  } catch (error) {
    logError(`Update điểm danh thất bại: ${error.message}`);
    if (error.response) {
      logData('Error Response', error.response.data);
    }
    return false;
  }
}

// ============================================================================
// TEST 8: KIỂM TRA LẠI DỮ LIỆU SAU KHI UPDATE
// ============================================================================
async function verifyAfterUpdate() {
  logSection('TEST 8: KIỂM TRA LẠI DỮ LIỆU SAU KHI UPDATE');
  
  try {
    logReason('Đảm bảo update thành công và dữ liệu vẫn đồng bộ giữa 2 bảng');
    
    // Gọi lại test so sánh dữ liệu
    return await compareDatabaseTables();
  } catch (error) {
    logError(`Kiểm tra sau update thất bại: ${error.message}`);
    console.error(error);
    return false;
  }
}

// ============================================================================
// TEST 9: CLEANUP (OPTIONAL)
// ============================================================================
async function cleanup() {
  logSection('TEST 9: CLEANUP - XÓA DỮ LIỆU TEST');
  
  try {
    logReason('Xóa dữ liệu test để không ảnh hưởng đến các test khác');
    logWarning('Bỏ qua bước này nếu muốn giữ dữ liệu để kiểm tra thủ công');
    
    // Uncomment để xóa dữ liệu test
    /*
    logStep(1, 'Xóa dữ liệu từ bảng attendance');
    await Attendance.destroy({
      where: {
        schedule_id: testData.scheduleId,
        date: testData.testDate
      }
    });
    
    logStep(2, 'Xóa dữ liệu từ bảng attendance_records');
    await AttendanceRecord.destroy({
      where: {
        course_id: testData.courseId,
        attendance_date: testData.testDate
      }
    });
    
    logSuccess('Cleanup hoàn tất');
    */
    
    logInfo('Cleanup bị bỏ qua - dữ liệu test được giữ lại');
    return true;
  } catch (error) {
    logError(`Cleanup thất bại: ${error.message}`);
    console.error(error);
    return false;
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================
async function runAllTests() {
  console.log('\n');
  log('╔═══════════════════════════════════════════════════════════════════════════════╗', COLORS.BRIGHT + COLORS.CYAN);
  log('║                                                                               ║', COLORS.BRIGHT + COLORS.CYAN);
  log('║              TEST HOÀN CHỈNH CHỨC NĂNG ĐIỂM DANH GIẢNG VIÊN                 ║', COLORS.BRIGHT + COLORS.CYAN);
  log('║                                                                               ║', COLORS.BRIGHT + COLORS.CYAN);
  log('╚═══════════════════════════════════════════════════════════════════════════════╝', COLORS.BRIGHT + COLORS.CYAN);
  console.log('\n');
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    tests: []
  };
  
  const tests = [
    { name: 'Login Giảng Viên', fn: loginInstructor },
    { name: 'Login Sinh Viên', fn: loginStudent },
    { name: 'Lấy Danh Sách Lớp', fn: getInstructorSchedules },
    { name: 'Lấy Roster Điểm Danh', fn: getAttendanceRoster },
    { name: 'Điểm Danh (CREATE)', fn: recordAttendance },
    { name: 'Kiểm Tra Dữ Liệu Sinh Viên', fn: verifyStudentData },
    { name: 'Kiểm Tra Thống Kê Giảng Viên', fn: verifyInstructorStats },
    { name: 'So Sánh 2 Bảng Database', fn: compareDatabaseTables },
    { name: 'Cập Nhật Điểm Danh (UPDATE)', fn: updateAttendance },
    { name: 'Kiểm Tra Sau Update', fn: verifyAfterUpdate },
    { name: 'Cleanup', fn: cleanup }
  ];
  
  for (const test of tests) {
    results.total++;
    try {
      const passed = await test.fn();
      if (passed) {
        results.passed++;
        results.tests.push({ name: test.name, status: 'PASS' });
      } else {
        results.failed++;
        results.tests.push({ name: test.name, status: 'FAIL' });
      }
    } catch (error) {
      results.failed++;
      results.tests.push({ name: test.name, status: 'ERROR', error: error.message });
      logError(`Test "${test.name}" gặp lỗi: ${error.message}`);
    }
  }
  
  // ============================================================================
  // FINAL REPORT
  // ============================================================================
  logSection('TỔNG KẾT KẾT QUẢ TEST');
  
  console.log('\n');
  log('╔═══════════════════════════════════════════════════════════════════════════════╗', COLORS.BRIGHT);
  log('║                            KẾT QUẢ CHI TIẾT                                  ║', COLORS.BRIGHT);
  log('╠═══════════════════════════════════════════════════════════════════════════════╣', COLORS.BRIGHT);
  
  results.tests.forEach((test, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const status = test.status === 'PASS' 
      ? `${COLORS.GREEN}✓ PASS${COLORS.RESET}` 
      : test.status === 'FAIL'
      ? `${COLORS.RED}✗ FAIL${COLORS.RESET}`
      : `${COLORS.YELLOW}⚠ ERROR${COLORS.RESET}`;
    const name = test.name.padEnd(35);
    console.log(`║  ${num}. ${name} ${status}                              ║`);
  });
  
  log('╠═══════════════════════════════════════════════════════════════════════════════╣', COLORS.BRIGHT);
  
  const passRate = ((results.passed / results.total) * 100).toFixed(1);
  const summary = `TỔNG: ${results.total} | PASS: ${results.passed} | FAIL: ${results.failed} | TỶ LỆ: ${passRate}%`;
  console.log(`║  ${summary.padEnd(77)}║`);
  
  log('╚═══════════════════════════════════════════════════════════════════════════════╝', COLORS.BRIGHT);
  console.log('\n');
  
  if (results.failed === 0) {
    log('🎉 TẤT CẢ TEST ĐỀU PASS! CHỨC NĂNG ĐIỂM DANH HOẠT ĐỘNG HOÀN HẢO!', COLORS.BRIGHT + COLORS.GREEN);
  } else {
    log(`⚠️  CÓ ${results.failed} TEST THẤT BẠI - CẦN KIỂM TRA VÀ FIX!`, COLORS.BRIGHT + COLORS.RED);
  }
  
  console.log('\n');
  
  // Đóng kết nối database
  await sequelize.close();
}

// ============================================================================
// RUN TESTS
// ============================================================================
if (require.main === module) {
  runAllTests().catch(error => {
    logError(`Test runner gặp lỗi: ${error.message}`);
    console.error(error);
    process.exit(1);
  });
}

module.exports = {
  runAllTests,
  loginInstructor,
  loginStudent,
  getInstructorSchedules,
  getAttendanceRoster,
  recordAttendance,
  verifyStudentData,
  verifyInstructorStats,
  compareDatabaseTables,
  updateAttendance,
  verifyAfterUpdate,
  cleanup
};
