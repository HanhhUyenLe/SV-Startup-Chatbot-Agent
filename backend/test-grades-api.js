/**
 * Test complete flow: Backend API -> Frontend display
 */
const express = require('express');
const gradesController = require('./src/controllers/grades.controller');
const { Student } = require('./src/models');
const { sequelize } = require('./src/config/database');

async function testGradesAPI() {
  try {
    await sequelize.authenticate();
    
    console.log('=== TESTING GRADES API CONTROLLER ===\n');
    
    // Mock request object (simulating authenticated student user)
    const student = await Student.findOne({ where: { id: 2 } });
    
    const req = {
      user: { id: student.user_id }
    };
    
    // Mock response object
    let responseData = null;
    const res = {
      json: (data) => {
        responseData = data;
      },
      status: (code) => ({
        json: (data) => {
          responseData = { statusCode: code, ...data };
        }
      })
    };
    
    // Call the controller
    await gradesController.getMyGrades(req, res);
    
    console.log('API Response:');
    console.log(JSON.stringify(responseData, null, 2));
    
    if (responseData.success && responseData.data.semesters.length > 0) {
      console.log('\n✅ SUCCESS! API returns data correctly');
      console.log(`\nSummary:`);
      console.log(`  - Semesters: ${responseData.data.semesters.length}`);
      console.log(`  - Total courses: ${responseData.data.statistics.totalCourses}`);
      console.log(`  - Cumulative GPA: ${responseData.data.statistics.cumulativeGPA}`);
      
      console.log(`\nFirst semester courses:`);
      responseData.data.semesters[0].courses.forEach(c => {
        console.log(`  - ${c.courseCode}: ${c.courseName} | Overall: ${c.overallScore} (${c.grade})`);
      });
    } else {
      console.log('\n❌ FAILED! No data returned');
    }
    
    await sequelize.close();
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    await sequelize.close();
    process.exit(1);
  }
}

testGradesAPI();
