/**
 * Create Exams Table
 * Stores exam schedule for courses
 */

-- Drop existing table
DROP TABLE IF EXISTS exams;

-- Create exams table
CREATE TABLE exams (
  id INT PRIMARY KEY AUTO_INCREMENT,
  course_id INT NOT NULL,
  exam_type ENUM('midterm', 'final', 'practical', 'quiz', 'makeup') NOT NULL DEFAULT 'final',
  exam_date DATE NOT NULL,
  exam_time TIME NOT NULL,
  duration INT NOT NULL COMMENT 'Duration in minutes',
  room VARCHAR(50) NOT NULL,
  building VARCHAR(50) DEFAULT NULL,
  max_students INT DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  status ENUM('scheduled', 'completed', 'cancelled', 'postponed') DEFAULT 'scheduled',
  semester VARCHAR(20) NOT NULL COMMENT 'e.g., HK1, HK2, HK3',
  academic_year INT NOT NULL COMMENT 'e.g., 2024',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_course_id (course_id),
  INDEX idx_exam_date (exam_date),
  INDEX idx_semester_year (semester, academic_year),
  INDEX idx_status (status),
  UNIQUE KEY unique_exam (course_id, exam_type, semester, academic_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert seed data for test student's courses
-- Student is enrolled in: IT301, IT302, IT303 (HK1 2024)
-- Previous courses: IT304, IT305 (HK3 2023)

-- HK1 2024 Exams (Current Semester - Upcoming)
INSERT INTO exams (course_id, exam_type, exam_date, exam_time, duration, room, building, max_students, semester, academic_year, status, notes) VALUES
-- IT301: Cơ sở dữ liệu (Database)
(1, 'midterm', '2024-11-25', '08:00:00', 90, 'A301', 'Tòa A', 40, 'HK1', 2024, 'scheduled', 'Mang theo giấy tờ tùy thân'),
(1, 'final', '2025-01-10', '14:00:00', 120, 'A301', 'Tòa A', 40, 'HK1', 2024, 'scheduled', 'Thi trên máy tính, không được mang tài liệu'),

-- IT302: Lập trình Web (Web Programming)
(2, 'midterm', '2024-11-20', '10:00:00', 90, 'B201', 'Tòa B', 35, 'HK1', 2024, 'scheduled', 'Thi thực hành trên máy'),
(2, 'practical', '2024-12-05', '08:00:00', 180, 'Phòng Lab 1', 'Tòa C', 20, 'HK1', 2024, 'scheduled', 'Làm đồ án nhóm, mang laptop'),
(2, 'final', '2025-01-15', '08:00:00', 120, 'B201', 'Tòa B', 35, 'HK1', 2024, 'scheduled', NULL),

-- IT303: Mạng máy tính (Computer Networks)
(3, 'quiz', '2024-11-18', '15:00:00', 45, 'A205', 'Tòa A', 50, 'HK1', 2024, 'scheduled', 'Kiểm tra 15 phút đầu tiết'),
(3, 'midterm', '2024-12-01', '14:00:00', 90, 'A205', 'Tòa A', 50, 'HK1', 2024, 'scheduled', NULL),
(3, 'final', '2025-01-20', '10:00:00', 120, 'Hội trường A', 'Tòa A', 200, 'HK1', 2024, 'scheduled', 'Thi chung nhiều lớp');

-- HK3 2023 Exams (Previous Semester - Completed)
INSERT INTO exams (course_id, exam_type, exam_date, exam_time, duration, room, building, max_students, semester, academic_year, status, notes) VALUES
-- IT304: Thuật toán (Algorithms) - Completed
(4, 'midterm', '2023-11-15', '08:00:00', 90, 'A301', 'Tòa A', 40, 'HK3', 2023, 'completed', NULL),
(4, 'final', '2024-01-10', '14:00:00', 120, 'A301', 'Tòa A', 40, 'HK3', 2023, 'completed', NULL),

-- IT305: Cấu trúc dữ liệu (Data Structures) - Completed
(5, 'midterm', '2023-11-20', '10:00:00', 90, 'B201', 'Tòa B', 35, 'HK3', 2023, 'completed', NULL),
(5, 'final', '2024-01-15', '08:00:00', 120, 'B201', 'Tòa B', 35, 'HK3', 2023, 'completed', NULL);

-- Display created records
SELECT 
  e.id,
  c.name AS course_name,
  c.code AS course_code,
  e.exam_type,
  e.exam_date,
  e.exam_time,
  e.duration,
  e.room,
  e.semester,
  e.academic_year,
  e.status
FROM exams e
JOIN courses c ON e.course_id = c.id
ORDER BY e.academic_year DESC, e.exam_date ASC;

-- Display summary
SELECT 
  e.semester,
  e.academic_year,
  e.status,
  COUNT(*) AS total_exams
FROM exams e
GROUP BY e.semester, e.academic_year, e.status
ORDER BY e.academic_year DESC, e.semester DESC, e.status;
