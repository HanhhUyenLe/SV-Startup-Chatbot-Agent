// ========================================
// TEST ADVANCED SCHEDULE ENDPOINTS
// Tests new features: conflicts, current, next, attendance, filter
// ========================================

const axios = require('axios');

const API_URL = 'http://localhost:3000';
let authToken = '';

// ANSI colors for output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.cyan}━━━ ${msg} ━━━${colors.reset}\n`)
};

// Login to get token
async function login() {
  log.section('Step 1: Login');
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'sv.test@ntt.edu.vn',
      password: '123456'
    });

    if (response.data.success && response.data.data.token) {
      authToken = response.data.data.token;
      log.success(`Login successful! Token: ${authToken.substring(0, 20)}...`);
      return true;
    } else {
      log.error('Login failed: No token received');
      return false;
    }
  } catch (error) {
    log.error(`Login failed: ${error.message}`);
    return false;
  }
}

// Test conflicts endpoint
async function testConflicts() {
  log.section('Step 2: Test Schedule Conflicts');
  try {
    const response = await axios.get(
      `${API_URL}/api/students/schedule/conflicts`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`Message: ${response.data.message}`);
    log.info(`Has Conflicts: ${response.data.data.hasConflicts}`);
    log.info(`Total Conflicts: ${response.data.data.totalConflicts}`);

    if (response.data.data.conflicts.length > 0) {
      console.log('\nConflicts Found:');
      response.data.data.conflicts.forEach((conflict, idx) => {
        console.log(`\n  Conflict ${idx + 1}:`);
        console.log(`    Class 1: ${conflict.schedule1.course} (${conflict.schedule1.time})`);
        console.log(`    Class 2: ${conflict.schedule2.course} (${conflict.schedule2.time})`);
        console.log(`    Day: ${conflict.schedule1.day}`);
      });
    } else {
      log.success('No conflicts detected ✓');
    }
  } catch (error) {
    log.error(`Conflicts check failed: ${error.response?.data?.message || error.message}`);
  }
}

// Test current class endpoint
async function testCurrentClass() {
  log.section('Step 3: Test Current Class');
  try {
    const response = await axios.get(
      `${API_URL}/api/students/schedule/current`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`Message: ${response.data.message}`);
    log.info(`In Class: ${response.data.data.isInClass}`);

    if (response.data.data.currentClass) {
      const c = response.data.data.currentClass;
      console.log('\nCurrent Class:');
      console.log(`  Course: ${c.course} (${c.courseCode})`);
      console.log(`  Room: ${c.room}`);
      console.log(`  Time: ${c.startTime} - ${c.endTime}`);
      console.log(`  Instructor: ${c.instructor}`);
    } else {
      log.info('Not currently in class');
    }
  } catch (error) {
    log.error(`Current class check failed: ${error.response?.data?.message || error.message}`);
  }
}

// Test next class endpoint
async function testNextClass() {
  log.section('Step 4: Test Next Class');
  try {
    const response = await axios.get(
      `${API_URL}/api/students/schedule/next`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`Message: ${response.data.message}`);

    if (response.data.data.nextClass) {
      const c = response.data.data.nextClass;
      console.log('\nNext Class:');
      console.log(`  Course: ${c.course} (${c.courseCode})`);
      console.log(`  Day: ${c.day}`);
      console.log(`  Room: ${c.room}`);
      console.log(`  Time: ${c.startTime} - ${c.endTime}`);
      console.log(`  Instructor: ${c.instructor}`);
    } else {
      log.info('No upcoming classes');
    }
  } catch (error) {
    log.error(`Next class check failed: ${error.response?.data?.message || error.message}`);
  }
}

// Test attendance endpoint
async function testAttendance() {
  log.section('Step 5: Test Schedule with Attendance');
  try {
    const response = await axios.get(
      `${API_URL}/api/students/schedule/attendance`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`Message: ${response.data.message}`);
    log.info(`Total Classes: ${response.data.data.totalClasses}`);
    log.info(`Attendance Recorded: ${response.data.data.attendanceRecorded}`);

    console.log('\nSample Classes with Attendance:');
    response.data.data.schedules.slice(0, 3).forEach((schedule, idx) => {
      console.log(`\n  ${idx + 1}. ${schedule.course.name} (${schedule.course.code})`);
      console.log(`     Day: ${schedule.dayOfWeek} | Time: ${schedule.startTime}-${schedule.endTime}`);
      console.log(`     Room: ${schedule.room} | Instructor: ${schedule.instructor}`);
      console.log(`     Attendance: ${schedule.attendance.status}`);
    });
  } catch (error) {
    log.error(`Attendance check failed: ${error.response?.data?.message || error.message}`);
  }
}

// Test filter endpoint
async function testFilter() {
  log.section('Step 6: Test Schedule Filter');
  
  // Test 1: Filter by day
  try {
    log.info('Test 6a: Filter by day (monday)');
    const response = await axios.get(
      `${API_URL}/api/students/schedule/filter?day=monday`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`Message: ${response.data.message}`);
    log.info(`Results: ${response.data.data.totalResults}`);

    if (response.data.data.schedules.length > 0) {
      console.log('\nMonday Classes:');
      response.data.data.schedules.forEach((s, idx) => {
        console.log(`  ${idx + 1}. ${s.course.name} (${s.startTime}-${s.endTime}) - ${s.room}`);
      });
    }
  } catch (error) {
    log.error(`Filter by day failed: ${error.response?.data?.message || error.message}`);
  }

  // Test 2: Filter by room
  try {
    log.info('\nTest 6b: Filter by room (A3)');
    const response = await axios.get(
      `${API_URL}/api/students/schedule/filter?room=A3`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`Results in room A3: ${response.data.data.totalResults}`);
  } catch (error) {
    log.error(`Filter by room failed: ${error.response?.data?.message || error.message}`);
  }

  // Test 3: Filter by course code
  try {
    log.info('\nTest 6c: Filter by course code (KTPM)');
    const response = await axios.get(
      `${API_URL}/api/students/schedule/filter?course_code=KTPM`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    log.success(`Status: ${response.status}`);
    log.info(`KTPM courses found: ${response.data.data.totalResults}`);
    
    if (response.data.data.schedules.length > 0) {
      console.log('\nKTPM Courses:');
      response.data.data.schedules.forEach((s, idx) => {
        console.log(`  ${idx + 1}. ${s.course.name} (${s.course.code})`);
      });
    }
  } catch (error) {
    log.error(`Filter by course failed: ${error.response?.data?.message || error.message}`);
  }
}

// Run all tests
async function runTests() {
  console.log(`${colors.yellow}╔════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.yellow}║  ADVANCED SCHEDULE FEATURES TEST      ║${colors.reset}`);
  console.log(`${colors.yellow}╚════════════════════════════════════════╝${colors.reset}`);

  const loginSuccess = await login();
  if (!loginSuccess) {
    log.error('Cannot continue without authentication');
    return;
  }

  await testConflicts();
  await testCurrentClass();
  await testNextClass();
  await testAttendance();
  await testFilter();

  log.section('All Tests Complete!');
  console.log(`${colors.green}✓ All advanced schedule endpoints tested${colors.reset}\n`);
}

// Execute tests
runTests().catch(err => {
  log.error(`Unexpected error: ${err.message}`);
  console.error(err);
});
