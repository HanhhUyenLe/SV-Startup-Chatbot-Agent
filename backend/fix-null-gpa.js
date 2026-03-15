/**
 * Fix grade record có gpa_score = NULL
 */

require('dotenv').config({ path: '.env' });
const { Sequelize } = require('sequelize');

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

async function fixNullGPAScore() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Tìm records có gpa_score NULL
    const [nullRecords] = await sequelize.query(`
      SELECT id, student_id, course_id, grade, gpa_score
      FROM student_grades
      WHERE student_id = 1 AND (gpa_score IS NULL OR gpa_score = 0)
    `);

    console.log(`🔍 Found ${nullRecords.length} records with NULL/0 gpa_score:\n`);
    nullRecords.forEach(r => {
      console.log(`   ID=${r.id}: grade=${r.grade}, gpa_score=${r.gpa_score}`);
    });

    if (nullRecords.length === 0) {
      console.log('\n✅ No records to fix!');
      await sequelize.close();
      return;
    }

    // Grade mapping
    const gradeMap = {
      'A+': 4.0, 'A': 3.7,
      'B+': 3.5, 'B': 3.0,
      'C+': 2.5, 'C': 2.0,
      'D+': 1.5, 'D': 1.0,
      'F': 0.0
    };

    console.log('\n🔧 Fixing records...\n');

    for (const record of nullRecords) {
      const correctGPA = gradeMap[record.grade] || 0;
      
      await sequelize.query(`
        UPDATE student_grades
        SET gpa_score = ?
        WHERE id = ?
      `, {
        replacements: [correctGPA, record.id]
      });

      console.log(`   ✅ ID=${record.id}: grade=${record.grade} → gpa_score=${correctGPA}`);
    }

    console.log('\n✅ All records fixed!');
    console.log('\n🔄 Re-calculating student GPA...\n');

    // Trigger recalculation by updating a dummy field
    await sequelize.query(`
      UPDATE student_grades
      SET updated_at = NOW()
      WHERE id = ?
    `, {
      replacements: [nullRecords[0].id]
    });

    console.log('✅ GPA recalculation triggered!');

    await sequelize.close();

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

fixNullGPAScore();
