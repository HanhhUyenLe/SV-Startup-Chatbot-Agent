/**
 * Test script để kiểm tra GPA sync
 * Run: node backend/test-gpa-sync.js
 */

require('dotenv').config();
const { sequelize } = require('./src/config/database');
const Student = require('./src/models/student.model');
const StudentGrade = require('./src/models/student-grade.model');
const GradeService = require('./src/services/GradeService');

async function testGPASync() {
  try {
    console.log('🧪 Testing GPA synchronization...\n');

    // Test 1: Check database connection
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Test 2: Find a student with grades
    const studentWithGrades = await StudentGrade.findOne({
      attributes: ['student_id'],
      group: ['student_id'],
      raw: true
    });

    if (!studentWithGrades) {
      console.log('⚠️  No student grades found in database');
      process.exit(0);
    }

    const studentId = studentWithGrades.student_id;
    console.log(`📝 Testing with student ID: ${studentId}\n`);

    // Test 3: Get current GPA from students table
    const studentBefore = await Student.findByPk(studentId);
    console.log(`📊 GPA trước khi tính lại: ${studentBefore.gpa}`);

    // Test 4: Get all grades for this student
    const grades = await StudentGrade.findAll({
      where: { student_id: studentId }
    });
    console.log(`📚 Số môn học: ${grades.length}`);

    // Test 5: Calculate GPA manually
    let totalPoints = 0;
    let totalCredits = 0;
    
    grades.forEach(g => {
      const gpaScore = parseFloat(g.gpa_score) || 0;
      const credits = parseInt(g.credits) || 0;
      
      if (gpaScore > 0 && credits > 0) {
        totalPoints += gpaScore * credits;
        totalCredits += credits;
        console.log(`  - ${g.course_code || 'N/A'}: Grade=${g.grade}, GPA=${gpaScore}, Credits=${credits}, course_id=${g.course_id}`);
      } else {
        console.log(`  - ${g.course_code || 'N/A'}: SKIPPED (no GPA or credits)`);
      }
    });

    const calculatedGPA = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
    console.log(`\n🧮 GPA tính toán: ${calculatedGPA}`);
    console.log(`   Total credits: ${totalCredits}`);
    console.log(`   Total points: ${totalPoints.toFixed(2)}`);

    // Test 6: Use GradeService to recalculate
    console.log('\n🔄 Đang tính lại GPA bằng GradeService...');
    const result = await GradeService.updateStudentGPA(studentId);
    console.log(`✅ GPA từ GradeService: ${result.gpa}`);

    // Test 7: Verify update in database
    const studentAfter = await Student.findByPk(studentId);
    console.log(`📊 GPA sau khi cập nhật: ${studentAfter.gpa}\n`);

    // Summary
    console.log('📋 SUMMARY:');
    console.log(`   GPA cũ trong DB: ${studentBefore.gpa}`);
    console.log(`   GPA tính thủ công: ${calculatedGPA}`);
    console.log(`   GPA từ Service: ${result.gpa}`);
    console.log(`   GPA mới trong DB: ${studentAfter.gpa}`);
    
    if (studentAfter.gpa == result.gpa && result.gpa == calculatedGPA) {
      console.log('\n✅ GPA ĐỒNG BỘ CHÍNH XÁC!');
    } else {
      console.log('\n❌ GPA KHÔNG ĐỒNG BỘ!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testGPASync();
