-- =====================================================
-- TẠO DỮ LIỆU LOGIC CHO TESTING
-- Dựa trên database hiện có
-- =====================================================

USE ntt_student_support;

-- 1. THÊM ENROLLMENTS CHO STUDENT ID 1 (user_id=4, Lê Văn Vũ)
-- Dựa vào schedules có sẵn (ID 378-393) với instructor_id = 2

-- Student 1 đăng ký các môn có schedule với instructor_id = 2
INSERT INTO enrollments (student_id, course_id, semester, academic_year, enrollment_date, status, created_at, updated_at) VALUES
-- Các môn của instructor 2 (Lê Văn C - GV)
(1, 1, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()),  -- Schedule 380: Friday 15:30-17:30, Room C103
(1, 2, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()),  -- Schedule 381: Thursday 09:30-11:30, Room C101
(1, 3, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()),  -- Schedule 382: Saturday 09:30-11:30, Room A103
(1, 7, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()),  -- Schedule 387: Wednesday 09:30-11:30, Room A104
(1, 8, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()),  -- Schedule 388: Friday 13:00-15:00, Room A102
(1, 9, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()),  -- Schedule 389: Monday 13:00-15:00, Room B101
(1, 16, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()), -- Schedule 391: Monday 09:30-11:30, Room B103
(1, 37, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()), -- Schedule 392: Tuesday 15:30-17:30, Room B103
(1, 17, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()), -- Schedule 393: Saturday 07:00-09:00, Room C101
(1, 40, '1', 2024, '2024-09-01', 'enrolled', NOW(), NOW()); -- Schedule 378: Tuesday 09:30-11:30, Room A105

-- 2. CẬP NHẬT ENROLLED_COUNT CHO CÁC SCHEDULES
UPDATE schedules SET enrolled_count = enrolled_count + 1 
WHERE id IN (378, 380, 381, 382, 387, 388, 389, 391, 392, 393);

-- 3. TẠO ATTENDANCE RECORDS CHO INSTRUCTOR 2
-- Tạo các buổi điểm danh cho schedules của instructor 2
-- Schedule 380: Course 1, Friday
INSERT INTO attendance (schedule_id, course_id, instructor_id, attendance_date, created_at, updated_at) VALUES
(380, 1, 2, '2024-12-06', NOW(), NOW()),
(380, 1, 2, '2024-12-13', NOW(), NOW());

-- Schedule 381: Course 2, Thursday  
INSERT INTO attendance (schedule_id, course_id, instructor_id, attendance_date, created_at, updated_at) VALUES
(381, 2, 2, '2024-12-05', NOW(), NOW()),
(381, 2, 2, '2024-12-12', NOW(), NOW());

-- Schedule 387: Course 7, Wednesday
INSERT INTO attendance (schedule_id, course_id, instructor_id, attendance_date, created_at, updated_at) VALUES
(387, 7, 2, '2024-12-04', NOW(), NOW()),
(387, 7, 2, '2024-12-11', NOW(), NOW());

-- Schedule 388: Course 8, Friday
INSERT INTO attendance (schedule_id, course_id, instructor_id, attendance_date, created_at, updated_at) VALUES
(388, 8, 2, '2024-12-06', NOW(), NOW()),
(388, 8, 2, '2024-12-13', NOW(), NOW());

-- Schedule 389: Course 9, Monday
INSERT INTO attendance (schedule_id, course_id, instructor_id, attendance_date, created_at, updated_at) VALUES
(389, 9, 2, '2024-12-09', NOW(), NOW()),
(389, 9, 2, '2024-12-16', NOW(), NOW());

-- 4. TẠO ATTENDANCE_RECORDS CHO STUDENTS
-- Điểm danh student 1 và các students khác trong class
-- Attendance cho schedule 380 (Course 1), ngày 2024-12-06
SET @att_id_380_1 = (SELECT id FROM attendance WHERE schedule_id=380 AND attendance_date='2024-12-06' LIMIT 1);
INSERT INTO attendance_records (attendance_id, student_id, status, notes, created_at, updated_at) VALUES
(@att_id_380_1, 1, 'present', NULL, NOW(), NOW()),
(@att_id_380_1, 2, 'present', NULL, NOW(), NOW()),
(@att_id_380_1, 12, 'absent', 'Nghỉ ốm', NOW(), NOW()),
(@att_id_380_1, 14, 'present', NULL, NOW(), NOW());

-- Attendance cho schedule 381 (Course 2), ngày 2024-12-05
SET @att_id_381_1 = (SELECT id FROM attendance WHERE schedule_id=381 AND attendance_date='2024-12-05' LIMIT 1);
INSERT INTO attendance_records (attendance_id, student_id, status, notes, created_at, updated_at) VALUES
(@att_id_381_1, 1, 'present', NULL, NOW(), NOW()),
(@att_id_381_1, 2, 'late', 'Đến muộn 10 phút', NOW(), NOW()),
(@att_id_381_1, 12, 'present', NULL, NOW(), NOW()),
(@att_id_381_1, 14, 'present', NULL, NOW(), NOW());

-- Attendance cho schedule 387 (Course 7), ngày 2024-12-04
SET @att_id_387_1 = (SELECT id FROM attendance WHERE schedule_id=387 AND attendance_date='2024-12-04' LIMIT 1);
INSERT INTO attendance_records (attendance_id, student_id, status, notes, created_at, updated_at) VALUES
(@att_id_387_1, 1, 'present', NULL, NOW(), NOW()),
(@att_id_387_1, 2, 'present', NULL, NOW(), NOW()),
(@att_id_387_1, 12, 'present', NULL, NOW(), NOW()),
(@att_id_387_1, 14, 'absent', NULL, NOW(), NOW());

-- 5. TẠO SCHOLARSHIPS
INSERT INTO scholarships (name, description, amount, type, provider, min_gpa, max_recipients, current_recipients, 
                          semester, academic_year, start_date, end_date, status, created_at, updated_at) VALUES
('Học bổng Khuyến khích học tập 2024', 'Học bổng dành cho sinh viên có GPA >=3.5', 5000000, 'merit', 
 'Trường ĐH Nguyễn Tất Thành', 3.50, 50, 0, '1', 2024, '2024-11-01', '2024-12-31', 'open', NOW(), NOW()),
 
('Học bổng Tài năng CNTT', 'Học bổng cho sinh viên ngành CNTT có thành tích xuất sắc', 8000000, 'talent',
 'FPT Software', 3.20, 20, 0, '1', 2024, '2024-11-01', '2024-12-20', 'open', NOW(), NOW()),
 
('Học bổng Hỗ trợ sinh viên khó khăn', 'Hỗ trợ tài chính cho sinh viên có hoàn cảnh khó khăn', 3000000, 'need_based',
 'Quỹ học bổng NTTU', 2.50, 100, 0, '1', 2024, '2024-11-15', '2024-12-25', 'open', NOW(), NOW());

-- 6. TẠO EVENTS
INSERT INTO events (title, description, category, event_date, start_time, end_time, location, organizer, 
                    max_participants, current_participants, registration_deadline, status, image_url, 
                    created_at, updated_at) VALUES
('Workshop: Lập trình Python cho người mới bắt đầu', 
 'Hội thảo hướng dẫn cơ bản về Python, phù hợp cho sinh viên năm 1-2', 
 'workshop', '2024-12-20', '14:00:00', '17:00:00', 'Phòng A105', 'Khoa CNTT', 
 60, 0, '2024-12-18', 'upcoming', NULL, NOW(), NOW()),

('Ngày hội việc làm NTTU 2024',
 'Gặp gỡ các doanh nghiệp IT hàng đầu, cơ hội tuyển dụng cho sinh viên',
 'career_fair', '2024-12-22', '08:00:00', '17:00:00', 'Hội trường chính', 'Phòng Hợp tác DN',
 500, 0, '2024-12-20', 'upcoming', NULL, NOW(), NOW()),
 
('Giải bóng đá NTTU Cup 2024',
 'Giải bóng đá giao lưu giữa các khoa',
 'sports', '2024-12-25', '15:00:00', '18:00:00', 'Sân bóng trường', 'Đoàn TN',
 200, 0, '2024-12-23', 'upcoming', NULL, NOW(), NOW());

-- 7. THÊM ĐIỂM CHO STUDENT 1
INSERT INTO student_grades (student_id, enrollment_id, course_id, midterm_score, final_score, attendance_score, 
                            assignment_score, total_score, grade, semester, academic_year, created_at, updated_at)
SELECT 
    e.student_id,
    e.id,
    e.course_id,
    ROUND(6.0 + (RAND() * 4.0), 2) as midterm_score,
    ROUND(6.0 + (RAND() * 4.0), 2) as final_score,
    ROUND(8.0 + (RAND() * 2.0), 2) as attendance_score,
    ROUND(7.0 + (RAND() * 3.0), 2) as assignment_score,
    0.00 as total_score,
    'B' as grade,
    e.semester,
    e.academic_year,
    NOW(),
    NOW()
FROM enrollments e
WHERE e.student_id = 1 AND e.semester = '1' AND e.academic_year = 2024;

-- Update total_score based on formula
UPDATE student_grades sg
SET total_score = ROUND((midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2), 2),
    grade = CASE 
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 9.0 THEN 'A+'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 8.5 THEN 'A'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 8.0 THEN 'B+'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 7.0 THEN 'B'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 6.5 THEN 'C+'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 5.5 THEN 'C'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 5.0 THEN 'D+'
        WHEN (midterm_score * 0.3 + final_score * 0.4 + attendance_score * 0.1 + assignment_score * 0.2) >= 4.0 THEN 'D'
        ELSE 'F'
    END
WHERE student_id = 1;

-- 8. UPDATE GPA CHO STUDENT
UPDATE students s
SET gpa = (
    SELECT ROUND(AVG(
        CASE sg.grade
            WHEN 'A+' THEN 4.0
            WHEN 'A' THEN 3.7
            WHEN 'B+' THEN 3.3
            WHEN 'B' THEN 3.0
            WHEN 'C+' THEN 2.5
            WHEN 'C' THEN 2.0
            WHEN 'D+' THEN 1.5
            WHEN 'D' THEN 1.0
            ELSE 0.0
        END
    ), 2)
    FROM student_grades sg
    WHERE sg.student_id = 1
)
WHERE s.id = 1;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Kiểm tra schedules của instructor 2
SELECT s.id, s.course_id, c.course_name, s.day_of_week, s.start_time, s.end_time, s.room, s.enrolled_count
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE s.instructor_id = 2
ORDER BY s.id;

-- Kiểm tra enrollments của student 1
SELECT e.id, e.course_id, c.course_name, e.semester, e.academic_year, e.status
FROM enrollments e
JOIN courses c ON e.course_id = c.id
WHERE e.student_id = 1
ORDER BY e.course_id;

-- Kiểm tra attendance
SELECT a.id, a.schedule_id, a.course_id, a.attendance_date, 
       COUNT(ar.id) as total_students,
       SUM(CASE WHEN ar.status='present' THEN 1 ELSE 0 END) as present_count
FROM attendance a
LEFT JOIN attendance_records ar ON a.id = ar.attendance_id
WHERE a.instructor_id = 2
GROUP BY a.id
ORDER BY a.attendance_date DESC;

-- Kiểm tra grades của student 1
SELECT sg.course_id, c.course_name, sg.midterm_score, sg.final_score, sg.total_score, sg.grade
FROM student_grades sg
JOIN courses c ON sg.course_id = c.id
WHERE sg.student_id = 1
ORDER BY sg.course_id;

-- Kiểm tra scholarships
SELECT id, name, amount, type, min_gpa, max_recipients, status
FROM scholarships
WHERE status = 'open';

-- Kiểm tra events
SELECT id, title, category, event_date, location, max_participants, status
FROM events
WHERE status = 'upcoming';

COMMIT;
