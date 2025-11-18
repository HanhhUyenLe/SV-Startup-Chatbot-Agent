-- ========================================
-- NTT STUDENT SUPPORT PLATFORM
-- Sample Data for Dashboard Testing
-- Created: November 14, 2025
-- Purpose: Populate test data for student1-4
-- ========================================

USE ntt_student_support;

-- ========================================
-- CLEANUP (Optional - chỉ xóa nếu cần reset)
-- ========================================
-- DELETE FROM tuition_payments WHERE student_id IN (7, 8, 9, 10);
-- DELETE FROM exam_results WHERE student_id IN (7, 8, 9, 10);
-- DELETE FROM attendance_records WHERE student_id IN (7, 8, 9, 10);
-- DELETE FROM course_schedules WHERE student_id IN (7, 8, 9, 10);

-- ========================================
-- 1. INSERT SAMPLE COURSES (if not exist)
-- ========================================
INSERT IGNORE INTO courses (id, code, course_name, credits, description, status, created_at) VALUES
(1, 'CS101', 'Lập trình căn bản', 3, 'Môn học lập trình cơ bản với Python', 'active', NOW()),
(2, 'MATH101', 'Toán cao cấp 1', 4, 'Đại số tuyến tính và giải tích', 'active', NOW()),
(3, 'ENG101', 'Tiếng Anh 1', 3, 'Tiếng Anh giao tiếp cơ bản', 'active', NOW()),
(4, 'GDTC101', 'Giáo dục thể chất', 2, 'Rèn luyện sức khỏe', 'active', NOW()),
(5, 'PHY101', 'Vật lý đại cương', 3, 'Cơ học và nhiệt học', 'active', NOW()),
(6, 'CHEM101', 'Hóa học đại cương', 3, 'Hóa học cơ bản', 'active', NOW()),
(7, 'CS102', 'Cấu trúc dữ liệu', 3, 'Danh sách, cây, đồ thị', 'active', NOW()),
(8, 'DB101', 'Cơ sở dữ liệu', 3, 'SQL và quản trị CSDL', 'active', NOW());

-- ========================================
-- 2. COURSE SCHEDULES FOR STUDENT 1-4
-- Student IDs: 7, 8, 9, 10 (from create_test_students.py)
-- Using course codes to find actual course IDs
-- ========================================

-- Student 1 (ID: 7) - 5 courses
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 7, id, 'monday', '07:30', '09:15', 'A101', 'Nhà A', 1, 2024, 'active'
FROM courses WHERE code = 'CS101' OR code = 'IT101' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 7, id, 'monday', '09:30', '11:15', 'B202', 'Nhà B', 1, 2024, 'active'
FROM courses WHERE code = 'MATH101' OR code LIKE 'MATH%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 7, id, 'tuesday', '13:30', '15:15', 'C301', 'Nhà C', 1, 2024, 'active'
FROM courses WHERE code = 'ENG101' OR code LIKE 'ENG%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 7, id, 'wednesday', '07:30', '09:15', 'D101', 'Nhà D', 1, 2024, 'active'
FROM courses WHERE code = 'PHY101' OR code LIKE 'PHY%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 7, id, 'friday', '15:15', '17:00', 'SÂN VẬN ĐỘNG', 'Khu thể thao', 1, 2024, 'active'
FROM courses WHERE code = 'GDTC101' OR code LIKE 'GD%' LIMIT 1;

-- Student 2 (ID: 8) - 5 courses
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 8, id, 'monday', '07:30', '09:15', 'A101', 'Nhà A', 1, 2024, 'active'
FROM courses WHERE code = 'CS101' OR code = 'IT101' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 8, id, 'tuesday', '09:30', '11:15', 'E201', 'Nhà E', 1, 2024, 'active'
FROM courses WHERE code = 'CHEM101' OR code LIKE 'CHEM%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 8, id, 'wednesday', '13:30', '15:15', 'A102', 'Nhà A', 1, 2024, 'active'
FROM courses WHERE code = 'CS102' OR code = 'IT102' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 8, id, 'thursday', '07:30', '09:15', 'B202', 'Nhà B', 1, 2024, 'active'
FROM courses WHERE code = 'MATH101' OR code LIKE 'MATH%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 8, id, 'friday', '15:15', '17:00', 'SÂN VẬN ĐỘNG', 'Khu thể thao', 1, 2024, 'active'
FROM courses WHERE code = 'GDTC101' OR code LIKE 'GD%' LIMIT 1;

-- Student 3 (ID: 9) - 4 courses
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 9, id, 'monday', '13:30', '15:15', 'F101', 'Nhà F', 1, 2024, 'active'
FROM courses WHERE code = 'DB101' OR code LIKE 'DB%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 9, id, 'tuesday', '13:30', '15:15', 'C301', 'Nhà C', 1, 2024, 'active'
FROM courses WHERE code = 'ENG101' OR code LIKE 'ENG%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 9, id, 'wednesday', '07:30', '09:15', 'D101', 'Nhà D', 1, 2024, 'active'
FROM courses WHERE code = 'PHY101' OR code LIKE 'PHY%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 9, id, 'thursday', '15:15', '17:00', 'SÂN VẬN ĐỘNG', 'Khu thể thao', 1, 2024, 'active'
FROM courses WHERE code = 'GDTC101' OR code LIKE 'GD%' LIMIT 1;

-- Student 4 (ID: 10) - 5 courses
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 10, id, 'monday', '09:30', '11:15', 'A102', 'Nhà A', 1, 2024, 'active'
FROM courses WHERE code = 'CS102' OR code = 'IT102' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 10, id, 'monday', '13:30', '15:15', 'B202', 'Nhà B', 1, 2024, 'active'
FROM courses WHERE code = 'MATH101' OR code LIKE 'MATH%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 10, id, 'wednesday', '13:30', '15:15', 'F101', 'Nhà F', 1, 2024, 'active'
FROM courses WHERE code = 'DB101' OR code LIKE 'DB%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 10, id, 'thursday', '09:30', '11:15', 'C301', 'Nhà C', 1, 2024, 'active'
FROM courses WHERE code = 'ENG101' OR code LIKE 'ENG%' LIMIT 1;

INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
SELECT 10, id, 'friday', '15:15', '17:00', 'SÂN VẬN ĐỘNG', 'Khu thể thao', 1, 2024, 'active'
FROM courses WHERE code = 'GDTC101' OR code LIKE 'GD%' LIMIT 1;

-- ========================================
-- 3. ATTENDANCE RECORDS (Last 8 weeks)
-- Generate attendance for each student's courses
-- ========================================

-- Student 1: 80% attendance (32/40 present)
-- Insert 8 attendance records per course (8 weeks * 5 courses = 40 total, 32 present)
INSERT INTO attendance_records (student_id, course_id, attendance_date, status, semester, year)
SELECT 
  cs.student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY) as attendance_date,
  CASE 
    WHEN seq.n % 5 = 0 THEN 'absent'  -- Every 5th week absent (20% absence rate)
    ELSE 'present'
  END as status,
  1 as semester,
  2024 as year
FROM course_schedules cs
CROSS JOIN (
  SELECT 0 as n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
) seq
WHERE cs.student_id = 7
  AND DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY) >= DATE_SUB(CURDATE(), INTERVAL 60 DAY);

-- Student 2: 95% attendance (38/40 present)  
INSERT INTO attendance_records (student_id, course_id, attendance_date, status, semester, year)
SELECT 
  cs.student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY),
  CASE 
    WHEN seq.n % 20 = 0 THEN 'absent'  -- Every 20th week absent (5% absence)
    ELSE 'present'
  END,
  1, 2024
FROM course_schedules cs
CROSS JOIN (
  SELECT 0 as n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
) seq
WHERE cs.student_id = 8
  AND DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY) >= DATE_SUB(CURDATE(), INTERVAL 60 DAY);

-- Student 3: 70% attendance (28/40 present)
INSERT INTO attendance_records (student_id, course_id, attendance_date, status, semester, year)
SELECT 
  cs.student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY),
  CASE 
    WHEN seq.n % 3 = 0 THEN 'absent'  -- Every 3rd week absent (30% absence)
    ELSE 'present'
  END,
  1, 2024
FROM course_schedules cs
CROSS JOIN (
  SELECT 0 as n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
) seq
WHERE cs.student_id = 9
  AND DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY) >= DATE_SUB(CURDATE(), INTERVAL 60 DAY);

-- Student 4: 90% attendance (36/40 present)
INSERT INTO attendance_records (student_id, course_id, attendance_date, status, semester, year)
SELECT 
  cs.student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY),
  CASE 
    WHEN seq.n % 10 = 0 THEN 'absent'  -- Every 10th week absent (10% absence)
    ELSE 'present'
  END,
  1, 2024
FROM course_schedules cs
CROSS JOIN (
  SELECT 0 as n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
) seq
WHERE cs.student_id = 10
  AND DATE_SUB(CURDATE(), INTERVAL seq.n * 7 DAY) >= DATE_SUB(CURDATE(), INTERVAL 60 DAY);

-- ========================================
-- 4. UPCOMING EXAMS (Next 1-2 months)
-- Insert exams for available courses
-- ========================================

-- Get first 7 courses and create exams for them
INSERT INTO exams 
(course_id, exam_type, exam_name, exam_date, exam_time, duration, room, building, semester, year, status)
SELECT 
  id as course_id,
  'final' as exam_type,
  CONCAT('Thi cuối kỳ ', course_name) as exam_name,
  DATE_ADD(CURDATE(), INTERVAL (7 + (id % 4) * 7) DAY) as exam_date,
  CASE (id % 3)
    WHEN 0 THEN '07:30'
    WHEN 1 THEN '09:30'
    ELSE '13:30'
  END as exam_time,
  CASE exam_type
    WHEN 'final' THEN 120
    ELSE 90
  END as duration,
  CONCAT('A', (100 + id)) as room,
  'Nhà A' as building,
  1 as semester,
  2024 as year,
  'scheduled' as status
FROM courses
WHERE status = 'active'
LIMIT 7;

-- ========================================
-- 5. TUITION PAYMENTS
-- ========================================
INSERT INTO tuition_payments 
(student_id, semester, year, total_fee, paid_amount, due_date, payment_status, payment_date, payment_method, transaction_id) 
VALUES
-- Student 1: Partial payment (10M debt)
(7, 1, 2024, 25000000.00, 15000000.00, '2024-12-31', 'partial', '2024-10-15', 'bank_transfer', 'TXN2024101501'),
-- Student 2: Fully paid
(8, 1, 2024, 25000000.00, 25000000.00, '2024-12-31', 'paid', '2024-09-30', 'bank_transfer', 'TXN2024093001'),
-- Student 3: Unpaid
(9, 1, 2024, 25000000.00, 0.00, '2024-12-31', 'unpaid', NULL, NULL, NULL),
-- Student 4: Partial payment (5M debt)
(10, 1, 2024, 25000000.00, 20000000.00, '2024-12-31', 'partial', '2024-11-01', 'cash', 'TXN2024110101');

-- ========================================
-- VERIFICATION QUERIES
-- ========================================

-- Check course schedules count
SELECT 'Course Schedules' AS table_name, COUNT(*) AS total_rows,
  SUM(CASE WHEN student_id = 7 THEN 1 ELSE 0 END) AS student1,
  SUM(CASE WHEN student_id = 8 THEN 1 ELSE 0 END) AS student2,
  SUM(CASE WHEN student_id = 9 THEN 1 ELSE 0 END) AS student3,
  SUM(CASE WHEN student_id = 10 THEN 1 ELSE 0 END) AS student4
FROM course_schedules
WHERE student_id IN (7, 8, 9, 10);

-- Check attendance records count
SELECT 'Attendance Records' AS table_name, COUNT(*) AS total_rows,
  SUM(CASE WHEN student_id = 7 THEN 1 ELSE 0 END) AS student1,
  SUM(CASE WHEN student_id = 8 THEN 1 ELSE 0 END) AS student2,
  SUM(CASE WHEN student_id = 9 THEN 1 ELSE 0 END) AS student3,
  SUM(CASE WHEN student_id = 10 THEN 1 ELSE 0 END) AS student4
FROM attendance_records
WHERE student_id IN (7, 8, 9, 10);

-- Check exams count
SELECT 'Exams' AS table_name, COUNT(*) AS total_rows,
  COUNT(CASE WHEN status = 'scheduled' THEN 1 END) AS scheduled,
  COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed
FROM exams;

-- Check tuition payments
SELECT 'Tuition Payments' AS table_name, COUNT(*) AS total_rows,
  SUM(total_fee) AS total_fees,
  SUM(paid_amount) AS total_paid,
  SUM(debt_amount) AS total_debt
FROM tuition_payments
WHERE student_id IN (7, 8, 9, 10);

-- ========================================
-- SUCCESS MESSAGE
-- ========================================
SELECT '✅ Sample data inserted successfully!' AS status,
       'Data ready for student IDs: 7, 8, 9, 10' AS message;
