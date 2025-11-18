-- =====================================================
-- SEED DATA FOR DAY 4 STUDENT HOME APIs
-- Tables: courses, enrollments, tuition, tuition_payments, exams
-- =====================================================

USE ntt_student_support;

SET FOREIGN_KEY_CHECKS = 0;

-- ===== 1. UPDATE EXISTING STUDENTS WITH MAJOR & GPA =====
UPDATE students SET major_id = 1, gpa = 3.45, enrollment_year = 2021 WHERE id = 1;
UPDATE students SET major_id = 1, gpa = 3.75, enrollment_year = 2024 WHERE id = 2;
UPDATE students SET major_id = 2, gpa = 3.20, enrollment_year = 2023 WHERE id = 4;

-- ===== 2. INSERT COURSES =====
DELETE FROM courses WHERE id > 0;

INSERT INTO courses (id, code, name, description, credits, program_id, semester, is_required, status, created_at, updated_at) VALUES
(1, 'IT101', 'Lập trình căn bản', 'Nhập môn lập trình với C/C++', 3, 1, 1, 1, 'active', NOW(), NOW()),
(2, 'IT102', 'Cấu trúc dữ liệu', 'Cấu trúc dữ liệu và giải thuật', 3, 1, 2, 1, 'active', NOW(), NOW()),
(3, 'IT201', 'Lập trình hướng đối tượng', 'OOP với Java/C++', 3, 1, 3, 1, 'active', NOW(), NOW()),
(4, 'IT202', 'Cơ sở dữ liệu', 'Hệ quản trị cơ sở dữ liệu SQL', 3, 1, 3, 1, 'active', NOW(), NOW()),
(5, 'IT301', 'Lập trình Web', 'HTML, CSS, JavaScript, Node.js', 4, 1, 5, 1, 'active', NOW(), NOW()),
(6, 'IT302', 'Lập trình di động', 'Android/iOS Development', 4, 1, 5, 0, 'active', NOW(), NOW()),
(7, 'IT303', 'Trí tuệ nhân tạo', 'AI, Machine Learning cơ bản', 3, 1, 6, 0, 'active', NOW(), NOW()),
(8, 'IT401', 'Đồ án tốt nghiệp', 'Capstone Project', 6, 1, 8, 1, 'active', NOW(), NOW()),
(9, 'BUS101', 'Kinh tế vi mô', 'Nguyên lý kinh tế vi mô', 3, 2, 1, 1, 'active', NOW(), NOW()),
(10, 'BUS102', 'Quản trị học', 'Nguyên lý quản trị', 3, 2, 1, 1, 'active', NOW(), NOW());

-- ===== 3. INSERT ENROLLMENTS FOR STUDENT 1 (id=1, 8 semesters) =====
DELETE FROM enrollments WHERE student_id IN (1, 2, 4);

-- HK1 2021 (Completed)
INSERT INTO enrollments (student_id, course_id, semester, academic_year, enrollment_date, status, midterm_score, final_score, total_score, grade, attempts, is_retake, created_at, updated_at) VALUES
(1, 1, 'HK1', 2021, '2021-09-01', 'completed', 8.5, 9.0, 8.8, 'A', 1, 0, '2021-09-01', '2021-12-20'),
(1, 2, 'HK1', 2021, '2021-09-01', 'completed', 7.0, 7.5, 7.3, 'B', 1, 0, '2021-09-01', '2021-12-20');

-- HK2 2022 (Completed)
INSERT INTO enrollments (student_id, course_id, semester, academic_year, enrollment_date, status, midterm_score, final_score, total_score, grade, attempts, is_retake, created_at, updated_at) VALUES
(1, 3, 'HK2', 2022, '2022-02-01', 'completed', 8.0, 8.5, 8.3, 'B+', 1, 0, '2022-02-01', '2022-05-20'),
(1, 4, 'HK2', 2022, '2022-02-01', 'completed', 9.0, 9.5, 9.3, 'A+', 1, 0, '2022-02-01', '2022-05-20');

-- HK1 2024 (Currently Enrolled)
INSERT INTO enrollments (student_id, course_id, semester, academic_year, enrollment_date, status, midterm_score, final_score, total_score, grade, attempts, is_retake, created_at, updated_at) VALUES
(1, 5, 'HK1', 2024, '2024-09-01', 'enrolled', 8.5, NULL, NULL, NULL, 1, 0, '2024-09-01', NOW()),
(1, 6, 'HK1', 2024, '2024-09-01', 'enrolled', 9.0, NULL, NULL, NULL, 1, 0, '2024-09-01', NOW()),
(1, 7, 'HK1', 2024, '2024-09-01', 'enrolled', 7.5, NULL, NULL, NULL, 1, 0, '2024-09-01', NOW());

-- ===== 4. INSERT ENROLLMENTS FOR STUDENT 2 (id=2, fresher) =====
INSERT INTO enrollments (student_id, course_id, semester, academic_year, enrollment_date, status, midterm_score, final_score, total_score, grade, attempts, is_retake, created_at, updated_at) VALUES
(2, 1, 'HK1', 2024, '2024-09-01', 'enrolled', 9.0, NULL, NULL, NULL, 1, 0, '2024-09-01', NOW()),
(2, 2, 'HK1', 2024, '2024-09-01', 'enrolled', 8.5, NULL, NULL, NULL, 1, 0, '2024-09-01', NOW()),
(2, 9, 'HK1', 2024, '2024-09-01', 'enrolled', 8.0, NULL, NULL, NULL, 1, 0, '2024-09-01', NOW());

-- ===== 5. INSERT TUITION FOR ALL STUDENTS =====
DELETE FROM tuition WHERE id > 0;
DELETE FROM tuition_payments WHERE id > 0;

-- Student 1: HK1 2024 (Paid)
INSERT INTO tuition (id, student_id, semester, academic_year, total_amount, paid_amount, due_date, status, discount, notes, created_at, updated_at) VALUES
(1, 1, 'HK1', 2024, 15000000.00, 15000000.00, '2024-10-15', 'paid', 0, NULL, '2024-08-15', '2024-09-20'),
(2, 1, 'HK2', 2023, 12000000.00, 12000000.00, '2024-03-15', 'paid', 0, NULL, '2024-01-10', '2024-02-25'),
(3, 1, 'HK1', 2023, 12000000.00, 12000000.00, '2023-10-15', 'paid', 0, NULL, '2023-08-01', '2023-09-30');

-- Student 2: HK1 2024 (Unpaid - upcoming due date)
INSERT INTO tuition (id, student_id, semester, academic_year, total_amount, paid_amount, due_date, status, discount, notes, created_at, updated_at) VALUES
(4, 2, 'HK1', 2024, 10000000.00, 0, '2024-12-31', 'unpaid', 500000.00, 'Học bổng sinh viên mới', '2024-08-15', NOW());

-- Student 4: HK1 2024 (Partial payment)
INSERT INTO tuition (id, student_id, semester, academic_year, total_amount, paid_amount, due_date, status, discount, notes, created_at, updated_at) VALUES
(5, 4, 'HK1', 2024, 12000000.00, 5000000.00, '2024-11-30', 'partial', 0, NULL, '2024-08-15', '2024-10-01');

-- ===== 6. INSERT PAYMENT HISTORY =====
-- Student 1 payments
INSERT INTO tuition_payments (tuition_id, amount, payment_date, payment_method, transaction_code, notes, created_at) VALUES
(1, 15000000.00, '2024-09-20', 'bank_transfer', 'TXN2024092012345', 'Chuyển khoản qua VCB', '2024-09-20'),
(2, 12000000.00, '2024-02-25', 'bank_transfer', 'TXN2024022567890', 'Thanh toán học kỳ 2', '2024-02-25'),
(3, 12000000.00, '2023-09-30', 'cash', 'CASH2023093001', 'Nộp tiền mặt', '2023-09-30');

-- Student 4 partial payment
INSERT INTO tuition_payments (tuition_id, amount, payment_date, payment_method, transaction_code, notes, created_at) VALUES
(5, 5000000.00, '2024-10-01', 'vnpay', 'VNPAY2024100112', 'Trả góp lần 1', '2024-10-01');

-- ===== 7. INSERT EXAMS =====
DELETE FROM exams WHERE id > 0;

INSERT INTO exams (id, course_id, exam_type, exam_date, exam_time, duration, room, building, max_students, notes, status, semester, academic_year, created_at, updated_at) VALUES
-- Upcoming exams (next 2 weeks)
(1, 5, 'midterm', '2024-11-18', '08:00:00', 90, 'A301', 'Tòa A', 50, 'Giữa kỳ môn Lập trình Web', 'scheduled', 'HK1', 2024, NOW(), NOW()),
(2, 6, 'midterm', '2024-11-20', '10:00:00', 90, 'B205', 'Tòa B', 45, 'Giữa kỳ Lập trình di động', 'scheduled', 'HK1', 2024, NOW(), NOW()),
(3, 7, 'midterm', '2024-11-15', '14:00:00', 120, 'C102', 'Tòa C', 60, 'Giữa kỳ AI', 'scheduled', 'HK1', 2024, NOW(), NOW()),
(4, 5, 'final', '2024-12-20', '08:00:00', 120, 'A101', 'Tòa A', 50, 'Thi cuối kỳ Lập trình Web', 'scheduled', 'HK1', 2024, NOW(), NOW()),
(5, 1, 'midterm', '2024-11-14', '08:00:00', 90, 'A201', 'Tòa A', 50, 'Giữa kỳ môn cơ bản', 'scheduled', 'HK1', 2024, NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;

-- ===== VERIFICATION =====
SELECT '✅ SEED DATA COMPLETED!' AS Status;

SELECT 'COURSES' AS Table_Name, COUNT(*) AS Row_Count FROM courses
UNION SELECT 'ENROLLMENTS', COUNT(*) FROM enrollments
UNION SELECT 'TUITION', COUNT(*) FROM tuition
UNION SELECT 'TUITION_PAYMENTS', COUNT(*) FROM tuition_payments
UNION SELECT 'EXAMS', COUNT(*) FROM exams;

SELECT '📊 STUDENT 1 ENROLLMENTS' AS Info;
SELECT 
  c.code, c.name, e.semester, e.academic_year, e.status, e.total_score, e.grade
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.student_id = 1
ORDER BY e.academic_year DESC, e.semester, c.code;

SELECT '💰 STUDENT 1 TUITION' AS Info;
SELECT semester, academic_year, total_amount, paid_amount, status, due_date
FROM tuition
WHERE student_id = 1
ORDER BY academic_year DESC, semester;

SELECT '📝 UPCOMING EXAMS FOR STUDENT 1' AS Info;
SELECT 
  c.code, c.name, ex.exam_type, ex.exam_date, ex.exam_time, ex.room
FROM exams ex
JOIN courses c ON c.id = ex.course_id
JOIN enrollments e ON e.course_id = c.id
WHERE e.student_id = 1 AND e.academic_year = 2024 AND e.semester = 'HK1'
ORDER BY ex.exam_date, ex.exam_time;
