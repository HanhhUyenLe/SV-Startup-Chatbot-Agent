const { sequelize } = require('./src/config/database');

async function updateToITCourses() {
  try {
    await sequelize.authenticate();
    
    console.log('=== CURRENT NON-IT COURSES ===\n');
    
    const [nonITCourses] = await sequelize.query(`
      SELECT DISTINCT course_code, course_name, COUNT(*) as usage_count
      FROM student_grades
      WHERE course_code NOT LIKE 'IT%' 
        AND course_code NOT LIKE 'CS%' 
        AND course_code NOT LIKE 'CNTT%'
        AND course_code NOT LIKE 'KTPM%'
      GROUP BY course_code, course_name
      ORDER BY course_code
    `);
    
    console.log('Non-IT courses found:', nonITCourses.length);
    nonITCourses.forEach(c => {
      console.log(`  ${c.course_code}: ${c.course_name} (used ${c.usage_count} times)`);
    });
    
    console.log('\n=== UPDATING TO IT COURSES ===\n');
    
    // Mapping non-IT to IT courses
    const courseMapping = {
      'BUS101': { code: 'IT401', name: 'Quản trị dự án công nghệ thông tin' },
      'BUS102': { code: 'IT402', name: 'Quản lý hệ thống thông tin' },
      'ENG101': { code: 'IT501', name: 'Tiếng Anh chuyên ngành CNTT' },
      'MATH201': { code: 'IT201', name: 'Toán rời rạc cho CNTT' },
      'GDTC101': { code: 'IT601', name: 'Đạo đức và Pháp luật trong CNTT' }
    };
    
    for (const [oldCode, newCourse] of Object.entries(courseMapping)) {
      console.log(`Updating ${oldCode} -> ${newCourse.code}: ${newCourse.name}`);
      
      // Update student_grades
      await sequelize.query(`
        UPDATE student_grades
        SET course_code = :newCode,
            course_name = :newName
        WHERE course_code = :oldCode
      `, {
        replacements: {
          oldCode: oldCode,
          newCode: newCourse.code,
          newName: newCourse.name
        }
      });
      
      // Update courses table if exists
      await sequelize.query(`
        UPDATE courses
        SET code = :newCode,
            name = :newName
        WHERE code = :oldCode
      `, {
        replacements: {
          oldCode: oldCode,
          newCode: newCourse.code,
          newName: newCourse.name
        }
      });
    }
    
    console.log('\n=== VERIFICATION ===\n');
    
    const [updatedGrades] = await sequelize.query(`
      SELECT DISTINCT course_code, course_name
      FROM student_grades
      WHERE student_id = 2
      ORDER BY course_code
    `);
    
    console.log('Student 2 courses after update:');
    updatedGrades.forEach(c => {
      console.log(`  ${c.course_code}: ${c.course_name}`);
    });
    
    console.log('\n=== CHECKING ALL COURSES ===\n');
    
    const [allCourses] = await sequelize.query(`
      SELECT code, name
      FROM courses
      WHERE code NOT LIKE 'IT%' 
        AND code NOT LIKE 'CS%' 
        AND code NOT LIKE 'CNTT%'
        AND code NOT LIKE 'KTPM%'
      LIMIT 20
    `);
    
    console.log(`Remaining non-IT courses in courses table: ${allCourses.length}`);
    allCourses.forEach(c => {
      console.log(`  ${c.code}: ${c.name}`);
    });
    
    await sequelize.close();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

updateToITCourses();
