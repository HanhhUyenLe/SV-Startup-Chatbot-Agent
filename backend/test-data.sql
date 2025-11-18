-- ============================================
-- TEST DATA FOR NTT STUDENT SUPPORT PLATFORM
-- ============================================
-- Purpose: Add sample data for testing student home page features
-- Date: November 10, 2025

USE ntt_student_support;

-- ============================================
-- 0. FIX DATABASE SCHEMA (Make password nullable)
-- ============================================

ALTER TABLE users 
MODIFY COLUMN password VARCHAR(255) NULL;

SELECT '✅ Password field is now NULLABLE' as Status;

-- ============================================
-- 1. ADD TEST INSTRUCTORS (Giảng viên)
-- ============================================

-- First, add user accounts for instructors
-- Note: Password will be set manually later via backend API
INSERT INTO users (email, full_name, role, status) VALUES
('gv.nguyen@ntt.edu.vn', 'TS. Nguyễn Văn An', 'admin', 'active'),
('gv.tran@ntt.edu.vn', 'ThS. Trần Thị Bình', 'admin', 'active'),
('gv.le@ntt.edu.vn', 'PGS.TS. Lê Văn Cường', 'admin', 'active');

-- Get the user IDs (assuming they are auto-increment from current max)
SET @instructor1_user_id = (SELECT id FROM users WHERE email = 'gv.nguyen@ntt.edu.vn');
SET @instructor2_user_id = (SELECT id FROM users WHERE email = 'gv.tran@ntt.edu.vn');
SET @instructor3_user_id = (SELECT id FROM users WHERE email = 'gv.le@ntt.edu.vn');

-- Create instructor profiles
INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization) VALUES
(@instructor1_user_id, 'GV001', 'Khoa Công nghệ thông tin', 'phd', 'full-time', 'active', '0909123456', '["Machine Learning", "Data Science"]'),
(@instructor2_user_id, 'GV002', 'Khoa Công nghệ thông tin', 'master', 'full-time', 'active', '0909234567', '["Web Development", "Mobile Apps"]'),
(@instructor3_user_id, 'GV003', 'Khoa Công nghệ thông tin', 'professor', 'full-time', 'active', '0909345678', '["Algorithms", "Database Systems"]');

-- ============================================
-- 2. ADD TEST COURSES (Môn học)
-- ============================================

INSERT INTO courses (code, name, credits, faculty_id, description, status) VALUES
('IT301', 'Lập trình Web', 3, 1, 'Học HTML, CSS, JavaScript, và các framework hiện đại', 'active'),
('IT302', 'Cơ sở dữ liệu', 3, 1, 'Thiết kế và quản trị cơ sở dữ liệu SQL và NoSQL', 'active'),
('IT303', 'Mạng máy tính', 3, 1, 'Các giao thức mạng, TCP/IP, routing, switching', 'active'),
('IT304', 'Trí tuệ nhân tạo', 3, 1, 'Machine Learning, Deep Learning, Computer Vision', 'active'),
('IT305', 'Phát triển ứng dụng di động', 3, 1, 'Lập trình Android và iOS', 'active');

-- ============================================
-- 3. ADD TEST SCHEDULES (Lịch học)
-- ============================================

-- Get instructor and course IDs
SET @instructor1_id = (SELECT id FROM instructors WHERE instructor_code = 'GV001');
SET @instructor2_id = (SELECT id FROM instructors WHERE instructor_code = 'GV002');
SET @instructor3_id = (SELECT id FROM instructors WHERE instructor_code = 'GV003');

SET @course1_id = (SELECT id FROM courses WHERE code = 'IT301');
SET @course2_id = (SELECT id FROM courses WHERE code = 'IT302');
SET @course3_id = (SELECT id FROM courses WHERE code = 'IT303');
SET @course4_id = (SELECT id FROM courses WHERE code = 'IT304');
SET @course5_id = (SELECT id FROM courses WHERE code = 'IT305');

-- Monday schedule
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status) VALUES
(@course1_id, @instructor1_id, 'monday', '07:30:00', '09:30:00', 'A301', '2024-1', 50, 45, 'scheduled'),
(@course2_id, @instructor2_id, 'monday', '09:45:00', '11:45:00', 'B205', '2024-1', 50, 42, 'scheduled');

-- Tuesday schedule
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status) VALUES
(@course3_id, @instructor3_id, 'tuesday', '13:30:00', '15:30:00', 'C102', '2024-1', 50, 38, 'scheduled'),
(@course4_id, @instructor1_id, 'tuesday', '15:45:00', '17:45:00', 'A301', '2024-1', 40, 35, 'scheduled');

-- Wednesday schedule
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status) VALUES
(@course5_id, @instructor2_id, 'wednesday', '07:30:00', '09:30:00', 'D101', '2024-1', 45, 40, 'scheduled');

-- Thursday schedule
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status) VALUES
(@course1_id, @instructor1_id, 'thursday', '09:45:00', '11:45:00', 'A301', '2024-1', 50, 45, 'scheduled');

-- Friday schedule
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status) VALUES
(@course2_id, @instructor2_id, 'friday', '13:30:00', '15:30:00', 'B205', '2024-1', 50, 42, 'scheduled');

-- ============================================
-- 4. ADD ATTENDANCE RECORDS (Điểm danh)
-- ============================================

-- Get student ID (assuming the logged-in student with user_id = 4)
SET @student_id = (SELECT id FROM students WHERE user_id = 4 LIMIT 1);

-- Get schedule IDs
SET @schedule1_id = (SELECT id FROM schedules WHERE course_id = @course1_id AND day_of_week = 'monday');
SET @schedule2_id = (SELECT id FROM schedules WHERE course_id = @course2_id AND day_of_week = 'monday');
SET @schedule3_id = (SELECT id FROM schedules WHERE course_id = @course3_id AND day_of_week = 'tuesday');

-- Add attendance records for the past 2 weeks
INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes) VALUES
-- Week 1
(@schedule1_id, @student_id, '2024-11-04', 'present', @instructor1_user_id, NULL),
(@schedule2_id, @student_id, '2024-11-04', 'present', @instructor2_user_id, NULL),
(@schedule3_id, @student_id, '2024-11-05', 'late', @instructor3_user_id, 'Đến muộn 10 phút'),
(@schedule1_id, @student_id, '2024-11-07', 'present', @instructor1_user_id, NULL),
(@schedule2_id, @student_id, '2024-11-08', 'present', @instructor2_user_id, NULL),

-- Week 2  
(@schedule1_id, @student_id, '2024-11-11', 'present', @instructor1_user_id, NULL),
(@schedule2_id, @student_id, '2024-11-11', 'absent', @instructor2_user_id, 'Không có phép'),
(@schedule3_id, @student_id, '2024-11-12', 'present', @instructor3_user_id, NULL),
(@schedule1_id, @student_id, '2024-11-14', 'present', @instructor1_user_id, NULL),
(@schedule2_id, @student_id, '2024-11-15', 'present', @instructor2_user_id, NULL);

-- ============================================
-- 5. ADD NEWS ARTICLES (Tin tức)
-- ============================================

-- Get admin user ID
SET @admin_id = (SELECT id FROM users WHERE email = 'admin@ntt.edu.vn' LIMIT 1);

INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views) VALUES
(
    'Trường ĐH Nguyễn Tất Thành tổ chức hội thảo khoa học quốc tế',
    'truong-dh-nguyen-tat-thanh-to-chuc-hoi-thao-khoa-hoc-quoc-te',
    'Hội thảo thu hút hơn 200 giảng viên, nghiên cứu sinh từ 15 quốc gia tham dự.',
    '<p>Ngày 15/11/2024, trường Đại học Nguyễn Tất Thành đã tổ chức thành công hội thảo khoa học quốc tế với chủ đề "Công nghệ số và chuyển đổi số trong giáo dục".</p><p>Hội thảo có sự tham gia của hơn 200 đại biểu là giảng viên, nghiên cứu sinh đến từ 15 quốc gia trên thế giới...</p>',
    'events',
    @admin_id,
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    'published',
    '2024-11-15 09:00:00',
    1250
),
(
    'Sinh viên NTT giành giải Nhất cuộc thi lập trình toàn quốc',
    'sinh-vien-ntt-gianh-giai-nhat-cuoc-thi-lap-trinh-toan-quoc',
    'Đội tuyển của trường đã vượt qua 150 đội từ các trường đại học hàng đầu.',
    '<p>Cuộc thi Lập trình toàn quốc năm 2024 đã khép lại với chiến thắng thuộc về đội tuyển của trường Đại học Nguyễn Tất Thành.</p><p>Ba sinh viên Nguyễn Văn A, Trần Thị B, Lê Văn C đã xuất sắc giành giải Nhất...</p>',
    'achievements',
    @admin_id,
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
    'published',
    '2024-11-10 14:30:00',
    2180
),
(
    'Khai giảng khóa đào tạo ngắn hạn về AI và Machine Learning',
    'khai-giang-khoa-dao-tao-ngan-han-ve-ai-va-machine-learning',
    'Khóa học kéo dài 3 tháng, cung cấp kiến thức từ cơ bản đến nâng cao.',
    '<p>Trường Đại học Nguyễn Tất Thành thông báo khai giảng khóa đào tạo ngắn hạn về AI và Machine Learning dành cho sinh viên và người đi làm.</p><p>Khóa học được giảng dạy bởi đội ngũ giảng viên có kinh nghiệm...</p>',
    'announcements',
    @admin_id,
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    'published',
    '2024-11-08 10:00:00',
    3420
);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check instructors
SELECT 'Instructors:' as Info;
SELECT i.instructor_code, u.full_name, i.department, i.degree 
FROM instructors i 
JOIN users u ON i.user_id = u.id;

-- Check courses
SELECT 'Courses:' as Info;
SELECT code, name, credits FROM courses WHERE status = 'active';

-- Check schedules
SELECT 'Schedules:' as Info;
SELECT 
    c.code, 
    c.name, 
    s.day_of_week, 
    s.start_time, 
    s.room,
    u.full_name as instructor
FROM schedules s
JOIN courses c ON s.course_id = c.id
JOIN instructors i ON s.instructor_id = i.id
JOIN users u ON i.user_id = u.id
ORDER BY s.day_of_week, s.start_time;

-- Check attendance
SELECT 'Attendance Records:' as Info;
SELECT 
    c.code,
    a.date,
    a.status
FROM attendance a
JOIN schedules s ON a.schedule_id = s.id
JOIN courses c ON s.course_id = c.id
WHERE a.student_id = @student_id
ORDER BY a.date DESC
LIMIT 10;

-- Check news
SELECT 'News Articles:' as Info;
SELECT title, category, published_at, views FROM news WHERE status = 'published';

COMMIT;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
SELECT '✅ TEST DATA INSERTED SUCCESSFULLY!' as Status;
SELECT 'Refresh your browser to see the updated student home page.' as Instructions;
