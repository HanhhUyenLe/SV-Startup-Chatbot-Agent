-- ============================================
-- IMPORT TEST DATA WITH PLAIN TEXT PASSWORDS
-- ============================================
-- WARNING: This is for DEVELOPMENT ONLY!
-- DO NOT use in production environment
-- ============================================

USE ntt_student_support;

-- ============================================
-- PART 1: CLEAN UP OLD DATA
-- ============================================

-- Delete old test data
DELETE FROM attendance WHERE student_id IN (SELECT id FROM students WHERE user_id = 4);
DELETE FROM schedules WHERE course_id IN (SELECT id FROM courses WHERE code LIKE 'IT30%');
DELETE FROM courses WHERE code LIKE 'IT30%';
DELETE FROM instructors WHERE instructor_code IN ('GV001', 'GV002', 'GV003');
DELETE FROM users WHERE email IN ('gv.nguyen@ntt.edu.vn', 'gv.tran@ntt.edu.vn', 'gv.le@ntt.edu.vn');
DELETE FROM news WHERE slug LIKE '%ntt%' OR slug LIKE '%ai%' OR slug LIKE '%lap-trinh%';

SELECT '✅ Cleaned up old test data' as Status;

-- ============================================
-- PART 2: ADD TEST INSTRUCTORS
-- ============================================

-- Add 3 instructors with plain text password "123456"
INSERT INTO users (email, password, full_name, role, status) VALUES
('gv.nguyen@ntt.edu.vn', '123456', 'TS. Nguyễn Văn An', 'admin', 'active'),
('gv.tran@ntt.edu.vn', '123456', 'ThS. Trần Thị Bình', 'admin', 'active'),
('gv.le@ntt.edu.vn', '123456', 'PGS.TS. Lê Văn Cường', 'admin', 'active');

-- Create instructor profiles
INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization)
SELECT id, 'GV001', 'Khoa Công nghệ thông tin', 'phd', 'full-time', 'active', '0909123456', '["Machine Learning", "Data Science"]'
FROM users WHERE email = 'gv.nguyen@ntt.edu.vn';

INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization)
SELECT id, 'GV002', 'Khoa Công nghệ thông tin', 'master', 'full-time', 'active', '0909234567', '["Web Development", "Mobile Apps"]'
FROM users WHERE email = 'gv.tran@ntt.edu.vn';

INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization)
SELECT id, 'GV003', 'Khoa Công nghệ thông tin', 'professor', 'full-time', 'active', '0909345678', '["Algorithms", "Database Systems"]'
FROM users WHERE email = 'gv.le@ntt.edu.vn';

SELECT '✅ Added 3 instructors (password: 123456)' as Status;

-- ============================================
-- PART 3: ADD COURSES
-- ============================================

INSERT INTO courses (code, name, credits, description, status) VALUES
('IT301', 'Lập trình Web', 3, 'Học HTML, CSS, JavaScript, và các framework hiện đại như React, Angular', 'active'),
('IT302', 'Cơ sở dữ liệu', 3, 'Thiết kế và quản trị cơ sở dữ liệu SQL (MySQL, PostgreSQL) và NoSQL (MongoDB)', 'active'),
('IT303', 'Mạng máy tính', 3, 'Các giao thức mạng, TCP/IP, routing, switching và bảo mật mạng', 'active'),
('IT304', 'Trí tuệ nhân tạo', 3, 'Machine Learning, Deep Learning, Computer Vision và NLP', 'active'),
('IT305', 'Phát triển ứng dụng di động', 3, 'Lập trình Android với Kotlin và iOS với Swift', 'active');

SELECT '✅ Added 5 courses' as Status;

-- ============================================
-- PART 4: ADD SCHEDULES (Lịch học)
-- ============================================

-- Monday
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT301'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV001'),
    'monday', '07:30:00', '09:30:00', 'A301', '2024-1', 50, 45, 'scheduled';

INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT302'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV002'),
    'monday', '09:45:00', '11:45:00', 'B205', '2024-1', 50, 42, 'scheduled';

-- Tuesday
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT303'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV003'),
    'tuesday', '13:30:00', '15:30:00', 'C102', '2024-1', 50, 38, 'scheduled';

INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT304'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV001'),
    'tuesday', '15:45:00', '17:45:00', 'A301', '2024-1', 40, 35, 'scheduled';

-- Wednesday
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT305'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV002'),
    'wednesday', '07:30:00', '09:30:00', 'D101', '2024-1', 45, 40, 'scheduled';

-- Thursday
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT301'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV001'),
    'thursday', '09:45:00', '11:45:00', 'A301', '2024-1', 50, 45, 'scheduled';

-- Friday
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT302'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV002'),
    'friday', '13:30:00', '15:30:00', 'B205', '2024-1', 50, 42, 'scheduled';

SELECT '✅ Added 7 schedules (Mon-Fri)' as Status;

-- ============================================
-- PART 5: ADD ATTENDANCE RECORDS
-- ============================================

-- Week 1 (Nov 4-8, 2024)
INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-04',
    'present',
    (SELECT id FROM users WHERE email = 'gv.nguyen@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT301' AND s.day_of_week = 'monday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-04',
    'present',
    (SELECT id FROM users WHERE email = 'gv.tran@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT302' AND s.day_of_week = 'monday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-05',
    'late',
    (SELECT id FROM users WHERE email = 'gv.le@ntt.edu.vn'),
    'Đến muộn 10 phút do kẹt xe'
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT303' AND s.day_of_week = 'tuesday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-06',
    'present',
    (SELECT id FROM users WHERE email = 'gv.nguyen@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT305' AND s.day_of_week = 'wednesday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-07',
    'present',
    (SELECT id FROM users WHERE email = 'gv.nguyen@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT301' AND s.day_of_week = 'thursday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-08',
    'present',
    (SELECT id FROM users WHERE email = 'gv.tran@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT302' AND s.day_of_week = 'friday' LIMIT 1;

-- Week 2 (Nov 11-15, 2024)
INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-11',
    'present',
    (SELECT id FROM users WHERE email = 'gv.nguyen@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT301' AND s.day_of_week = 'monday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-11',
    'absent',
    (SELECT id FROM users WHERE email = 'gv.tran@ntt.edu.vn'),
    'Nghỉ không phép'
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT302' AND s.day_of_week = 'monday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-12',
    'present',
    (SELECT id FROM users WHERE email = 'gv.le@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT303' AND s.day_of_week = 'tuesday' LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-14',
    'present',
    (SELECT id FROM users WHERE email = 'gv.nguyen@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT301' AND s.day_of_week = 'thursday' LIMIT 1;

SELECT '✅ Added 10 attendance records' as Status;

-- ============================================
-- PART 6: ADD NEWS ARTICLES
-- ============================================

INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views)
SELECT 
    'Trường ĐH Nguyễn Tất Thành tổ chức hội thảo khoa học quốc tế',
    'truong-dh-nguyen-tat-thanh-to-chuc-hoi-thao-khoa-hoc-quoc-te',
    'Hội thảo thu hút hơn 200 giảng viên, nghiên cứu sinh từ 15 quốc gia tham dự.',
    '<p>Ngày 15/11/2024, trường Đại học Nguyễn Tất Thành đã tổ chức thành công hội thảo khoa học quốc tế với chủ đề "Công nghệ số và chuyển đổi số trong giáo dục".</p><p>Hội thảo có sự tham gia của hơn 200 đại biểu là giảng viên, nghiên cứu sinh đến từ 15 quốc gia trên thế giới, trong đó có các chuyên gia hàng đầu về công nghệ giáo dục.</p>',
    'events',
    id,
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    'published',
    '2024-11-15 09:00:00',
    1250
FROM users WHERE email = 'admin@ntt.edu.vn' LIMIT 1;

INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views)
SELECT 
    'Sinh viên NTT giành giải Nhất cuộc thi lập trình toàn quốc',
    'sinh-vien-ntt-gianh-giai-nhat-cuoc-thi-lap-trinh-toan-quoc',
    'Đội tuyển của trường đã vượt qua 150 đội từ các trường đại học hàng đầu.',
    '<p>Cuộc thi Lập trình toàn quốc năm 2024 đã khép lại với chiến thắng thuộc về đội tuyển của trường Đại học Nguyễn Tất Thành.</p><p>Ba sinh viên Nguyễn Văn A, Trần Thị B, Lê Văn C đã xuất sắc giành giải Nhất với dự án "Hệ thống AI hỗ trợ học tập thông minh".</p>',
    'achievements',
    id,
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
    'published',
    '2024-11-10 14:30:00',
    2180
FROM users WHERE email = 'admin@ntt.edu.vn' LIMIT 1;

INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views)
SELECT 
    'Khai giảng khóa đào tạo ngắn hạn về AI và Machine Learning',
    'khai-giang-khoa-dao-tao-ngan-han-ve-ai-va-machine-learning',
    'Khóa học kéo dài 3 tháng, cung cấp kiến thức từ cơ bản đến nâng cao về AI.',
    '<p>Trường Đại học Nguyễn Tất Thành thông báo khai giảng khóa đào tạo ngắn hạn về AI và Machine Learning dành cho sinh viên và người đi làm muốn chuyển đổi nghề nghiệp.</p><p>Khóa học được giảng dạy bởi đội ngũ giảng viên có kinh nghiệm thực tế trong các dự án AI lớn.</p>',
    'announcements',
    id,
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    'published',
    '2024-11-08 10:00:00',
    3420
FROM users WHERE email = 'admin@ntt.edu.vn' LIMIT 1;

SELECT '✅ Added 3 news articles' as Status;

-- ============================================
-- VERIFICATION - CHECK DATA
-- ============================================

SELECT '\n=== DATA SUMMARY ===' as '';

SELECT 'Instructors:' as Category, COUNT(*) as Total 
FROM instructors 
WHERE instructor_code IN ('GV001', 'GV002', 'GV003');

SELECT 'Courses:' as Category, COUNT(*) as Total 
FROM courses 
WHERE code LIKE 'IT30%' AND status = 'active';

SELECT 'Schedules:' as Category, COUNT(*) as Total 
FROM schedules 
WHERE course_id IN (SELECT id FROM courses WHERE code LIKE 'IT30%');

SELECT 'Attendance:' as Category, COUNT(*) as Total 
FROM attendance 
WHERE student_id = (SELECT id FROM students WHERE user_id = 4 LIMIT 1);

SELECT 'News:' as Category, COUNT(*) as Total 
FROM news 
WHERE status = 'published' AND (slug LIKE '%ntt%' OR slug LIKE '%ai%' OR slug LIKE '%lap-trinh%');

SELECT '\n=== TEST ACCOUNTS ===' as '';
SELECT 
    'Instructors' as Role,
    email as Email,
    'Password: 123456' as Password
FROM users 
WHERE email IN ('gv.nguyen@ntt.edu.vn', 'gv.tran@ntt.edu.vn', 'gv.le@ntt.edu.vn');

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

SELECT '\n✅ TEST DATA IMPORTED SUCCESSFULLY!' as '';
SELECT 'Instructor accounts created with password: 123456' as Info;
SELECT 'Refresh your browser to see the data on student home page' as Instructions;
