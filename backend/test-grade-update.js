/**
 * Test script to verify grade updates synchronize across all views
 * Tests: Instructor updates grade -> Admin sees it -> Student sees it
 */

const { sequelize } = require('./src/config/database');
const GradesService = require('./src/services/GradesService');

async function testGradeSync() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Test data
    const studentId = 2; // From previous test
    const courseId = 1;
    const instructorUserId = 21; // Real instructor user ID (instructor@ntt.edu.vn)

    console.log('📝 TEST: Update grade via instructor interface');
    console.log(`   Student ID: ${studentId}, Course ID: ${courseId}`);

    // Step 1: Get current grade
    console.log('\n1️⃣ Getting current grade from student_grades table...');
    const [currentGrades] = await sequelize.query(`
      SELECT 
        id, student_id, course_id,
        attendance_score, midterm_score, final_score,
        total_score, grade, status
      FROM student_grades
      WHERE student_id = :studentId AND course_id = :courseId
    `, {
      replacements: { studentId, courseId }
    });

    if (currentGrades.length === 0) {
      console.log('❌ No grade record found for this student/course');
      return;
    }

    console.log('Current grade:', JSON.stringify(currentGrades[0], null, 2));

    // Step 2: Update grade via GradesService (simulating instructor update)
    console.log('\n2️⃣ Updating grade via GradesService.updateStudentGrade()...');
    const newGradeData = {
      attendance_score: 9.5,
      midterm_score: 8.0,
      final_score: 9.0,
      note: 'Test update from instructor interface'
    };

    console.log('New grade data:', newGradeData);

    const result = await GradesService.updateStudentGrade(
      studentId,
      courseId,
      newGradeData,
      instructorUserId
    );

    console.log('\n✅ Grade updated successfully!');
    console.log('Updated grade:', {
      total_score: result.grade.total_score,
      grade: result.grade.grade,
      status: result.grade.status
    });
    console.log('Updated GPA:', result.updatedGPA);

    // Step 3: Verify in database (what admin would see)
    console.log('\n3️⃣ Verifying in database (ADMIN VIEW)...');
    const [adminView] = await sequelize.query(`
      SELECT 
        sg.id,
        s.student_code,
        u.full_name,
        sg.attendance_score,
        sg.midterm_score,
        sg.final_score,
        sg.total_score,
        sg.grade,
        sg.status,
        sg.notes,
        sg.updated_at
      FROM student_grades sg
      JOIN students s ON sg.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE sg.student_id = :studentId AND sg.course_id = :courseId
    `, {
      replacements: { studentId, courseId }
    });

    console.log('Admin view:', JSON.stringify(adminView[0], null, 2));

    // Step 4: Verify student view (what student would see)
    console.log('\n4️⃣ Verifying student view (STUDENT VIEW)...');
    const [studentView] = await sequelize.query(`
      SELECT 
        sg.course_code,
        sg.course_name,
        sg.semester,
        sg.credits,
        sg.attendance_score,
        sg.midterm_score,
        sg.final_score,
        sg.total_score,
        sg.grade,
        sg.status,
        s.gpa as current_gpa
      FROM student_grades sg
      JOIN students s ON sg.student_id = s.id
      WHERE sg.student_id = :studentId AND sg.course_id = :courseId
    `, {
      replacements: { studentId, courseId }
    });

    console.log('Student view:', JSON.stringify(studentView[0], null, 2));

    // Step 5: Check if all views match
    console.log('\n5️⃣ Verifying synchronization...');
    const gradeFromService = parseFloat(result.grade.total_score);
    const gradeFromAdmin = parseFloat(adminView[0].total_score);
    const gradeFromStudent = parseFloat(studentView[0].total_score);

    console.log(`Service: ${gradeFromService}`);
    console.log(`Admin:   ${gradeFromAdmin}`);
    console.log(`Student: ${gradeFromStudent}`);

    if (gradeFromService === gradeFromAdmin && gradeFromAdmin === gradeFromStudent) {
      console.log('\n✅ SUCCESS! All three views are synchronized!');
      console.log(`   Total Score: ${gradeFromService}`);
      console.log(`   Letter Grade: ${result.grade.grade}`);
      console.log(`   Updated GPA: ${result.updatedGPA}`);
    } else {
      console.log('\n❌ FAIL! Views are NOT synchronized!');
    }

    await sequelize.close();
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
    await sequelize.close();
    process.exit(1);
  }
}

testGradeSync();
