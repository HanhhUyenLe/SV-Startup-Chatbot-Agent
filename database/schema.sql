-- NTT Student Support Platform Database Schema
-- MySQL 8.0+
-- Character Set: utf8mb4
-- Collation: utf8mb4_unicode_ci

-- Drop existing database (if needed)
-- DROP DATABASE IF EXISTS ntt_student_support;

-- Create database
CREATE DATABASE IF NOT EXISTS ntt_student_support
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ntt_student_support;

-- =====================================================
-- TABLE: users
-- Description: Core user accounts (admin, student)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
  status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  last_login DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: faculties
-- Description: Khoa (Faculty)
-- =====================================================
CREATE TABLE IF NOT EXISTS faculties (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  description TEXT,
  dean_name VARCHAR(100),
  phone VARCHAR(20),
  email VARCHAR(100),
  website VARCHAR(255),
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: majors
-- Description: Ngành học (Major)
-- =====================================================
CREATE TABLE IF NOT EXISTS majors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_id INT,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  description TEXT,
  duration INT DEFAULT 4 COMMENT 'Duration in years',
  degree_type ENUM('bachelor', 'master', 'doctor') DEFAULT 'bachelor',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (faculty_id) REFERENCES faculties(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_faculty (faculty_id),
  INDEX idx_code (code),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: students
-- Description: Student information
-- =====================================================
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  student_code VARCHAR(20) NOT NULL UNIQUE,
  major_id INT,
  phone VARCHAR(20),
  address VARCHAR(255),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other'),
  status ENUM('active', 'inactive', 'graduated', 'suspended') DEFAULT 'active',
  gpa DECIMAL(3, 2) COMMENT 'GPA 0.00 - 4.00',
  enrollment_year INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_student_code (student_code),
  INDEX idx_major (major_id),
  INDEX idx_status (status),
  INDEX idx_enrollment_year (enrollment_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: news
-- Description: News and announcements
-- =====================================================
CREATE TABLE IF NOT EXISTS news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  content TEXT NOT NULL,
  summary TEXT,
  image_url VARCHAR(500),
  category ENUM('announcement', 'event', 'academic', 'admission', 'other') DEFAULT 'announcement',
  author_id INT,
  views INT DEFAULT 0,
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  published_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_slug (slug),
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_published_at (published_at),
  FULLTEXT INDEX ft_title_content (title, content)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: chat_sessions
-- Description: Chat sessions for tracking conversations
-- =====================================================
CREATE TABLE IF NOT EXISTS chat_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  session_id VARCHAR(100) NOT NULL UNIQUE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME,
  message_count INT DEFAULT 0,
  status ENUM('active', 'ended') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_session_id (session_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: chat_messages
-- Description: Individual chat messages
-- =====================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT,
  message TEXT NOT NULL,
  is_user BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'TRUE = user message, FALSE = bot response',
  has_audio BOOLEAN DEFAULT FALSE,
  audio_url VARCHAR(500),
  sentiment ENUM('positive', 'neutral', 'negative'),
  response_time INT COMMENT 'Response time in milliseconds',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_session_id (session_id),
  INDEX idx_is_user (is_user),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: audit_logs
-- Description: Admin activity logs
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action VARCHAR(100) NOT NULL COMMENT 'e.g., CREATE_STUDENT, UPDATE_NEWS',
  entity_type VARCHAR(50) COMMENT 'e.g., Student, News, User',
  entity_id INT,
  old_value JSON COMMENT 'Previous state',
  new_value JSON COMMENT 'New state',
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_action (action),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: faqs
-- Description: Frequently Asked Questions
-- =====================================================
CREATE TABLE IF NOT EXISTS faqs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(50),
  view_count INT DEFAULT 0,
  helpful_count INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_status (status),
  FULLTEXT INDEX ft_question_answer (question, answer)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- Insert default admin user (password: admin123)
INSERT INTO users (email, password, full_name, role, status) VALUES
('admin@ntt.edu.vn', '$2b$10$9XQbRz7Ks5YqZ5N5Z5Z5Zeu5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 'Administrator', 'admin', 'active');
-- Note: Password hash above is example. Real hash will be generated by bcrypt in application

-- Insert sample faculties
INSERT INTO faculties (name, code, description, status) VALUES
('Khoa Công nghệ Thông tin', 'CNTT', 'Faculty of Information Technology', 'active'),
('Khoa Kinh tế', 'KT', 'Faculty of Economics', 'active'),
('Khoa Ngoại ngữ', 'NN', 'Faculty of Foreign Languages', 'active'),
('Khoa Kỹ thuật', 'KY', 'Faculty of Engineering', 'active');

-- Insert sample majors
INSERT INTO majors (faculty_id, name, code, description, duration, degree_type, status) VALUES
(1, 'Công nghệ Phần mềm', 'CNPM', 'Software Engineering', 4, 'bachelor', 'active'),
(1, 'Khoa học Máy tính', 'KHMT', 'Computer Science', 4, 'bachelor', 'active'),
(1, 'An toàn Thông tin', 'ATTT', 'Information Security', 4, 'bachelor', 'active'),
(2, 'Quản trị Kinh doanh', 'QTKD', 'Business Administration', 4, 'bachelor', 'active'),
(2, 'Kế toán', 'KT', 'Accounting', 4, 'bachelor', 'active'),
(3, 'Tiếng Anh', 'TA', 'English', 4, 'bachelor', 'active'),
(4, 'Kỹ thuật Điện', 'KTD', 'Electrical Engineering', 4, 'bachelor', 'active');

-- Insert sample FAQs
INSERT INTO faqs (question, answer, category, status) VALUES
('Trường có bao nhiêu ngành học?', 'Trường Đại học Nguyễn Tất Thành có hơn 30 ngành đào tạo đại học và sau đại học thuộc nhiều lĩnh vực khác nhau.', 'academic', 'active'),
('Làm thế nào để đăng ký học phần?', 'Sinh viên đăng ký học phần qua hệ thống Portal của trường trong thời gian quy định. Vui lòng theo dõi thông báo từ Phòng Đào tạo.', 'academic', 'active'),
('Học phí một học kỳ là bao nhiêu?', 'Học phí phụ thuộc vào ngành học và số tín chỉ đăng ký. Thông tin chi tiết xem tại website của Phòng Tài vụ.', 'financial', 'active');

-- =====================================================
-- VIEWS FOR REPORTING
-- =====================================================

-- View: Active students by major
CREATE OR REPLACE VIEW v_students_by_major AS
SELECT 
  m.id AS major_id,
  m.name AS major_name,
  m.code AS major_code,
  f.name AS faculty_name,
  COUNT(s.id) AS student_count,
  AVG(s.gpa) AS average_gpa
FROM majors m
LEFT JOIN faculties f ON m.faculty_id = f.id
LEFT JOIN students s ON m.id = s.major_id AND s.status = 'active'
WHERE m.status = 'active'
GROUP BY m.id, m.name, m.code, f.name;

-- View: Chat session statistics
CREATE OR REPLACE VIEW v_chat_statistics AS
SELECT 
  DATE(cs.created_at) AS date,
  COUNT(DISTINCT cs.id) AS total_sessions,
  COUNT(DISTINCT cs.user_id) AS unique_users,
  SUM(cs.message_count) AS total_messages,
  AVG(cs.message_count) AS avg_messages_per_session,
  AVG(cm.response_time) AS avg_response_time
FROM chat_sessions cs
LEFT JOIN chat_messages cm ON cs.id = cm.session_id
GROUP BY DATE(cs.created_at);

-- =====================================================
-- STORED PROCEDURES
-- =====================================================

DELIMITER //

-- Procedure: Get student full profile
CREATE PROCEDURE sp_get_student_profile(IN p_student_id INT)
BEGIN
  SELECT 
    u.id AS user_id,
    u.email,
    u.full_name,
    u.status AS user_status,
    s.id AS student_id,
    s.student_code,
    s.phone,
    s.address,
    s.date_of_birth,
    s.gender,
    s.gpa,
    s.enrollment_year,
    s.status AS student_status,
    m.name AS major_name,
    m.code AS major_code,
    f.name AS faculty_name
  FROM users u
  INNER JOIN students s ON u.id = s.user_id
  LEFT JOIN majors m ON s.major_id = m.id
  LEFT JOIN faculties f ON m.faculty_id = f.id
  WHERE s.id = p_student_id;
END //

DELIMITER ;

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Additional composite indexes
ALTER TABLE chat_messages ADD INDEX idx_session_created (session_id, created_at);
ALTER TABLE audit_logs ADD INDEX idx_user_created (user_id, created_at);

-- =====================================================
-- DATABASE CONFIGURATION
-- =====================================================

-- Show table statistics
SELECT 
  TABLE_NAME,
  TABLE_ROWS,
  ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) AS 'SIZE_MB'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'ntt_student_support'
ORDER BY (DATA_LENGTH + INDEX_LENGTH) DESC;

-- Completion message
SELECT 'Database schema created successfully!' AS Status;
