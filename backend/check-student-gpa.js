/**
 * Kiểm tra GPA trong database
 */

require('dotenv').config({ path: '.env' });
const { Sequelize, DataTypes } = require('sequelize');

// Kết nối database
const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false
  }
);

async function checkGPA() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Query student_id=1
    const [students] = await sequelize.query(`
      SELECT 
        s.id,
        s.student_code,
        u.full_name,
        s.gpa as student_table_gpa
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = 1
    `);

    if (students.length === 0) {
      console.log('❌ Không tìm thấy student_id=1');
      return;
    }

    const student = students[0];
    console.log('👤 Student Info:');
    console.log('   - ID:', student.id);
    console.log('   - Code:', student.student_code);
    console.log('   - Name:', student.full_name);
    console.log('   - 🎯 GPA (bảng students):', student.student_table_gpa);

    // Tính GPA thủ công từ student_grades
    const [grades] = await sequelize.query(`
      SELECT 
        g.id,
        g.course_id,
        c.code as course_code,
        c.name as course_name,
        g.grade,
        g.gpa_score,
        c.credits
      FROM student_grades g
      LEFT JOIN courses c ON g.course_id = c.id
      WHERE g.student_id = 1
      ORDER BY g.created_at DESC
    `);

    console.log(`\n📚 Total Grades: ${grades.length}\n`);

    let totalPoints = 0;
    let totalCredits = 0;

    grades.forEach(g => {
      const gpaScore = parseFloat(g.gpa_score) || 0;
      const credits = g.credits || 0;
      
      console.log(`   ${g.course_code || 'N/A'} (${g.semester}/${g.year}): grade=${g.grade}, gpa_score=${gpaScore}, credits=${credits}`);
      
      if (gpaScore > 0 && credits > 0) {
        totalPoints += gpaScore * credits;
        totalCredits += credits;
      }
    });

    const calculatedGPA = totalCredits > 0 ? totalPoints / totalCredits : 0;

    console.log('\n📊 SUMMARY:');
    console.log('   - Total Points:', totalPoints.toFixed(2));
    console.log('   - Total Credits:', totalCredits);
    console.log('   - 🧮 Calculated GPA:', calculatedGPA.toFixed(2));
    console.log('   - 💾 Database GPA:', parseFloat(student.student_table_gpa).toFixed(2));
    
    if (Math.abs(calculatedGPA - student.student_table_gpa) < 0.01) {
      console.log('\n✅ GPA ĐỒNG BỘ!');
    } else {
      console.log('\n❌ GPA KHÔNG ĐỒNG BỘ!');
      console.log(`   Expected: ${calculatedGPA.toFixed(2)}, Got: ${parseFloat(student.student_table_gpa).toFixed(2)}`);
    }

    await sequelize.close();

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkGPA();
