/**
 * Test API /api/students/grades để xem GPA response
 */

const axios = require('axios');

// Token hợp lệ (user_id=4, student_id=1)
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NCwicm9sZSI6InN0dWRlbnQiLCJpYXQiOjE3MzM3MzMyNTUsImV4cCI6MTczNjMyNTI1NX0.Y-FAKE-TOKEN';

async function testGPAAPI() {
  try {
    console.log('\n🧪 Testing /api/students/grades API...\n');
    
    const response = await axios.get('http://localhost:3000/api/students/grades', {
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });

    const data = response.data;
    
    if (data.success) {
      console.log('✅ API Response thành công!\n');
      console.log('📊 Statistics từ API:');
      console.log('   - Total Courses:', data.data.statistics.totalCourses);
      console.log('   - Passed Courses:', data.data.statistics.passedCourses);
      console.log('   - Total Credits:', data.data.statistics.totalCreditsEarned);
      console.log('   - 🎯 CUMULATIVE GPA:', data.data.statistics.cumulativeGPA);
      
      if (data.data.semesters && data.data.semesters.length > 0) {
        console.log('\n📚 Semesters:');
        data.data.semesters.forEach(sem => {
          console.log(`   - ${sem.semesterDisplay}: GPA=${sem.semesterGPA}, Credits=${sem.semesterCredits}, Courses=${sem.courses.length}`);
        });
      }
    } else {
      console.error('❌ API trả về không thành công:', data.message);
    }

  } catch (error) {
    if (error.response) {
      console.error('❌ API Error:', error.response.status, error.response.data);
    } else {
      console.error('❌ Request Error:', error.message);
    }
  }
}

testGPAAPI();
