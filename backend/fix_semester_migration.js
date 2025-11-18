/**
 * Fix semester column to allow NULL
 * Run: node fix_semester_migration.js
 */

const mysql = require('mysql2/promise');

async function fixSemesterColumn() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',  // No password for local MySQL
      database: 'ntt_student_support'
    });
    
    console.log('✅ Connected to database');
    
    // Alter semester column to allow NULL
    console.log('\n📝 Altering semester column to allow NULL...');
    await connection.execute(`
      ALTER TABLE schedules 
      MODIFY COLUMN semester VARCHAR(20) NULL 
      COMMENT 'Semester identifier (e.g., "2024-1", "Fall 2024")'
    `);
    console.log('✅ semester column updated to allow NULL');
    
    // Check if academic_year exists
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'ntt_student_support' 
        AND TABLE_NAME = 'schedules' 
        AND COLUMN_NAME = 'academic_year'
    `);
    
    if (columns.length === 0) {
      console.log('\n📝 Adding academic_year column...');
      await connection.execute(`
        ALTER TABLE schedules 
        ADD COLUMN academic_year INT NULL 
        COMMENT 'Academic year (e.g., 2024)'
        AFTER semester
      `);
      console.log('✅ academic_year column added');
    } else {
      console.log('\n✅ academic_year column already exists');
    }
    
    // Verify changes
    console.log('\n📋 Verifying table structure:');
    const [desc] = await connection.execute(`
      SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_COMMENT
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = 'ntt_student_support'
        AND TABLE_NAME = 'schedules'
        AND COLUMN_NAME IN ('semester', 'academic_year')
    `);
    
    console.table(desc);
    
    // Show sample data
    console.log('\n📊 Sample schedules data:');
    const [rows] = await connection.execute(`
      SELECT id, course_id, semester, academic_year, room, day_of_week, status
      FROM schedules
      LIMIT 5
    `);
    console.table(rows);
    
    console.log('\n✅ Migration completed successfully!');
    console.log('🔄 Now restart backend server to apply model changes.');
    
  } catch (error) {
    console.error('❌ Migration error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n✅ Database connection closed');
    }
  }
}

fixSemesterColumn();
