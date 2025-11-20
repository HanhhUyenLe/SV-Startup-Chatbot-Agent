/**
 * Check Course - Program - Major relationships
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'ntt_student_support',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

const checkRelationships = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Check if program table has major_id
    const [programCols] = await sequelize.query(`
      SHOW COLUMNS FROM programs
    `);
    console.log('📋 Programs table columns:');
    programCols.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });

    // Check if courses table has major_id
    const [courseCols] = await sequelize.query(`
      SHOW COLUMNS FROM courses
    `);
    console.log('\n📋 Courses table columns:');
    courseCols.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });

    // Check if library_resources has major_id or program_id
    const [libraryColsResult] = await sequelize.query(`
      SHOW TABLES LIKE 'library_resources'
    `);
    
    if (libraryColsResult.length > 0) {
      const [libraryCols] = await sequelize.query(`
        SHOW COLUMNS FROM library_resources
      `);
      console.log('\n📋 Library_resources table columns:');
      libraryCols.forEach(col => {
        console.log(`  - ${col.Field} (${col.Type})`);
      });
    }

    // Check sample data
    const [students] = await sequelize.query(`
      SELECT id, user_id, major_id, student_code
      FROM students
      WHERE major_id IS NOT NULL
      LIMIT 5
    `);
    console.log('\n📊 Sample Students with majors:');
    students.forEach(s => {
      console.log(`  Student ID: ${s.id}, Major ID: ${s.major_id}, Code: ${s.student_code}`);
    });

    const [courses] = await sequelize.query(`
      SELECT id, code, name, program_id
      FROM courses
      LIMIT 5
    `);
    console.log('\n📊 Sample Courses:');
    courses.forEach(c => {
      console.log(`  Course: ${c.code} - ${c.name}, Program ID: ${c.program_id || 'NULL'}`);
    });

    const [programs] = await sequelize.query(`
      SELECT id, code, name, faculty_id
      FROM programs
      LIMIT 5
    `);
    console.log('\n📊 Sample Programs:');
    programs.forEach(p => {
      console.log(`  Program: ${p.code} - ${p.name}, Faculty ID: ${p.faculty_id}`);
    });

    const [majors] = await sequelize.query(`
      SELECT id, code, name, faculty_id
      FROM majors
      LIMIT 5
    `);
    console.log('\n📊 Sample Majors:');
    majors.forEach(m => {
      console.log(`  Major: ${m.code} - ${m.name}, Faculty ID: ${m.faculty_id}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

checkRelationships();
