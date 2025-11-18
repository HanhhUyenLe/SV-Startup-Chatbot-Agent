/**
 * Direct migration runner for student_grades table
 * Run this file directly with: node run-student-grades-migration.js
 */

const { sequelize } = require('./src/config/database');
require('dotenv').config();

async function runMigration() {
  try {
    console.log('🔄 Starting student_grades migration...');
    
    // Test connection first
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Check if table already exists
    const [tables] = await sequelize.query("SHOW TABLES LIKE 'student_grades'");
    if (tables.length > 0) {
      console.log('⚠️  Table student_grades already exists. Skipping creation.');
      
      // Check if sample data exists
      const [rows] = await sequelize.query('SELECT COUNT(*) as count FROM student_grades');
      console.log(`📊 Current records: ${rows[0].count}`);
      
      process.exit(0);
    }

    // Create table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS student_grades (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        course_id INT NULL,
        course_code VARCHAR(20) NOT NULL,
        course_name VARCHAR(255) NOT NULL,
        semester VARCHAR(50) NOT NULL COMMENT 'e.g., HK1-2024-2025, HK2-2024-2025',
        credits INT NOT NULL DEFAULT 3,
        
        attendance_score DECIMAL(5,2) NULL COMMENT 'Điểm chuyên cần (0-10)',
        midterm_score DECIMAL(5,2) NULL COMMENT 'Điểm giữa kỳ (0-10)',
        final_score DECIMAL(5,2) NULL COMMENT 'Điểm cuối kỳ (0-10)',
        total_score DECIMAL(5,2) NULL COMMENT 'Điểm tổng kết (auto-calculated)',
        
        grade ENUM('A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F') NULL COMMENT 'Xếp loại chữ',
        gpa_score DECIMAL(3,2) NULL COMMENT 'Điểm GPA (0.00-4.00)',
        status ENUM('passed', 'failed', 'in_progress', 'incomplete') DEFAULT 'in_progress',
        
        notes TEXT NULL,
        updated_by INT NULL COMMENT 'Admin user_id who last updated',
        grade_date DATE NULL COMMENT 'Date when final grade was assigned',
        
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL,
        
        INDEX idx_student_id (student_id),
        INDEX idx_course_code (course_code),
        INDEX idx_semester (semester),
        INDEX idx_student_semester (student_id, semester),
        UNIQUE KEY unique_student_course_semester (student_id, course_code, semester)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      COMMENT='Bảng quản lý điểm số sinh viên - Admin input, auto-calculate total/grade/GPA'
    `);
    console.log('✅ Table student_grades created successfully');

    // Insert sample data
    console.log('📝 Inserting sample data...');
    
    await sequelize.query(`
      INSERT INTO student_grades 
      (student_id, course_code, course_name, semester, credits, 
       attendance_score, midterm_score, final_score, total_score, 
       grade, gpa_score, status, notes, grade_date, created_at, updated_at)
      VALUES
      -- Sample grades for student_id=1
      (1, 'IT101', 'Lập trình hướng đối tượng (OOP)', 'HK1-2024-2025', 3, 
       9.0, 8.5, 8.0, 8.25, 'B+', 3.5, 'passed', 
       'Hoàn thành tốt, cần cải thiện kỹ năng debug', '2024-12-20', NOW(), NOW()),
      
      (1, 'IT102', 'Cấu trúc dữ liệu & Giải thuật', 'HK1-2024-2025', 4, 
       9.0, 9.0, 9.5, 9.4, 'A+', 4.0, 'passed', 
       'Sinh viên xuất sắc, hiểu sâu về cấu trúc dữ liệu', '2024-12-20', NOW(), NOW()),
      
      (1, 'MATH201', 'Toán rời rạc', 'HK1-2024-2025', 3, 
       8.0, 7.5, 7.0, 7.25, 'B', 3.0, 'passed', 
       'Đạt yêu cầu, cần học thêm về lý thuyết đồ thị', '2024-12-20', NOW(), NOW()),
      
      (1, 'ENG301', 'Tiếng Anh chuyên ngành', 'HK1-2024-2025', 2, 
       9.5, 8.0, 8.5, 8.45, 'A', 3.7, 'passed', 
       'Kỹ năng giao tiếp tốt, từ vựng chuyên ngành phong phú', '2024-12-20', NOW(), NOW()),
      
      (1, 'IT201', 'Machine Learning cơ bản', 'HK2-2024-2025', 4, 
       NULL, NULL, NULL, NULL, NULL, NULL, 'in_progress', 
       'Đang học, chưa có điểm', NULL, NOW(), NOW())
    `);
    
    console.log('✅ Sample data inserted successfully');
    
    // Verify data
    const [grades] = await sequelize.query(`
      SELECT id, student_id, course_code, semester, total_score, grade, gpa_score, status 
      FROM student_grades 
      ORDER BY semester DESC, course_code ASC
    `);
    
    console.log('\n📊 Sample grades inserted:');
    console.table(grades);
    
    // Calculate overall GPA for student_id=1
    const [gpaResult] = await sequelize.query(`
      SELECT 
        SUM(gpa_score * credits) / SUM(credits) as overall_gpa,
        SUM(credits) as total_credits,
        COUNT(*) as total_courses,
        SUM(CASE WHEN status = 'passed' THEN 1 ELSE 0 END) as passed_courses
      FROM student_grades 
      WHERE student_id = 1 AND gpa_score IS NOT NULL
    `);
    
    console.log('\n📈 Student ID 1 - Overall Statistics:');
    console.log(`   GPA: ${parseFloat(gpaResult[0].overall_gpa || 0).toFixed(2)}`);
    console.log(`   Total Credits: ${gpaResult[0].total_credits}`);
    console.log(`   Passed Courses: ${gpaResult[0].passed_courses}/${gpaResult[0].total_courses}`);
    
    console.log('\n✅ Migration completed successfully!');
    console.log('🎯 Next steps:');
    console.log('   1. Test Admin API: POST /api/admin/grades');
    console.log('   2. Test Student API: GET /api/student/grades-v2');
    console.log('   3. Verify Admin-Student sync workflow');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
runMigration();
