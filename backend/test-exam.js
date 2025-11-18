// ========================================
// EXAM MODULE TEST SUITE
// Tests for all 6 exam endpoints
// ========================================

const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
};

const log = {
  title: () => console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(60)}${colors.reset}`),
  step: (text) => console.log(`\n${colors.bright}${colors.blue}▶ ${text}${colors.reset}`),
  success: (text) => console.log(`${colors.green}✓ ${text}${colors.reset}`),
  error: (text) => console.log(`${colors.red}✗ ${text}${colors.reset}`),
  info: (text) => console.log(`${colors.yellow}ℹ ${text}${colors.reset}`),
  data: (obj) => console.log(JSON.stringify(obj, null, 2))
};

// Main test function
async function runTests() {
  try {
    log.title();
    console.log(`${colors.bright}${colors.cyan}          EXAM MODULE - TEST SUITE${colors.reset}`);
    log.title();
    
    // Step 1: Login as Student
    log.step('Step 1: Login as Student');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'sv.test@ntt.edu.vn',
      password: '123456'
    });
    
    if (loginResponse.data.success && loginResponse.data.data.token) {
      authToken = loginResponse.data.data.token;
      log.success(`Login successful`);
      log.info(`Token: ${authToken.substring(0, 20)}...`);
      log.info(`User: ${loginResponse.data.data.user.full_name}`);
    } else {
      throw new Error('Login failed');
    }

    // Step 2: Get All Exams
    log.step('Step 2: GET /api/students/exams (all exams)');
    const allExamsResponse = await axios.get(`${BASE_URL}/students/exams`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (allExamsResponse.data.success) {
      log.success(`All exams retrieved successfully`);
      log.info(`Total exams: ${allExamsResponse.data.data.totalExams}`);
      log.info(`Today: ${allExamsResponse.data.data.todayCount}`);
      log.info(`Upcoming: ${allExamsResponse.data.data.upcomingCount}`);
      log.info(`Past: ${allExamsResponse.data.data.past.length}`);
      
      if (allExamsResponse.data.data.all.length > 0) {
        const firstExam = allExamsResponse.data.data.all[0];
        log.info(`Sample exam: ${firstExam.course?.code || 'N/A'} - ${firstExam.exam_type} on ${firstExam.exam_date}`);
      }
    } else {
      throw new Error('Get all exams failed');
    }

    // Step 3: Get All Exams with Filters
    log.step('Step 3: GET /api/students/exams?semester=HK1&year=2024');
    const filteredExamsResponse = await axios.get(`${BASE_URL}/students/exams`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params: {
        semester: 'HK1',
        year: 2024
      }
    });
    
    if (filteredExamsResponse.data.success) {
      log.success(`Filtered exams retrieved successfully`);
      log.info(`Semester HK1 2024 exams: ${filteredExamsResponse.data.data.totalExams}`);
    } else {
      throw new Error('Get filtered exams failed');
    }

    // Step 4: Get Upcoming Exams (next 30 days)
    log.step('Step 4: GET /api/students/exams/upcoming');
    const upcomingResponse = await axios.get(`${BASE_URL}/students/exams/upcoming`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (upcomingResponse.data.success) {
      log.success(`Upcoming exams retrieved successfully`);
      log.info(`Total upcoming (30 days): ${upcomingResponse.data.data.totalUpcoming}`);
      log.info(`Urgent exams (≤7 days): ${upcomingResponse.data.data.urgentExams}`);
      
      if (upcomingResponse.data.data.exams.length > 0) {
        const nextExam = upcomingResponse.data.data.exams[0];
        log.info(`Next exam: ${nextExam.course?.code || 'N/A'} in ${nextExam.daysUntil} day(s)`);
        log.info(`  Date: ${nextExam.exam_date}`);
        log.info(`  Time: ${nextExam.exam_time}`);
        log.info(`  Room: ${nextExam.room}`);
        log.info(`  Urgent: ${nextExam.isUrgent ? 'YES' : 'NO'}`);
      }
    } else {
      throw new Error('Get upcoming exams failed');
    }

    // Step 5: Get Exams by Semester
    log.step('Step 5: GET /api/students/exams/semester/1?year=2024');
    const semesterResponse = await axios.get(`${BASE_URL}/students/exams/semester/1`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params: { year: 2024 }
    });
    
    if (semesterResponse.data.success) {
      log.success(`Semester exams retrieved successfully`);
      log.info(`Semester 1 (2024) exams: ${semesterResponse.data.data.totalExams}`);
      
      if (semesterResponse.data.data.exams.length > 0) {
        log.info(`Exam types in semester:`);
        const types = {};
        semesterResponse.data.data.exams.forEach(e => {
          types[e.exam_type] = (types[e.exam_type] || 0) + 1;
        });
        log.data(types);
      }
    } else {
      throw new Error('Get semester exams failed');
    }

    // Step 6: Get Exam Calendar
    log.step('Step 6: GET /api/students/exams/calendar?year=2024');
    const calendarResponse = await axios.get(`${BASE_URL}/students/exams/calendar`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params: { year: 2024 }
    });
    
    if (calendarResponse.data.success) {
      log.success(`Exam calendar retrieved successfully`);
      log.info(`Year: ${calendarResponse.data.data.year}`);
      log.info(`Months with exams: ${calendarResponse.data.data.totalMonthsWithExams}`);
      log.info(`Total exams: ${calendarResponse.data.data.totalExams}`);
      
      if (calendarResponse.data.data.calendar.length > 0) {
        log.info(`Calendar breakdown:`);
        calendarResponse.data.data.calendar.forEach(month => {
          log.info(`  ${month.monthName}: ${month.exams.length} exam(s)`);
        });
      }
    } else {
      throw new Error('Get exam calendar failed');
    }

    // Step 7: Check Exam Conflicts
    log.step('Step 7: GET /api/students/exams/conflicts');
    const conflictsResponse = await axios.get(`${BASE_URL}/students/exams/conflicts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (conflictsResponse.data.success) {
      log.success(`Exam conflicts checked successfully`);
      log.info(`Has conflicts: ${conflictsResponse.data.data.hasConflicts ? 'YES' : 'NO'}`);
      log.info(`Conflicts found: ${conflictsResponse.data.data.conflictCount}`);
      log.info(`Total exams checked: ${conflictsResponse.data.data.totalExamsChecked}`);
      
      if (conflictsResponse.data.data.conflicts.length > 0) {
        log.info(`Conflict details:`);
        conflictsResponse.data.data.conflicts.forEach(conflict => {
          log.info(`  Date: ${conflict.date} - ${conflict.examCount} exams on same day`);
          conflict.exams.forEach(e => {
            log.info(`    - ${e.courseCode}: ${e.startTime} (${e.duration}min) @ ${e.room}`);
          });
        });
      }
    } else {
      throw new Error('Check exam conflicts failed');
    }

    // Step 8: Get Exam Statistics
    log.step('Step 8: GET /api/students/exams/statistics');
    const statsResponse = await axios.get(`${BASE_URL}/students/exams/statistics`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (statsResponse.data.success) {
      log.success(`Exam statistics retrieved successfully`);
      log.info(`Total exams: ${statsResponse.data.data.totalExams}`);
      log.info(`Completed: ${statsResponse.data.data.completedExams}`);
      log.info(`Upcoming: ${statsResponse.data.data.upcomingExams}`);
      log.info(`Completion rate: ${statsResponse.data.data.completionRate}%`);
      
      log.info(`Exams by type:`);
      log.data(statsResponse.data.data.examsByType);
      
      if (Object.keys(statsResponse.data.data.examsByMonth).length > 0) {
        log.info(`Exams by month:`);
        log.data(statsResponse.data.data.examsByMonth);
      }
    } else {
      throw new Error('Get exam statistics failed');
    }

    // Final Summary
    log.title();
    console.log(`${colors.bright}${colors.green}✓ ALL TESTS PASSED!${colors.reset}`);
    log.title();
    console.log(`\n${colors.bright}Test Summary:${colors.reset}`);
    console.log(`${colors.green}✓ 8/8 tests passed${colors.reset}`);
    console.log(`\nEndpoints Tested:`);
    console.log(`  1. ${colors.cyan}GET${colors.reset}    /api/students/exams (all exams)`);
    console.log(`  2. ${colors.cyan}GET${colors.reset}    /api/students/exams?semester=HK1&year=2024 (filtered)`);
    console.log(`  3. ${colors.cyan}GET${colors.reset}    /api/students/exams/upcoming (30 days)`);
    console.log(`  4. ${colors.cyan}GET${colors.reset}    /api/students/exams/semester/:id (by semester)`);
    console.log(`  5. ${colors.cyan}GET${colors.reset}    /api/students/exams/calendar (monthly view)`);
    console.log(`  6. ${colors.cyan}GET${colors.reset}    /api/students/exams/conflicts (conflict detection)`);
    console.log(`  7. ${colors.cyan}GET${colors.reset}    /api/students/exams/statistics (stats summary)`);
    console.log(`  8. ${colors.cyan}GET${colors.reset}    /api/students/exams (login test)\n`);

  } catch (error) {
    log.title();
    console.log(`${colors.bright}${colors.red}✗ TESTS FAILED!${colors.reset}`);
    log.title();
    
    if (error.response) {
      log.error(`HTTP Error: ${error.response.status}`);
      log.error(`Message: ${error.response.data.message || error.message}`);
      if (error.response.data.error) {
        log.data(error.response.data.error);
      }
    } else {
      log.error(`Error: ${error.message}`);
    }
    
    process.exit(1);
  }
}

// Run tests
console.log(`\n${colors.bright}Starting Exam Module Tests...${colors.reset}`);
console.log(`${colors.yellow}Backend: ${BASE_URL}${colors.reset}\n`);

runTests();
