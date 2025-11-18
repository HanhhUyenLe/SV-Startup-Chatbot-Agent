-- ============================================
-- CREATE ENROLLMENTS TABLE
-- ============================================
-- Table để lưu thông tin sinh viên đăng ký môn học

USE ntt_student_support;

-- Drop table if exists
DROP TABLE IF EXISTS enrollments;

-- Create enrollments table
CREATE TABLE enrollments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  semester VARCHAR(20) NOT NULL COMMENT 'HK1, HK2, HK3',
  academic_year INT NOT NULL COMMENT 'Năm học: 2024, 2025...',
  enrollment_date DATE NOT NULL,
  status ENUM('enrolled', 'dropped', 'completed', 'failed') DEFAULT 'enrolled',
  midterm_score DECIMAL(5,2) NULL,
  final_score DECIMAL(5,2) NULL,
  total_score DECIMAL(5,2) NULL,
  grade VARCHAR(2) NULL COMMENT 'A+, A, B+, B, C+, C, D+, D, F',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  
  UNIQUE KEY unique_enrollment (student_id, course_id, semester, academic_year),
  INDEX idx_student (student_id),
  INDEX idx_course (course_id),
  INDEX idx_semester (semester, academic_year),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED TEST DATA
-- ============================================

-- Get test student ID
SET @test_student_id = (SELECT id FROM students WHERE user_id = (SELECT id FROM users WHERE email = 'sv.test@ntt.edu.vn'));

-- Get course IDs
SET @course1_id = (SELECT id FROM courses WHERE code = 'IT301');
SET @course2_id = (SELECT id FROM courses WHERE code = 'IT302');
SET @course3_id = (SELECT id FROM courses WHERE code = 'IT303');
SET @course4_id = (SELECT id FROM courses WHERE code = 'IT304');
SET @course5_id = (SELECT id FROM courses WHERE code = 'IT305');

-- Insert enrollments for test student (HK1 2024-2025)
INSERT INTO enrollments (
  student_id, 
  course_id, 
  semester, 
  academic_year, 
  enrollment_date,
  status,
  midterm_score,
  final_score,
  total_score,
  grade
) VALUES
-- Course 1: IT301 - Lập trình Web (Đang học)
(@test_student_id, @course1_id, 'HK1', 2024, '2024-09-01', 'enrolled', 8.5, NULL, NULL, NULL),

-- Course 2: IT302 - Cơ sở dữ liệu (Đang học)
(@test_student_id, @course2_id, 'HK1', 2024, '2024-09-01', 'enrolled', 9.0, NULL, NULL, NULL),

-- Course 3: IT303 - Mạng máy tính (Đang học)
(@test_student_id, @course3_id, 'HK1', 2024, '2024-09-01', 'enrolled', 7.5, NULL, NULL, NULL),

-- Course 4: IT304 - Trí tuệ nhân tạo (Đã hoàn thành từ học kỳ trước)
(@test_student_id, @course4_id, 'HK3', 2023, '2024-01-15', 'completed', 8.0, 8.5, 8.3, 'B+'),

-- Course 5: IT305 - Phát triển ứng dụng di động (Đã hoàn thành từ học kỳ trước)
(@test_student_id, @course5_id, 'HK3', 2023, '2024-01-15', 'completed', 9.0, 9.5, 9.3, 'A');

-- ============================================
-- VERIFICATION
-- ============================================

SELECT 
  e.id,
  s.student_code,
  u.full_name as student_name,
  c.code as course_code,
  c.name as course_name,
  e.semester,
  e.academic_year,
  e.status,
  e.midterm_score,
  e.final_score,
  e.total_score,
  e.grade
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN users u ON u.id = s.user_id
JOIN courses c ON c.id = e.course_id
WHERE s.id = @test_student_id
ORDER BY e.academic_year DESC, e.semester, c.code;

-- Summary
SELECT 
  '✅ Enrollments table created' as Status,
  COUNT(*) as Total_Enrollments,
  SUM(CASE WHEN status = 'enrolled' THEN 1 ELSE 0 END) as Currently_Enrolled,
  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as Completed
FROM enrollments
WHERE student_id = @test_student_id;
