"""
Create simplified insert script using actual course codes from database
"""

# Courses that exist: IT101-IT401, BUS101-BUS102

sql_content = """-- ========================================
-- NTT STUDENT SUPPORT PLATFORM
-- Dashboard Sample Data Insertion
-- For Students: 7, 8, 9, 10
-- ========================================

-- ========================================
-- 1. ENSURE COURSES EXIST (Use existing IT and BUS courses)
-- ========================================
-- Courses already exist in database:
-- IT101, IT102, IT201, IT202, IT301, IT302, IT303, IT401
-- BUS101, BUS102

-- ========================================
-- 2. COURSE SCHEDULES FOR STUDENTS
-- Student IDs: 7, 8, 9, 10
-- ========================================

-- Student 1 (ID: 7) - 5 courses (IT focus)
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
VALUES
(7, 1, 'monday', '07:30', '09:15', 'A101', 'Nhà A', 1, 2024, 'active'),
(7, 2, 'monday', '09:30', '11:15', 'B202', 'Nhà B', 1, 2024, 'active'),
(7, 3, 'tuesday', '13:30', '15:15', 'C303', 'Nhà C', 1, 2024, 'active'),
(7, 4, 'wednesday', '07:30', '09:15', 'D104', 'Nhà D', 1, 2024, 'active'),
(7, 5, 'thursday', '09:30', '11:15', 'E205', 'Nhà E', 1, 2024, 'active');

-- Student 2 (ID: 8) - 5 courses (mix IT and BUS)
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
VALUES
(8, 1, 'monday', '07:30', '09:15', 'F101', 'Nhà F', 1, 2024, 'active'),
(8, 2, 'monday', '13:30', '15:15', 'A102', 'Nhà A', 1, 2024, 'active'),
(8, 9, 'tuesday', '07:30', '09:15', 'B201', 'Nhà B', 1, 2024, 'active'),
(8, 3, 'wednesday', '09:30', '11:15', 'C302', 'Nhà C', 1, 2024, 'active'),
(8, 10, 'friday', '13:30', '15:15', 'D103', 'Nhà D', 1, 2024, 'active');

-- Student 3 (ID: 9) - 4 courses (lighter load)
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
VALUES
(9, 1, 'monday', '09:30', '11:15', 'E201', 'Nhà E', 1, 2024, 'active'),
(9, 2, 'tuesday', '07:30', '09:15', 'F102', 'Nhà F', 1, 2024, 'active'),
(9, 3, 'wednesday', '13:30', '15:15', 'A103', 'Nhà A', 1, 2024, 'active'),
(9, 4, 'thursday', '07:30', '09:15', 'B203', 'Nhà B', 1, 2024, 'active');

-- Student 4 (ID: 10) - 5 courses (IT and BUS)
INSERT INTO course_schedules 
(student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status) 
VALUES
(10, 5, 'monday', '13:30', '15:15', 'C301', 'Nhà C', 1, 2024, 'active'),
(10, 6, 'tuesday', '09:30', '11:15', 'D102', 'Nhà D', 1, 2024, 'active'),
(10, 9, 'tuesday', '13:30', '15:15', 'E202', 'Nhà E', 1, 2024, 'active'),
(10, 7, 'wednesday', '07:30', '09:15', 'F103', 'Nhà F', 1, 2024, 'active'),
(10, 10, 'friday', '09:30', '11:15', 'A104', 'Nhà A', 1, 2024, 'active');


-- ========================================
-- 3. ATTENDANCE RECORDS
-- Generate 8 weeks of attendance for each student's courses
-- Student 1: 80% attendance (warning level)
-- Student 2: 95% attendance (good)
-- Student 3: 70% attendance (critical - below 75%)  
-- Student 4: 90% attendance (good)
-- ========================================

-- Student 1 (ID: 7) - 80% attendance
-- 5 courses × 8 weeks = 40 classes, present in 32 (80%)
INSERT INTO attendance_records 
(student_id, course_id, attendance_date, class_time, status, note)
SELECT 
  7 as student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL (8 - week_num) WEEK) + INTERVAL (DAYOFWEEK('2024-01-01') - 1) DAY as attendance_date,
  cs.start_time as class_time,
  CASE WHEN RAND() < 0.80 THEN 'present' ELSE 'absent' END as status,
  CASE WHEN RAND() < 0.80 THEN NULL ELSE 'Vắng không phép' END as note
FROM course_schedules cs
CROSS JOIN (
  SELECT 1 as week_num UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 
  UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
) weeks
WHERE cs.student_id = 7;

-- Student 2 (ID: 8) - 95% attendance  
INSERT INTO attendance_records 
(student_id, course_id, attendance_date, class_time, status, note)
SELECT 
  8 as student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL (8 - week_num) WEEK) + INTERVAL (DAYOFWEEK('2024-01-01') - 1) DAY as attendance_date,
  cs.start_time as class_time,
  CASE WHEN RAND() < 0.95 THEN 'present' ELSE 'absent' END as status,
  CASE WHEN RAND() < 0.95 THEN NULL ELSE 'Vắng có phép' END as note
FROM course_schedules cs
CROSS JOIN (
  SELECT 1 as week_num UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 
  UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
) weeks
WHERE cs.student_id = 8;

-- Student 3 (ID: 9) - 70% attendance (CRITICAL)
INSERT INTO attendance_records 
(student_id, course_id, attendance_date, class_time, status, note)
SELECT 
  9 as student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL (8 - week_num) WEEK) + INTERVAL (DAYOFWEEK('2024-01-01') - 1) DAY as attendance_date,
  cs.start_time as class_time,
  CASE WHEN RAND() < 0.70 THEN 'present' ELSE 'absent' END as status,
  CASE WHEN RAND() < 0.70 THEN NULL ELSE 'Vắng không phép' END as note
FROM course_schedules cs
CROSS JOIN (
  SELECT 1 as week_num UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 
  UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
) weeks
WHERE cs.student_id = 9;

-- Student 4 (ID: 10) - 90% attendance
INSERT INTO attendance_records 
(student_id, course_id, attendance_date, class_time, status, note)
SELECT 
  10 as student_id,
  cs.course_id,
  DATE_SUB(CURDATE(), INTERVAL (8 - week_num) WEEK) + INTERVAL (DAYOFWEEK('2024-01-01') - 1) DAY as attendance_date,
  cs.start_time as class_time,
  CASE WHEN RAND() < 0.90 THEN 'present' ELSE 'late' END as status,
  CASE WHEN RAND() < 0.90 THEN NULL ELSE 'Đi muộn' END as note
FROM course_schedules cs
CROSS JOIN (
  SELECT 1 as week_num UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 
  UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
) weeks
WHERE cs.student_id = 10;


-- ========================================
-- 4. UPCOMING EXAMS (Next 1-2 months)
-- Using existing course IDs
-- ========================================
INSERT INTO exams 
(course_id, exam_type, exam_name, exam_date, exam_time, duration, room, building, semester, year, status) 
VALUES
-- Week 1 (7 days from now)
(1, 'final', 'Thi cuối kỳ Lập trình căn bản', DATE_ADD(CURDATE(), INTERVAL 7 DAY), '07:30', 90, 'A101', 'Nhà A', 1, 2024, 'scheduled'),
-- Week 2 (14 days from now)
(2, 'final', 'Thi cuối kỳ Cấu trúc dữ liệu', DATE_ADD(CURDATE(), INTERVAL 14 DAY), '09:30', 120, 'B201', 'Nhà B', 1, 2024, 'scheduled'),
(3, 'final', 'Thi cuối kỳ Lập trình hướng đối tượng', DATE_ADD(CURDATE(), INTERVAL 15 DAY), '13:30', 90, 'C301', 'Nhà C', 1, 2024, 'scheduled'),
-- Week 3 (21 days from now)
(4, 'final', 'Thi cuối kỳ Cơ sở dữ liệu', DATE_ADD(CURDATE(), INTERVAL 21 DAY), '07:30', 120, 'D101', 'Nhà D', 1, 2024, 'scheduled'),
(5, 'final', 'Thi cuối kỳ Lập trình Web', DATE_ADD(CURDATE(), INTERVAL 22 DAY), '09:30', 120, 'E201', 'Nhà E', 1, 2024, 'scheduled'),
-- Week 4 (28 days from now)
(9, 'final', 'Thi cuối kỳ Kinh tế vi mô', DATE_ADD(CURDATE(), INTERVAL 28 DAY), '13:30', 90, 'A102', 'Nhà A', 1, 2024, 'scheduled'),
(10, 'final', 'Thi cuối kỳ Quản trị học', DATE_ADD(CURDATE(), INTERVAL 29 DAY), '07:30', 120, 'F101', 'Nhà F', 1, 2024, 'scheduled');


-- ========================================
-- 5. TUITION PAYMENTS
-- ========================================
INSERT INTO tuition_payments 
(student_id, semester, year, total_fee, paid_amount, payment_status, payment_date, payment_method, note) 
VALUES
-- Student 1: Fully paid
(7, 1, 2024, 15000000, 15000000, 'paid', DATE_SUB(CURDATE(), INTERVAL 14 DAY), 'bank_transfer', 'Đã đóng đầy đủ học phí HK1/2024'),
-- Student 2: Partially paid (still owes 5M)
(8, 1, 2024, 15000000, 10000000, 'partial', DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'cash', 'Đã nộp đợt 1, còn nợ 5 triệu'),
-- Student 3: Unpaid (owes full amount)
(9, 1, 2024, 15000000, 0, 'unpaid', NULL, NULL, 'Chưa đóng học phí HK1/2024'),
-- Student 4: Fully paid
(10, 1, 2024, 15000000, 15000000, 'paid', DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'bank_transfer', 'Đã đóng đầy đủ học phí HK1/2024');


-- ========================================
-- COMPLETED
-- ========================================
"""

# Write to file
output_file = 'E:/DATT/chatbot_ui/backend/migrations/insert_dashboard_sample_data_v2.sql'
with open(output_file, 'w', encoding='utf-8') as f:
    f.write(sql_content)

print(f"✅ Created: {output_file}")
print("📝 Using existing course IDs (IT101-IT401, BUS101-BUS102)")
print("👥 Students: 7, 8, 9, 10")
print("📚 Total schedules: 19 (5+5+4+5)")
print("📊 Attendance records: ~160 (8 weeks × courses)")
print("📝 Exams: 7")
print("💰 Tuition: 4 records")
