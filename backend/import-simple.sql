-- ============================================
-- SIMPLE TEST DATA - STEP BY STEP
-- ============================================
USE ntt_student_support;

-- Step 1: Make password nullable
ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL;

-- Step 2: Clean up existing test data (if any)
DELETE FROM attendance WHERE student_id IN (SELECT id FROM students WHERE user_id = 4);
DELETE FROM schedules WHERE course_id IN (SELECT id FROM courses WHERE code LIKE 'IT30%');
DELETE FROM courses WHERE code LIKE 'IT30%';
DELETE FROM instructors WHERE instructor_code IN ('GV001', 'GV002', 'GV003');
DELETE FROM users WHERE email IN ('gv.nguyen@ntt.edu.vn', 'gv.tran@ntt.edu.vn', 'gv.le@ntt.edu.vn');
DELETE FROM news WHERE slug LIKE '%ntt%' OR slug LIKE '%ai%';

-- Step 3: Add 3 instructors (without password)
INSERT INTO users (email, full_name, role, status) VALUES
('gv.nguyen@ntt.edu.vn', 'TS. Nguyễn Văn An', 'admin', 'active'),
('gv.tran@ntt.edu.vn', 'ThS. Trần Thị Bình', 'admin', 'active'),
('gv.le@ntt.edu.vn', 'PGS.TS. Lê Văn Cường', 'admin', 'active');

-- Step 4: Create instructor profiles
INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization)
SELECT id, 'GV001', 'Khoa CNTT', 'phd', 'full-time', 'active', '0909123456', '["AI", "ML"]'
FROM users WHERE email = 'gv.nguyen@ntt.edu.vn';

INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization)
SELECT id, 'GV002', 'Khoa CNTT', 'master', 'full-time', 'active', '0909234567', '["Web"]'
FROM users WHERE email = 'gv.tran@ntt.edu.vn';

INSERT INTO instructors (user_id, instructor_code, department, degree, employment_type, status, phone, specialization)
SELECT id, 'GV003', 'Khoa CNTT', 'professor', 'full-time', 'active', '0909345678', '["Database"]'
FROM users WHERE email = 'gv.le@ntt.edu.vn';

-- Step 5: Add courses
INSERT INTO courses (code, name, credits, faculty_id, description, status) VALUES
('IT301', 'Lập trình Web', 3, 1, 'HTML, CSS, JavaScript', 'active'),
('IT302', 'Cơ sở dữ liệu', 3, 1, 'SQL, NoSQL', 'active'),
('IT303', 'Mạng máy tính', 3, 1, 'TCP/IP, Routing', 'active'),
('IT304', 'Trí tuệ nhân tạo', 3, 1, 'ML, Deep Learning', 'active'),
('IT305', 'Phát triển Mobile', 3, 1, 'Android, iOS', 'active');

-- Step 6: Add schedules (Monday)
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

-- Step 7: Add schedules (Tuesday)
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

-- Step 8: Add more schedules (Wed-Fri)
INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT305'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV002'),
    'wednesday', '07:30:00', '09:30:00', 'D101', '2024-1', 45, 40, 'scheduled';

INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT301'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV001'),
    'thursday', '09:45:00', '11:45:00', 'A301', '2024-1', 50, 45, 'scheduled';

INSERT INTO schedules (course_id, instructor_id, day_of_week, start_time, end_time, room, semester, max_students, enrolled_count, status)
SELECT 
    (SELECT id FROM courses WHERE code = 'IT302'),
    (SELECT id FROM instructors WHERE instructor_code = 'GV002'),
    'friday', '13:30:00', '15:30:00', 'B205', '2024-1', 50, 42, 'scheduled';

-- Step 9: Add attendance records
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
WHERE c.code = 'IT301' AND s.day_of_week = 'monday';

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
WHERE c.code = 'IT302' AND s.day_of_week = 'monday';

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-05',
    'late',
    (SELECT id FROM users WHERE email = 'gv.le@ntt.edu.vn'),
    'Đến muộn 10 phút'
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT303' AND s.day_of_week = 'tuesday';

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
WHERE c.code = 'IT301' AND s.day_of_week = 'thursday';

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
WHERE c.code = 'IT302' AND s.day_of_week = 'friday';

-- Add more attendance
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
WHERE c.code = 'IT301' AND s.day_of_week = 'monday'
LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-11',
    'absent',
    (SELECT id FROM users WHERE email = 'gv.tran@ntt.edu.vn'),
    'Không có phép'
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT302' AND s.day_of_week = 'monday'
LIMIT 1;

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
WHERE c.code = 'IT303' AND s.day_of_week = 'tuesday'
LIMIT 1;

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
WHERE c.code = 'IT301' AND s.day_of_week = 'thursday'
LIMIT 1;

INSERT INTO attendance (schedule_id, student_id, date, status, recorded_by, notes)
SELECT 
    s.id,
    (SELECT id FROM students WHERE user_id = 4 LIMIT 1),
    '2024-11-15',
    'present',
    (SELECT id FROM users WHERE email = 'gv.tran@ntt.edu.vn'),
    NULL
FROM schedules s
JOIN courses c ON s.course_id = c.id
WHERE c.code = 'IT302' AND s.day_of_week = 'friday'
LIMIT 1;

-- Step 10: Add news articles
INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views)
SELECT 
    'Trường ĐH Nguyễn Tất Thành tổ chức hội thảo khoa học quốc tế',
    'truong-dh-nguyen-tat-thanh-to-chuc-hoi-thao-khoa-hoc-quoc-te',
    'Hội thảo thu hút hơn 200 giảng viên, nghiên cứu sinh từ 15 quốc gia tham dự.',
    '<p>Ngày 15/11/2024, trường Đại học Nguyễn Tất Thành đã tổ chức thành công hội thảo khoa học quốc tế.</p>',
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
    '<p>Cuộc thi Lập trình toàn quốc năm 2024 đã khép lại với chiến thắng thuộc về đội tuyển NTT.</p>',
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
    'Khóa học kéo dài 3 tháng, cung cấp kiến thức từ cơ bản đến nâng cao.',
    '<p>Trường Đại học Nguyễn Tất Thành thông báo khai giảng khóa đào tạo ngắn hạn về AI.</p>',
    'announcements',
    id,
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    'published',
    '2024-11-08 10:00:00',
    3420
FROM users WHERE email = 'admin@ntt.edu.vn' LIMIT 1;

-- Verification
SELECT 'Instructors:' as Info, COUNT(*) as Count FROM instructors;
SELECT 'Courses:' as Info, COUNT(*) as Count FROM courses WHERE status = 'active';
SELECT 'Schedules:' as Info, COUNT(*) as Count FROM schedules;
SELECT 'Attendance:' as Info, COUNT(*) as Count FROM attendance;
SELECT 'News:' as Info, COUNT(*) as Count FROM news WHERE status = 'published';

SELECT '✅ TEST DATA INSERTED!' as Status;
