#!/usr/bin/env node

/**
 * Automated API Testing Script
 * Tests all Phase 3 endpoints with detailed reporting
 */

const axios = require('axios');
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const BASE_URL = process.env.API_URL || 'http://localhost:3000';
let studentToken = '';
let adminToken = '';

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.bright}${colors.blue}═══ ${msg} ═══${colors.reset}\n`)
};

const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  details: []
};

async function testEndpoint(name, method, endpoint, options = {}) {
  testResults.total++;
  
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: options.headers || {},
      ...options
    };

    const response = await axios(config);
    
    if (response.status >= 200 && response.status < 300) {
      log.success(`${name}: ${response.status} - ${response.data.message || 'OK'}`);
      testResults.passed++;
      testResults.details.push({ name, status: 'PASSED', code: response.status });
      return response.data;
    } else {
      log.warn(`${name}: ${response.status}`);
      testResults.skipped++;
      testResults.details.push({ name, status: 'SKIPPED', code: response.status });
      return null;
    }
  } catch (error) {
    if (error.response) {
      log.error(`${name}: ${error.response.status} - ${error.response.data.message || error.message}`);
      testResults.failed++;
      testResults.details.push({ name, status: 'FAILED', code: error.response.status, error: error.response.data.message });
    } else {
      log.error(`${name}: ${error.message}`);
      testResults.failed++;
      testResults.details.push({ name, status: 'FAILED', error: error.message });
    }
    return null;
  }
}

async function getAuthTokens() {
  log.section('AUTHENTICATION');
  
  // Login as student
  log.info('Logging in as student...');
  try {
    const studentResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'student@ntt.edu.vn',
      password: 'student123'
    });
    
    if (studentResponse.data.success && studentResponse.data.data && studentResponse.data.data.token) {
      studentToken = studentResponse.data.data.token;
      log.success(`Student token obtained: ${studentToken.substring(0, 30)}...`);
      testResults.passed++;
    } else {
      log.error('Student login: Invalid response structure');
      console.log('Response:', JSON.stringify(studentResponse.data, null, 2));
      testResults.failed++;
      studentToken = 'invalid_token';
    }
  } catch (error) {
    log.error(`Student login failed: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
    console.log('Error details:', error.response?.data);
    testResults.failed++;
    studentToken = 'invalid_token';
  }
  
  testResults.total++;

  // Login as admin
  log.info('Logging in as admin...');
  try {
    const adminResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@ntt.edu.vn',
      password: 'admin123'
    });
    
    if (adminResponse.data.success && adminResponse.data.data && adminResponse.data.data.token) {
      adminToken = adminResponse.data.data.token;
      log.success(`Admin token obtained: ${adminToken.substring(0, 30)}...`);
      testResults.passed++;
    } else {
      log.error('Admin login: Invalid response structure');
      console.log('Response:', JSON.stringify(adminResponse.data, null, 2));
      testResults.failed++;
      adminToken = 'invalid_token';
    }
  } catch (error) {
    log.error(`Admin login failed: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
    console.log('Error details:', error.response?.data);
    testResults.failed++;
    adminToken = 'invalid_token';
  }
  
  testResults.total++;
}

async function testStudentPortalEndpoints() {
  log.section('STUDENT PORTAL ENDPOINTS (10)');
  
  const headers = { Authorization: `Bearer ${studentToken}` };

  await testEndpoint('Get Profile', 'GET', '/api/student/profile', { headers });
  
  await testEndpoint('Update Profile', 'PUT', '/api/student/profile', {
    headers,
    data: { phone: '0987654321', address: 'Test address' }
  });

  await testEndpoint('Get Courses', 'GET', '/api/student/courses?semester=1&year=2025', { headers });
  
  await testEndpoint('Get Grades', 'GET', '/api/student/grades?semester=1&year=2025', { headers });
  
  await testEndpoint('Get Schedule', 'GET', '/api/student/schedule?week=1', { headers });
  
  await testEndpoint('Get Attendance', 'GET', '/api/student/attendance?course_id=IT101', { headers });
  
  await testEndpoint('Get Tuition', 'GET', '/api/student/tuition', { headers });
  
  await testEndpoint('Register Courses', 'POST', '/api/student/course-registration', {
    headers,
    data: { semester: 2, year: 2025, course_ids: [10, 11, 12] }
  });
  
  await testEndpoint('Get Notifications', 'GET', '/api/student/notifications?page=1&limit=20', { headers });

  // Note: Upload photo requires multipart/form-data, skipping in automated test
  log.warn('Upload Photo: Skipped (requires file upload)');
  testResults.total++;
  testResults.skipped++;
}

async function testAdminStudentsEndpoints() {
  log.section('ADMIN STUDENTS MANAGEMENT (10)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('List Students', 'GET', '/api/admin/students?page=1&limit=20', { headers });
  
  await testEndpoint('Get Student by ID', 'GET', '/api/admin/students/1', { headers });
  
  const createResult = await testEndpoint('Create Student', 'POST', '/api/admin/students', {
    headers,
    data: {
      student_code: 'SV2025999',
      email: 'teststudent@ntt.edu.vn',
      full_name: 'Test Student',
      major_id: 1,
      enrollment_year: 2025
    }
  });
  
  await testEndpoint('Update Student', 'PUT', '/api/admin/students/1', {
    headers,
    data: { status: 'active', gpa: 3.5 }
  });
  
  await testEndpoint('Batch Update', 'PATCH', '/api/admin/students/batch', {
    headers,
    data: {
      student_ids: [1, 2, 3],
      updates: { status: 'active' }
    }
  });
  
  // Test with valid student IDs that exist in mock data
  await testEndpoint('Batch Delete', 'DELETE', '/api/admin/students/batch', {
    headers,
    data: { student_ids: [999, 1000] }
  });
  
  // Test export with all optional params
  await testEndpoint('Export Students', 'GET', '/api/admin/students/export?format=xlsx&status=active', { headers });
  
  await testEndpoint('Delete Student', 'DELETE', '/api/admin/students/999', { headers });

  // Skipping file upload endpoints
  log.warn('Upload Photo: Skipped (requires file upload)');
  log.warn('Import Excel: Skipped (requires file upload)');
  testResults.total += 2;
  testResults.skipped += 2;
}

async function testAdminFacultiesEndpoints() {
  log.section('ADMIN FACULTIES MANAGEMENT (6)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('List Faculties', 'GET', '/api/admin/faculties?page=1&limit=20', { headers });
  
  await testEndpoint('Get Faculty by ID', 'GET', '/api/admin/faculties/1', { headers });
  
  const createResult = await testEndpoint('Create Faculty', 'POST', '/api/admin/faculties', {
    headers,
    data: {
      name: 'Khoa Test',
      code: 'TEST',
      description: 'Test faculty',
      dean_name: 'Test Dean',
      email: 'test@ntt.edu.vn',
      phone: '0281234567'
    }
  });
  
  await testEndpoint('Update Faculty', 'PUT', '/api/admin/faculties/1', {
    headers,
    data: { dean_name: 'Updated Dean' }
  });
  
  await testEndpoint('Get Faculty Statistics', 'GET', '/api/admin/faculties/1/statistics', { headers });
  
  await testEndpoint('Delete Faculty', 'DELETE', '/api/admin/faculties/999', { headers });
}

async function testAdminMajorsEndpoints() {
  log.section('ADMIN MAJORS MANAGEMENT (6)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('List Majors', 'GET', '/api/admin/majors?page=1&limit=20', { headers });
  
  await testEndpoint('Get Major by ID', 'GET', '/api/admin/majors/1', { headers });
  
  const createResult = await testEndpoint('Create Major', 'POST', '/api/admin/majors', {
    headers,
    data: {
      name: 'Chuyên ngành Test',
      code: 'TEST',
      description: 'Test major',
      faculty_id: 1,
      total_credits: 120,
      duration_years: 4,
      tuition_per_credit: 500000
    }
  });
  
  await testEndpoint('Update Major', 'PUT', '/api/admin/majors/1', {
    headers,
    data: { tuition_per_credit: 550000 }
  });
  
  await testEndpoint('Get Major Statistics', 'GET', '/api/admin/majors/1/statistics', { headers });
  
  await testEndpoint('Delete Major', 'DELETE', '/api/admin/majors/999', { headers });
}

async function testPublicEndpoints() {
  log.section('PUBLIC ENDPOINTS (9)');
  
  await testEndpoint('Get Programs', 'GET', '/api/public/programs?page=1&limit=10');
  await testEndpoint('Get Program by ID', 'GET', '/api/public/programs/1');
  await testEndpoint('Get News', 'GET', '/api/public/news?page=1&limit=10');
  await testEndpoint('Get News by Slug', 'GET', '/api/public/news/tin-tuc-moi-nhat');
  await testEndpoint('Get Faculties', 'GET', '/api/public/faculties');
  await testEndpoint('Get Contact Info', 'GET', '/api/public/contact-info');
  await testEndpoint('Get FAQs', 'GET', '/api/public/faqs');
  await testEndpoint('Get Admission Info', 'GET', '/api/public/admission-info');
  
  await testEndpoint('Submit Contact', 'POST', '/api/public/contact', {
    data: {
      full_name: 'Test User',
      email: 'test@example.com',
      phone: '0987654321',
      subject: 'Test inquiry',
      message: 'This is a test message'
    }
  });
}

async function testAdminInstructorsEndpoints() {
  log.section('ADMIN INSTRUCTORS MANAGEMENT (10)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('List Instructors', 'GET', '/api/admin/instructors?page=1&limit=20', { headers });
  
  await testEndpoint('Batch Update Instructors', 'PATCH', '/api/admin/instructors/batch', {
    headers,
    data: {
      instructor_ids: [1, 2],
      updates: { status: 'active' }
    }
  });
  
  await testEndpoint('Get Instructor by ID', 'GET', '/api/admin/instructors/1', { headers });
  
  await testEndpoint('Get Instructor Courses', 'GET', '/api/admin/instructors/1/courses', { headers });
  
  await testEndpoint('Get Instructor Schedule', 'GET', '/api/admin/instructors/1/schedule', { headers });
  
  await testEndpoint('Get Instructor Statistics', 'GET', '/api/admin/instructors/1/statistics', { headers });
  
  await testEndpoint('Assign Course to Instructor', 'POST', '/api/admin/instructors/1/assign-course', {
    headers,
    data: {
      course_id: 101,
      semester: '2024-1'
    }
  });
  
  const createResult = await testEndpoint('Create Instructor', 'POST', '/api/admin/instructors', {
    headers,
    data: {
      user_id: 10,
      instructor_code: 'GV999',
      department: 'Khoa Công nghệ Thông tin',
      degree: 'master',
      employment_type: 'full-time',
      status: 'active'
    }
  });
  
  await testEndpoint('Update Instructor', 'PUT', '/api/admin/instructors/1', {
    headers,
    data: { 
      office_location: 'Phòng A123',
      phone: '0987654321'
    }
  });
  
  await testEndpoint('Delete Instructor', 'DELETE', '/api/admin/instructors/999', { headers });
}

async function testAdminSchedulesEndpoints() {
  log.section('ADMIN SCHEDULES MANAGEMENT (7)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('List Schedules', 'GET', '/api/admin/schedules?page=1&limit=20', { headers });
  
  await testEndpoint('Check Conflicts', 'GET', '/api/admin/schedules/conflicts?room=A301&day_of_week=monday&start_time=08:00:00&end_time=10:00:00&semester=2024-1', { headers });
  
  await testEndpoint('Bulk Create Schedules', 'POST', '/api/admin/schedules/bulk', {
    headers,
    data: {
      schedules: [
        {
          course_id: 1,
          instructor_id: 1,
          room: 'B201',
          day_of_week: 'tuesday',
          start_time: '13:00:00',
          end_time: '15:00:00',
          semester: '2024-1',
          max_students: 40
        }
      ]
    }
  });
  
  await testEndpoint('Get Schedule by ID', 'GET', '/api/admin/schedules/1', { headers });
  
  await testEndpoint('Create Schedule', 'POST', '/api/admin/schedules', {
    headers,
    data: {
      course_id: 1,
      instructor_id: 1,
      room: 'A101',
      day_of_week: 'monday',
      start_time: '08:00:00',
      end_time: '10:00:00',
      semester: '2024-1',
      max_students: 50
    }
  });
  
  await testEndpoint('Update Schedule', 'PUT', '/api/admin/schedules/1', {
    headers,
    data: { 
      max_students: 45,
      status: 'ongoing'
    }
  });
  
  await testEndpoint('Delete Schedule', 'DELETE', '/api/admin/schedules/999', { headers });
}

async function testAdminAttendanceEndpoints() {
  log.section('ADMIN ATTENDANCE TRACKING (7)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('List Attendance', 'GET', '/api/admin/attendance?page=1&limit=20', { headers });
  
  await testEndpoint('Generate Report', 'GET', '/api/admin/attendance/report?semester=2024-1', { headers });
  
  await testEndpoint('Bulk Record Attendance', 'POST', '/api/admin/attendance/bulk', {
    headers,
    data: {
      schedule_id: 1,
      date: '2024-11-09',
      attendance_list: [
        { student_id: 1, status: 'present' },
        { student_id: 2, status: 'absent', notes: 'Sick leave' }
      ]
    }
  });
  
  await testEndpoint('Get Attendance by Course', 'GET', '/api/admin/attendance/course/1?semester=2024-1', { headers });
  
  await testEndpoint('Get Attendance by Student', 'GET', '/api/admin/attendance/student/1?date_from=2024-01-01&date_to=2024-12-31', { headers });
  
  await testEndpoint('Record Single Attendance', 'POST', '/api/admin/attendance', {
    headers,
    data: {
      schedule_id: 1,
      student_id: 1,
      date: '2024-11-10',
      status: 'present'
    }
  });
  
  await testEndpoint('Update Attendance', 'PUT', '/api/admin/attendance/1', {
    headers,
    data: { 
      status: 'late',
      notes: 'Arrived 15 minutes late'
    }
  });
}

async function testAdminReportsEndpoints() {
  log.section('ADMIN REPORTS & ANALYTICS (9)');
  
  const headers = { Authorization: `Bearer ${adminToken}` };

  await testEndpoint('Get Dashboard Summary', 'GET', '/api/admin/reports/dashboard', { headers });
  
  await testEndpoint('Get Student Performance Report', 'GET', '/api/admin/reports/student-performance?semester=2024-1', { headers });
  
  await testEndpoint('Get Course Performance Report', 'GET', '/api/admin/reports/course-performance?semester=2024-1', { headers });
  
  await testEndpoint('Get Instructor Workload Report', 'GET', '/api/admin/reports/instructor-workload?semester=2024-1', { headers });
  
  await testEndpoint('Get Attendance Summary Report', 'GET', '/api/admin/reports/attendance-summary?date_from=2024-01-01&date_to=2024-12-31', { headers });
  
  await testEndpoint('Get Enrollment Trends Report', 'GET', '/api/admin/reports/enrollment-trends?year_from=2020&year_to=2024', { headers });
  
  await testEndpoint('Get Faculty Statistics Report', 'GET', '/api/admin/reports/faculty-statistics', { headers });
  
  await testEndpoint('Get Grade Distribution Report', 'GET', '/api/admin/reports/grade-distribution?semester=2024-1', { headers });
  
  await testEndpoint('Get Admin Overview', 'GET', '/api/admin/reports/overview?semester=2024-1', { headers });
}

async function printReport() {
  log.section('TEST SUMMARY');
  
  console.log(`${colors.bright}Total Tests:${colors.reset} ${testResults.total}`);
  console.log(`${colors.green}Passed:${colors.reset} ${testResults.passed} (${Math.round(testResults.passed / testResults.total * 100)}%)`);
  console.log(`${colors.red}Failed:${colors.reset} ${testResults.failed} (${Math.round(testResults.failed / testResults.total * 100)}%)`);
  console.log(`${colors.yellow}Skipped:${colors.reset} ${testResults.skipped} (${Math.round(testResults.skipped / testResults.total * 100)}%)`);
  
  if (testResults.failed > 0) {
    log.section('FAILED TESTS');
    testResults.details
      .filter(t => t.status === 'FAILED')
      .forEach(t => {
        console.log(`${colors.red}✗${colors.reset} ${t.name}: ${t.error || `HTTP ${t.code}`}`);
      });
  }
  
  console.log(`\n${colors.bright}Test completed at: ${new Date().toISOString()}${colors.reset}\n`);
  
  process.exit(testResults.failed > 0 ? 1 : 0);
}

async function main() {
  console.log(`${colors.bright}${colors.blue}`);
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║                                                           ║');
  console.log('║     NTT STUDENT SUPPORT PLATFORM - API TEST SUITE         ║');
  console.log('║                                                           ║');
  console.log('║     Phase 3: Student Portal + Admin Management            ║');
  console.log('║                                                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(colors.reset);
  
  log.info(`Testing API at: ${BASE_URL}`);
  log.info(`Started at: ${new Date().toISOString()}\n`);

  try {
    // Test authentication
    await getAuthTokens();
    
    // Test all endpoint groups
    await testPublicEndpoints();
    await testStudentPortalEndpoints();
    await testAdminStudentsEndpoints();
    await testAdminFacultiesEndpoints();
    await testAdminMajorsEndpoints();
    await testAdminInstructorsEndpoints();
    await testAdminSchedulesEndpoints();
    await testAdminAttendanceEndpoints();
    await testAdminReportsEndpoints();
    
    // Print final report
    await printReport();
  } catch (error) {
    log.error(`Test suite failed: ${error.message}`);
    process.exit(1);
  }
}

// Run tests
main();
