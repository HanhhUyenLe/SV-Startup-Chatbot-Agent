/**
 * Test Academic Stats API
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const TEST_EMAIL = 'sv.test@ntt.edu.vn';
const TEST_PASSWORD = '123456';

async function testAcademicStatsAPI() {
  try {
    console.log('🧪 Testing Academic Stats API\n');

    // 1. Login
    console.log('[1/2] Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful\n');

    // 2. Get academic stats
    console.log('[2/2] Getting academic statistics...');
    const statsResponse = await axios.get(`${API_URL}/student/academic-stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const stats = statsResponse.data.data;

    console.log('✅ Academic Stats Response:\n');
    
    console.log('📊 Overall Performance:');
    console.log('   GPA (Overall):', stats.gpa);
    console.log('   GPA (Semester):', stats.gpa_semester);
    console.log('   Classification:', stats.classification);
    console.log('   Status:', stats.status);

    console.log('\n📚 Credits:');
    console.log('   Completed:', stats.completed_credits);
    console.log('   Currently Enrolled:', stats.enrolled_credits);
    console.log('   Total:', stats.total_credits);
    console.log('   Required:', stats.required_credits);
    console.log('   Progress:', stats.credits_progress + '%');

    console.log('\n🎓 Program Info:');
    console.log('   Current Semester:', stats.current_semester, '/', stats.total_semesters);
    console.log('   Enrollment Year:', stats.enrollment_year);
    if (stats.major) {
      console.log('   Major:', stats.major.name, `(${stats.major.code})`);
      if (stats.major.faculty) {
        console.log('   Faculty:', stats.major.faculty);
      }
    }

    console.log('\n📈 Course Statistics:');
    console.log('   Total Courses:', stats.course_stats.total);
    console.log('   Completed:', stats.course_stats.completed);
    console.log('   Currently Enrolled:', stats.course_stats.enrolled);
    console.log('   Failed:', stats.course_stats.failed);
    console.log('   Retakes:', stats.course_stats.retakes);

    if (stats.semester_history && stats.semester_history.length > 0) {
      console.log('\n📅 Semester History:');
      stats.semester_history.forEach((sem, index) => {
        console.log(`\n   ${index + 1}. ${sem.semester} ${sem.year}:`);
        console.log(`      Credits: ${sem.total_credits}`);
        console.log(`      Avg Score: ${sem.avg_score}`);
        console.log(`      Courses: ${sem.courses.length}`);
        
        if (sem.courses.length > 0 && index < 2) { // Show details for last 2 semesters
          sem.courses.forEach(course => {
            const scoreInfo = course.score ? `${course.score} (${course.grade})` : 'Chưa có điểm';
            console.log(`         • ${course.code}: ${scoreInfo} - ${course.status}`);
          });
        }
      });
    }

    console.log('\n✅ ALL TESTS PASSED! Academic Stats API is working correctly.\n');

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
testAcademicStatsAPI();
