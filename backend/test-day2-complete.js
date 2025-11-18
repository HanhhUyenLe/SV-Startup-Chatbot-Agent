/**
 * DAY 2 COMPLETE TEST - All 3 Student APIs
 * Tests: Academic Stats, Tuition, Exam Schedule
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

function formatMoney(amount) {
  return new Intl.NumberFormat('vi-VN', { 
    style: 'currency', 
    currency: 'VND' 
  }).format(amount);
}

async function testDay2APIs() {
  let testsPassed = 0;
  let testsFailed = 0;

  try {
    console.log('🧪 DAY 2 COMPLETE TEST - All Student APIs\n');
    console.log('=' .repeat(60));

    // Login
    console.log('\n[SETUP] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    // Test 1: Academic Stats API
    console.log('=' .repeat(60));
    console.log('TEST 1: Academic Stats API');
    console.log('=' .repeat(60));
    
    try {
      const statsResponse = await axios.get(`${API_URL}/student/academic-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const stats = statsResponse.data.data;
      
      console.log('\n✅ Academic Stats API Response:');
      console.log(`   GPA Overall: ${stats.gpa}`);
      console.log(`   GPA Semester: ${stats.gpa_semester}`);
      console.log(`   Credits Completed: ${stats.completed_credits}/${stats.required_credits}`);
      console.log(`   Currently Enrolled: ${stats.enrolled_credits} credits`);
      console.log(`   Progress: ${stats.credits_progress}%`);
      console.log(`   Classification: ${stats.classification}`);
      console.log(`   Total Courses: ${stats.course_stats.total}`);
      console.log(`   Completed: ${stats.course_stats.completed}`);
      console.log(`   Failed: ${stats.course_stats.failed}`);
      console.log(`   Retakes: ${stats.course_stats.retakes}`);
      console.log(`   Semesters: ${stats.semester_history.length}`);
      
      // Validation
      if (stats.gpa >= 0 && stats.completed_credits >= 0 && stats.course_stats.total > 0) {
        console.log('\n✅ TEST 1 PASSED - Academic Stats API working correctly');
        testsPassed++;
      } else {
        throw new Error('Invalid data structure');
      }
    } catch (error) {
      console.error('\n❌ TEST 1 FAILED:', error.message);
      testsFailed++;
    }

    // Test 2: Tuition API
    console.log('\n' + '='.repeat(60));
    console.log('TEST 2: Tuition API');
    console.log('=' .repeat(60));
    
    try {
      const tuitionResponse = await axios.get(`${API_URL}/student/tuition`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const tuition = tuitionResponse.data.data;
      
      console.log('\n✅ Tuition API Response:');
      if (tuition.current) {
        console.log(`   Current Semester: ${tuition.current.semester}`);
        console.log(`   Total Amount: ${formatMoney(tuition.current.total_amount)}`);
        console.log(`   Paid: ${formatMoney(tuition.current.paid_amount)}`);
        console.log(`   Remaining: ${formatMoney(tuition.current.remaining_amount)}`);
        console.log(`   Status: ${tuition.current.status}`);
        console.log(`   Days Left: ${tuition.current.days_left}`);
        console.log(`   Overdue: ${tuition.current.is_overdue ? 'YES ⚠️' : 'No'}`);
      }
      console.log(`   Total Semesters: ${tuition.summary.total_semesters}`);
      console.log(`   Total Amount: ${formatMoney(tuition.summary.total_amount)}`);
      console.log(`   Total Paid: ${formatMoney(tuition.summary.total_paid)}`);
      console.log(`   Paid Semesters: ${tuition.summary.paid_semesters}`);
      console.log(`   History Records: ${tuition.history.length}`);
      console.log(`   Payment Methods: ${tuition.payment_methods.length}`);
      
      // Validation
      if (tuition.summary.total_semesters > 0 && 
          tuition.history.length > 0 && 
          tuition.payment_methods.length > 0) {
        console.log('\n✅ TEST 2 PASSED - Tuition API working correctly');
        testsPassed++;
      } else {
        throw new Error('Invalid data structure');
      }
    } catch (error) {
      console.error('\n❌ TEST 2 FAILED:', error.message);
      testsFailed++;
    }

    // Test 3: Exam Schedule API
    console.log('\n' + '='.repeat(60));
    console.log('TEST 3: Exam Schedule API');
    console.log('=' .repeat(60));
    
    try {
      const examResponse = await axios.get(`${API_URL}/student/exam-schedule`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const exams = examResponse.data.data;
      
      console.log('\n✅ Exam Schedule API Response:');
      console.log(`   Semester: ${exams.semester}`);
      console.log(`   Total Exams: ${exams.total}`);
      console.log(`   Upcoming: ${exams.upcoming}`);
      console.log(`   This Week: ${exams.this_week}`);
      console.log(`   Next Week: ${exams.next_week}`);
      console.log(`   Today: ${exams.today}`);
      
      if (exams.exams.length > 0) {
        console.log(`\n   Sample Exam:`);
        const sample = exams.exams[0];
        console.log(`   - ${sample.course_code}: ${sample.course_name}`);
        console.log(`   - Type: ${sample.exam_type_text}`);
        console.log(`   - Date: ${sample.exam_date}`);
        console.log(`   - Time: ${sample.start_time} - ${sample.end_time}`);
        console.log(`   - Room: ${sample.room}${sample.building ? ', ' + sample.building : ''}`);
        console.log(`   - Days Left: ${sample.days_left}`);
        console.log(`   - Urgency: ${sample.urgency}`);
      }
      
      // Validation
      if (exams.total >= 0 && 
          exams.semester && 
          Array.isArray(exams.exams)) {
        console.log('\n✅ TEST 3 PASSED - Exam Schedule API working correctly');
        testsPassed++;
      } else {
        throw new Error('Invalid data structure');
      }
    } catch (error) {
      console.error('\n❌ TEST 3 FAILED:', error.message);
      testsFailed++;
    }

    // Final Summary
    console.log('\n' + '='.repeat(60));
    console.log('FINAL RESULTS - DAY 2 COMPLETE');
    console.log('=' .repeat(60));
    console.log(`\n✅ Tests Passed: ${testsPassed}/3`);
    console.log(`${testsFailed > 0 ? '❌' : '✅'} Tests Failed: ${testsFailed}/3`);
    
    if (testsPassed === 3) {
      console.log('\n🎉 ALL DAY 2 APIS WORKING PERFECTLY! 🎉');
      console.log('\n✅ Academic Stats API - READY FOR PRODUCTION');
      console.log('✅ Tuition API - READY FOR PRODUCTION');
      console.log('✅ Exam Schedule API - READY FOR PRODUCTION');
      console.log('\n🚀 Student home page should have ZERO 404 errors!');
    } else {
      console.log('\n⚠️  Some tests failed. Please review errors above.');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ CRITICAL ERROR:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Run comprehensive tests
testDay2APIs();
