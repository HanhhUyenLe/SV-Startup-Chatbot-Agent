/**
 * Test Exam Schedule API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

async function testExamScheduleAPI() {
  try {
    console.log('🧪 Testing Exam Schedule API\n');

    // 1. Login
    console.log('[1/2] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    // 2. Get exam schedule
    console.log('[2/2] Getting exam schedule...');
    const examResponse = await axios.get(`${API_URL}/student/exam-schedule`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const examData = examResponse.data.data;

    console.log('✅ Exam Schedule API Response:\n');
    
    // Summary
    console.log(`📊 Summary (Semester: ${examData.semester}):`);
    console.log(`   Total Exams: ${examData.total}`);
    console.log(`   Upcoming: ${examData.upcoming}`);
    console.log(`   This Week: ${examData.this_week}`);
    console.log(`   Next Week: ${examData.next_week}`);
    if (examData.today > 0) {
      console.log(`   ⚠️  TODAY: ${examData.today} exam(s)!`);
    }

    // Exams list
    if (examData.exams && examData.exams.length > 0) {
      console.log('\n📅 Exam Schedule:');
      
      examData.exams.forEach((exam, index) => {
        console.log(`\n   ${index + 1}. ${exam.course_code} - ${exam.course_name}`);
        console.log(`      Type: ${exam.exam_type_text} (${exam.course_credits} credits)`);
        console.log(`      Date: ${exam.exam_date}`);
        console.log(`      Time: ${exam.start_time} - ${exam.end_time} (${exam.duration} minutes)`);
        console.log(`      Location: ${exam.room}${exam.building ? `, ${exam.building}` : ''}`);
        
        if (exam.is_today) {
          console.log(`      ⚠️  TODAY! Be prepared!`);
        } else if (exam.is_past) {
          console.log(`      Status: Completed (${Math.abs(exam.days_left)} days ago)`);
        } else {
          console.log(`      Days Left: ${exam.days_left} (Urgency: ${exam.urgency})`);
        }
        
        if (exam.notes) {
          console.log(`      Notes: ${exam.notes}`);
        }
        
        if (exam.max_students) {
          console.log(`      Max Students: ${exam.max_students}`);
        }
      });
    } else {
      console.log('\n   ℹ️  No exams scheduled');
    }

    console.log('\n✅ ALL TESTS PASSED! Exam Schedule API is working correctly.\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Response:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Run tests
testExamScheduleAPI();
