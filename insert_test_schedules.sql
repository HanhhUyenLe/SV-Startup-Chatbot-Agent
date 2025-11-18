-- Quick Test Data for Schedule Management
-- Run this in MySQL to create test data

USE ntt_student_support;

-- Check if courses exist
SELECT COUNT(*) as course_count FROM courses;

-- If no courses, insert test courses
INSERT IGNORE INTO courses (id, code, name, credits, faculty_id, status, created_at, updated_at) 
VALUES 
(1, 'CS101', 'Lập trình Web', 3, 1, 'active', NOW(), NOW()),
(2, 'CS102', 'Cơ sở dữ liệu', 3, 1, 'active', NOW(), NOW()),
(3, 'CS103', 'Cấu trúc dữ liệu', 3, 1, 'active', NOW(), NOW());

-- Check if instructors exist
SELECT COUNT(*) as instructor_count FROM instructors;

-- If no instructors, you may need to create users first, then instructors
-- For now, let's check existing instructor IDs
SELECT id, instructor_code FROM instructors LIMIT 5;

-- Clear existing test schedules (optional - be careful!)
-- DELETE FROM schedules WHERE room LIKE 'TEST%';

-- Insert test schedules
-- Note: Replace instructor_id with actual IDs from your database
INSERT INTO schedules 
(course_id, instructor_id, room, day_of_week, start_time, end_time, semester, academic_year, status, created_at, updated_at)
VALUES
-- Monday schedules
(1, NULL, 'A101', 'monday', '08:00:00', '10:00:00', 1, 2024, 'active', NOW(), NOW()),
(2, NULL, 'A102', 'monday', '10:15:00', '12:15:00', 1, 2024, 'active', NOW(), NOW()),
(3, NULL, 'B201', 'monday', '14:00:00', '16:00:00', 1, 2024, 'active', NOW(), NOW()),

-- Tuesday schedules
(1, NULL, 'A101', 'tuesday', '08:00:00', '10:00:00', 1, 2024, 'active', NOW(), NOW()),
(2, NULL, 'A203', 'tuesday', '13:00:00', '15:00:00', 1, 2024, 'active', NOW(), NOW()),

-- Wednesday schedules
(3, NULL, 'B101', 'wednesday', '08:00:00', '10:00:00', 1, 2024, 'active', NOW(), NOW()),

-- Thursday schedules
(1, NULL, 'A305', 'thursday', '14:00:00', '16:00:00', 2, 2024, 'active', NOW(), NOW()),

-- Friday schedules
(2, NULL, 'C101', 'friday', '08:00:00', '10:00:00', 2, 2024, 'active', NOW(), NOW());

-- Verify data
SELECT 
    s.id,
    c.code as course_code,
    c.name as course_name,
    s.room,
    s.day_of_week,
    s.start_time,
    s.end_time,
    s.semester,
    s.academic_year,
    s.status
FROM schedules s
LEFT JOIN courses c ON s.course_id = c.id
ORDER BY s.day_of_week, s.start_time
LIMIT 20;

-- Count total schedules
SELECT COUNT(*) as total_schedules FROM schedules;
