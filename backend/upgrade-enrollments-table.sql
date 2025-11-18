-- ============================================
-- UPGRADE ENROLLMENTS TABLE
-- ============================================
-- Thêm các cột mới để xử lý học lại và theo dõi số lần học

USE ntt_student_support;

-- Thêm cột attempts (số lần học môn này)
ALTER TABLE enrollments 
ADD COLUMN attempts INT DEFAULT 1 COMMENT 'Số lần học môn này (1 = lần đầu, 2+ = học lại)';

-- Thêm cột is_retake (đánh dấu có phải học lại không)
ALTER TABLE enrollments 
ADD COLUMN is_retake BOOLEAN DEFAULT FALSE COMMENT 'TRUE nếu đây là lần học lại';

-- Thêm cột previous_enrollment_id (tham chiếu đến lần học trước nếu là học lại)
ALTER TABLE enrollments 
ADD COLUMN previous_enrollment_id INT NULL COMMENT 'ID của enrollment trước đó nếu là học lại',
ADD FOREIGN KEY (previous_enrollment_id) REFERENCES enrollments(id) ON DELETE SET NULL;

-- Thêm index cho các cột mới
ALTER TABLE enrollments 
ADD INDEX idx_attempts (attempts),
ADD INDEX idx_is_retake (is_retake);

-- Update existing data (tất cả hiện tại đều là lần đầu học)
UPDATE enrollments SET attempts = 1, is_retake = FALSE WHERE attempts IS NULL;

-- ============================================
-- SEED DATA: Thêm ví dụ về học lại
-- ============================================

-- Giả sử sinh viên đã từng học IT301 trước đó và bị F (failed)
-- Bây giờ đang học lại

SET @test_student_id = (SELECT id FROM students WHERE user_id = (SELECT id FROM users WHERE email = 'sv.test@ntt.edu.vn'));
SET @course_it301_id = (SELECT id FROM courses WHERE code = 'IT301');

-- Tạo enrollment cũ (HK2 2023, failed)
INSERT INTO enrollments (student_id, course_id, semester, academic_year, enrollment_date, status, midterm_score, final_score, total_score, grade, attempts, is_retake)
VALUES 
(@test_student_id, @course_it301_id, 'HK2', 2023, '2023-08-01', 'failed', 4.5, 3.0, 3.5, 'F', 1, FALSE);

-- Lấy ID của enrollment vừa tạo
SET @previous_enrollment = LAST_INSERT_ID();

-- Update enrollment hiện tại của IT301 để đánh dấu là học lại
UPDATE enrollments 
SET attempts = 2, 
    is_retake = TRUE,
    previous_enrollment_id = @previous_enrollment
WHERE student_id = @test_student_id 
  AND course_id = @course_it301_id 
  AND semester = 'HK1' 
  AND academic_year = 2024;

-- Verification query
SELECT 
  e.id,
  e.semester,
  e.academic_year,
  e.status,
  e.attempts,
  e.is_retake,
  e.previous_enrollment_id,
  e.grade,
  c.code as course_code,
  c.name as course_name
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.student_id = @test_student_id
ORDER BY e.academic_year DESC, e.semester DESC, c.code;

-- Summary
SELECT 
  '✅ Enrollments table upgraded!' as message,
  COUNT(*) as total_enrollments,
  SUM(CASE WHEN is_retake = TRUE THEN 1 ELSE 0 END) as retakes,
  MAX(attempts) as max_attempts
FROM enrollments 
WHERE student_id = @test_student_id;
