const { sequelize } = require('./src/config/database');

async function updateToITCoursesV2() {
  try {
    await sequelize.authenticate();
    
    console.log('=== CHECKING EXISTING IT COURSE CODES ===\n');
    
    const [existingITCodes] = await sequelize.query(`
      SELECT DISTINCT course_code
      FROM student_grades
      WHERE course_code LIKE 'IT%' OR course_code LIKE 'CS%' OR course_code LIKE 'CNTT%' OR course_code LIKE 'KTPM%'
      ORDER BY course_code
    `);
    
    console.log('Existing IT course codes:', existingITCodes.map(c => c.course_code).join(', '));
    
    console.log('\n=== UPDATING NON-IT COURSES ===\n');
    
    // Use unique IT course codes that don't exist yet
    const courseMapping = {
      'BUS101': { code: 'IT411', name: 'Quản trị dự án phần mềm' },
      'BUS102': { code: 'IT412', name: 'Quản lý hệ thống thông tin doanh nghiệp' },
      'ENG101': { code: 'IT511', name: 'Tiếng Anh chuyên ngành CNTT' },
      'MATH201': { code: 'IT211', name: 'Toán rời rạc cho CNTT' },
      'GDTC101': { code: 'IT611', name: 'Đạo đức nghề nghiệp và An ninh mạng' },
      'PE101': { code: 'IT612', name: 'Kỹ năng mềm cho kỹ sư phần mềm' }
    };
    
    for (const [oldCode, newCourse] of Object.entries(courseMapping)) {
      const [count] = await sequelize.query(`
        SELECT COUNT(*) as cnt FROM student_grades WHERE course_code = :oldCode
      `, { replacements: { oldCode } });
      
      if (count[0].cnt > 0) {
        console.log(`Updating ${oldCode} (${count[0].cnt} records) -> ${newCourse.code}: ${newCourse.name}`);
        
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
        
        // Update courses table
        const [courseExists] = await sequelize.query(`
          SELECT COUNT(*) as cnt FROM courses WHERE code = :oldCode
        `, { replacements: { oldCode } });
        
        if (courseExists[0].cnt > 0) {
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
        
        console.log(`  ✅ Updated ${oldCode} -> ${newCourse.code}`);
      }
    }
    
    console.log('\n=== VERIFICATION ===\n');
    
    const [allCourseCodes] = await sequelize.query(`
      SELECT DISTINCT course_code, course_name
      FROM student_grades
      ORDER BY course_code
      LIMIT 30
    `);
    
    console.log('All course codes in student_grades:');
    allCourseCodes.forEach(c => {
      const prefix = c.course_code.substring(0, 2);
      const isIT = ['IT', 'CS', 'CN', 'KT'].includes(prefix);
      console.log(`  ${c.course_code}: ${c.course_name} ${isIT ? '✅' : '❌'}`);
    });
    
    const [nonITRemaining] = await sequelize.query(`
      SELECT DISTINCT course_code, course_name
      FROM student_grades
      WHERE course_code NOT LIKE 'IT%' 
        AND course_code NOT LIKE 'CS%' 
        AND course_code NOT LIKE 'CNTT%'
        AND course_code NOT LIKE 'KTPM%'
    `);
    
    console.log(`\nRemaining non-IT courses: ${nonITRemaining.length}`);
    if (nonITRemaining.length > 0) {
      nonITRemaining.forEach(c => {
        console.log(`  ⚠️ ${c.course_code}: ${c.course_name}`);
      });
    } else {
      console.log('  ✅ All courses are now IT-related!');
    }
    
    await sequelize.close();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    await sequelize.close();
    process.exit(1);
  }
}

updateToITCoursesV2();
