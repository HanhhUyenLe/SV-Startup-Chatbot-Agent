const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('ntt_student_support', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

async function checkAndAddGrades() {
  try {
    // Get student info
    const students = await sequelize.query(
      `SELECT u.email, u.full_name, s.id as student_id, s.student_code, s.user_id
       FROM students s 
       JOIN users u ON s.user_id = u.id 
       WHERE u.email = 'student1@ntt.edu.vn'`,
      { type: sequelize.QueryTypes.SELECT }
    );

    if (students.length === 0) {
      console.log('❌ Student not found');
      process.exit(1);
    }

    const student = students[0];
    console.log('✅ Found student:', student.full_name, '-', student.student_code);

    // Check existing grades
    const gradesCount = await sequelize.query(
      `SELECT COUNT(*) as count FROM student_grades WHERE student_id = ${student.student_id}`,
      { type: sequelize.QueryTypes.SELECT }
    );

    console.log('📊 Current grades count:', gradesCount[0].count);

    if (gradesCount[0].count > 0) {
      console.log('✅ Student already has grades');
      process.exit(0);
    }

    // Get courses
    const courses = await sequelize.query(
      'SELECT id, code, name, credits FROM courses LIMIT 10',
      { type: sequelize.QueryTypes.SELECT }
    );

    if (courses.length === 0) {
      console.log('❌ No courses found');
      process.exit(1);
    }

    console.log(`📚 Found ${courses.length} courses, adding grades...`);

    // Add grades for each course
    const grades = [];
    for (let i = 0; i < courses.length; i++) {
      const course = courses[i];
      const semester = i < 5 ? '1' : '2';
      const midterm = 7 + Math.random() * 2; // 7-9
      const final = 7 + Math.random() * 2.5; // 7-9.5
      const total = (midterm * 0.4 + final * 0.6).toFixed(2);
      
      let grade, gpaScore;
      if (total >= 8.5) { grade = 'A'; gpaScore = 4.0; }
      else if (total >= 8.0) { grade = 'B+'; gpaScore = 3.5; }
      else if (total >= 7.0) { grade = 'B'; gpaScore = 3.0; }
      else if (total >= 6.5) { grade = 'C+'; gpaScore = 2.5; }
      else if (total >= 5.5) { grade = 'C'; gpaScore = 2.0; }
      else if (total >= 5.0) { grade = 'D+'; gpaScore = 1.5; }
      else if (total >= 4.0) { grade = 'D'; gpaScore = 1.0; }
      else { grade = 'F'; gpaScore = 0.0; }

      grades.push({
        student_id: student.student_id,
        course_id: course.id,
        course_code: course.code,
        course_name: course.name,
        semester: semester,
        credits: course.credits || 3,
        midterm_score: midterm.toFixed(2),
        final_score: final.toFixed(2),
        total_score: total,
        grade: grade,
        gpa_score: gpaScore,
        status: 'passed'
      });
    }

    // Insert grades
    for (const gradeData of grades) {
      await sequelize.query(
        `INSERT INTO student_grades 
         (student_id, course_id, course_code, course_name, semester, credits, 
          midterm_score, final_score, total_score, grade, gpa_score, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        { 
          replacements: [
            gradeData.student_id, gradeData.course_id, gradeData.course_code, 
            gradeData.course_name, gradeData.semester, gradeData.credits,
            gradeData.midterm_score, gradeData.final_score, gradeData.total_score, 
            gradeData.grade, gradeData.gpa_score, gradeData.status
          ],
          type: sequelize.QueryTypes.INSERT 
        }
      );
    }

    console.log(`✅ Added ${grades.length} grades successfully`);
    console.log(`   - Semester 1: ${grades.filter(g => g.semester === '1').length} courses`);
    console.log(`   - Semester 2: ${grades.filter(g => g.semester === '2').length} courses`);

    const totalCredits = grades.reduce((sum, g) => sum + parseInt(g.credits), 0);
    const totalGPA = grades.reduce((sum, g) => sum + parseFloat(g.gpa_score) * parseInt(g.credits), 0);
    const avgGPA = (totalGPA / totalCredits).toFixed(2);

    console.log(`   - Total credits: ${totalCredits}`);
    console.log(`   - Average GPA: ${avgGPA}`);

    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkAndAddGrades();
