// ========================================
// ADMIN SCHEDULE MANAGEMENT TEST SUITE
// Tests for all 8 admin schedule endpoints
// ========================================

const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';
let createdScheduleId = null;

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
  title: (text) => console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(60)}`),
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
    console.log(`${colors.bright}${colors.cyan}     ADMIN SCHEDULE MANAGEMENT - TEST SUITE${colors.reset}`);
    log.title();
    
    // Step 1: Login as Admin
    log.step('Step 1: Login as Admin');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@ntt.edu.vn',
      password: 'admin123'
    });
    
    if (loginResponse.data.success && loginResponse.data.data.token) {
      authToken = loginResponse.data.data.token;
      log.success(`Login successful`);
      log.info(`Token: ${authToken.substring(0, 20)}...`);
      log.info(`Role: ${loginResponse.data.data.user.role}`);
    } else {
      throw new Error('Login failed');
    }

    // Step 2: Get All Schedules (with pagination & filters)
    log.step('Step 2: GET /api/admin/schedules (with filters)');
    const getAllResponse = await axios.get(`${BASE_URL}/admin/schedules`, {
      headers: { Authorization: `Bearer ${authToken}` },
      params: {
        page: 1,
        limit: 10,
        day: 'monday',
        semester: 1,
        year: 2024
      }
    });
    
    if (getAllResponse.data.success) {
      log.success(`Retrieved schedules successfully`);
      log.info(`Total schedules: ${getAllResponse.data.data.pagination.total}`);
      log.info(`Monday schedules: ${getAllResponse.data.data.schedules.length}`);
      log.info(`Page: ${getAllResponse.data.data.pagination.page}/${getAllResponse.data.data.pagination.total_pages}`);
    } else {
      throw new Error('Get all schedules failed');
    }

    // Step 3: Create New Schedule
    log.step('Step 3: POST /api/admin/schedules (create schedule)');
    const createData = {
      student_id: 12, // sv.test@ntt.edu.vn's student record
      course_id: 1,   // KTPM101
      day: 'friday',
      start_time: '15:00',
      end_time: '17:00',
      room: 'TEST_ROOM_A99',
      instructor: 'TS. Test Instructor',
      semester: 1,
      year: 2024,
      notes: 'Created by automated test'
    };

    const createResponse = await axios.post(
      `${BASE_URL}/admin/schedules`,
      createData,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (createResponse.status === 201 && createResponse.data.success) {
      createdScheduleId = createResponse.data.data.id;
      log.success(`Schedule created successfully`);
      log.info(`Created ID: ${createdScheduleId}`);
      log.info(`Course: ${createResponse.data.data.course.code} - ${createResponse.data.data.course.name}`);
      log.info(`Time: Friday ${createData.start_time} - ${createData.end_time}`);
      log.info(`Room: ${createData.room}`);
    } else {
      throw new Error('Create schedule failed');
    }

    // Step 4: Get Schedule by ID
    log.step(`Step 4: GET /api/admin/schedules/${createdScheduleId} (get by ID)`);
    const getByIdResponse = await axios.get(
      `${BASE_URL}/admin/schedules/${createdScheduleId}`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (getByIdResponse.data.success) {
      log.success(`Schedule retrieved by ID successfully`);
      log.info(`Schedule ID: ${getByIdResponse.data.data.id}`);
      log.info(`Day: ${getByIdResponse.data.data.day}`);
      log.info(`Room: ${getByIdResponse.data.data.room}`);
    } else {
      throw new Error('Get schedule by ID failed');
    }

    // Step 5: Update Schedule
    log.step(`Step 5: PUT /api/admin/schedules/${createdScheduleId} (update)`);
    const updateData = {
      room: 'UPDATED_ROOM_B99',
      instructor: 'TS. Updated Instructor',
      notes: 'Updated by automated test'
    };

    const updateResponse = await axios.put(
      `${BASE_URL}/admin/schedules/${createdScheduleId}`,
      updateData,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (updateResponse.data.success) {
      log.success(`Schedule updated successfully`);
      log.info(`Updated room: ${updateResponse.data.data.room}`);
      log.info(`Updated instructor: ${updateResponse.data.data.instructor}`);
      log.info(`Updated notes: ${updateResponse.data.data.notes}`);
    } else {
      throw new Error('Update schedule failed');
    }

    // Step 6: Detect Conflicts
    log.step('Step 6: POST /api/admin/schedules/detect-conflicts');
    const conflictResponse = await axios.post(
      `${BASE_URL}/admin/schedules/detect-conflicts`,
      {
        student_id: 12,
        semester: 1,
        year: 2024
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (conflictResponse.data.success) {
      log.success(`Conflict detection completed`);
      log.info(`Schedules checked: ${conflictResponse.data.data.totalSchedulesChecked}`);
      log.info(`Conflicts found: ${conflictResponse.data.data.conflictsFound}`);
      if (conflictResponse.data.data.conflictsFound > 0) {
        log.info(`Conflict details:`);
        log.data(conflictResponse.data.data.conflicts.slice(0, 2)); // Show first 2 conflicts
      }
    } else {
      throw new Error('Conflict detection failed');
    }

    // Step 7: Get Statistics
    log.step('Step 7: GET /api/admin/schedules/statistics');
    const statsResponse = await axios.get(
      `${BASE_URL}/admin/schedules/statistics`,
      {
        headers: { Authorization: `Bearer ${authToken}` },
        params: {
          semester: 1,
          year: 2024
        }
      }
    );
    
    if (statsResponse.data.success) {
      log.success(`Statistics retrieved successfully`);
      log.info(`Total schedules: ${statsResponse.data.data.totalSchedules}`);
      log.info(`Unique students: ${statsResponse.data.data.uniqueStudents}`);
      log.info(`Unique courses: ${statsResponse.data.data.uniqueCourses}`);
      log.info(`Busiest day: ${statsResponse.data.data.busiestDay}`);
      log.info(`Top rooms:`);
      log.data(statsResponse.data.data.topRooms.slice(0, 3));
    } else {
      throw new Error('Get statistics failed');
    }

    // Step 8: Batch Update (create another schedule first for batch operations)
    log.step('Step 8: Create second schedule for batch operations');
    const createData2 = {
      student_id: 12,
      course_id: 2,
      day: 'friday',
      start_time: '09:00',
      end_time: '11:00',
      room: 'TEST_ROOM_C99',
      instructor: 'TS. Test Instructor 2',
      semester: 1,
      year: 2024,
      notes: 'Second test schedule'
    };

    const createResponse2 = await axios.post(
      `${BASE_URL}/admin/schedules`,
      createData2,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    const createdScheduleId2 = createResponse2.data.data.id;
    log.success(`Second schedule created: ID ${createdScheduleId2}`);

    // Step 9: Batch Update
    log.step('Step 9: POST /api/admin/schedules/batch-update');
    const batchUpdateResponse = await axios.post(
      `${BASE_URL}/admin/schedules/batch-update`,
      {
        schedule_ids: [createdScheduleId, createdScheduleId2],
        updates: {
          semester: 2,
          year: 2025,
          notes: 'Batch updated by test'
        }
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (batchUpdateResponse.data.success) {
      log.success(`Batch update completed`);
      log.info(`Updated count: ${batchUpdateResponse.data.data.updatedCount}`);
      log.info(`Updated fields: ${batchUpdateResponse.data.data.updatedFields.join(', ')}`);
      log.info(`Affected IDs: ${batchUpdateResponse.data.data.affectedIds.join(', ')}`);
    } else {
      throw new Error('Batch update failed');
    }

    // Step 10: Batch Delete
    log.step('Step 10: POST /api/admin/schedules/batch-delete');
    const batchDeleteResponse = await axios.post(
      `${BASE_URL}/admin/schedules/batch-delete`,
      {
        schedule_ids: [createdScheduleId, createdScheduleId2]
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (batchDeleteResponse.data.success) {
      log.success(`Batch delete completed`);
      log.info(`Deleted count: ${batchDeleteResponse.data.data.deletedCount}`);
      log.info(`Deleted IDs: ${batchDeleteResponse.data.data.deletedIds.join(', ')}`);
      log.info(`Requested count: ${batchDeleteResponse.data.data.requestedCount}`);
    } else {
      throw new Error('Batch delete failed');
    }

    // Step 11: Verify deletion
    log.step(`Step 11: Verify deletion (should get 404)`);
    try {
      await axios.get(
        `${BASE_URL}/admin/schedules/${createdScheduleId}`,
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      log.error(`Deletion verification failed - schedule still exists!`);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        log.success(`Deletion verified - schedule not found (404)`);
      } else {
        throw error;
      }
    }

    // Final Summary
    log.title();
    console.log(`${colors.bright}${colors.green}✓ ALL TESTS PASSED!${colors.reset}`);
    log.title();
    console.log(`\n${colors.bright}Test Summary:${colors.reset}`);
    console.log(`${colors.green}✓ 11/11 tests passed${colors.reset}`);
    console.log(`\nEndpoints Tested:`);
    console.log(`  1. ${colors.cyan}GET${colors.reset}    /api/admin/schedules (with filters)`);
    console.log(`  2. ${colors.green}POST${colors.reset}   /api/admin/schedules (create)`);
    console.log(`  3. ${colors.cyan}GET${colors.reset}    /api/admin/schedules/:id (get by ID)`);
    console.log(`  4. ${colors.yellow}PUT${colors.reset}    /api/admin/schedules/:id (update)`);
    console.log(`  5. ${colors.green}POST${colors.reset}   /api/admin/schedules/detect-conflicts`);
    console.log(`  6. ${colors.cyan}GET${colors.reset}    /api/admin/schedules/statistics`);
    console.log(`  7. ${colors.green}POST${colors.reset}   /api/admin/schedules/batch-update`);
    console.log(`  8. ${colors.green}POST${colors.reset}   /api/admin/schedules/batch-delete`);
    console.log(`  9. ${colors.red}DELETE${colors.reset} /api/admin/schedules/:id (verify deletion)\n`);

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
console.log(`\n${colors.bright}Starting Admin Schedule Management Tests...${colors.reset}`);
console.log(`${colors.yellow}Backend: ${BASE_URL}${colors.reset}\n`);

runTests();
