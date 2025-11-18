-- ========================================
-- NTT STUDENT SUPPORT PLATFORM
-- Dashboard Tables Migration Script
-- Created: November 14, 2025
-- Purpose: Real data for Student Dashboard APIs
-- ========================================

USE ntt_student_support;

-- ========================================
-- 1. COURSE SCHEDULES TABLE
-- Lịch học của sinh viên theo từng môn học
-- ========================================
CREATE TABLE IF NOT EXISTS course_schedules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room VARCHAR(50),
  building VARCHAR(100),
  semester INT NOT NULL,
  year INT NOT NULL,
  status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  
  INDEX idx_student_semester (student_id, semester, year),
  INDEX idx_day_of_week (day_of_week),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Lịch học của sinh viên theo tuần';

-- ========================================
-- 2. ATTENDANCE RECORDS TABLE
-- Điểm danh của sinh viên
-- ========================================
CREATE TABLE IF NOT EXISTS attendance_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  schedule_id INT,
  attendance_date DATE NOT NULL,
  status ENUM('present', 'absent', 'late', 'excused') NOT NULL,
  notes TEXT,
  semester INT NOT NULL,
  year INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (schedule_id) REFERENCES course_schedules(id) ON DELETE SET NULL,
  
  UNIQUE KEY unique_attendance (student_id, course_id, attendance_date),
  INDEX idx_student_semester (student_id, semester, year),
  INDEX idx_date (attendance_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Điểm danh sinh viên theo từng buổi học';

-- ========================================
-- 3. EXAMS TABLE
-- Lịch thi của các môn học
-- ========================================
CREATE TABLE IF NOT EXISTS exams (
  id INT PRIMARY KEY AUTO_INCREMENT,
  course_id INT NOT NULL,
  exam_type ENUM('midterm', 'final', 'quiz', 'practical') NOT NULL,
  exam_name VARCHAR(255),
  exam_date DATE NOT NULL,
  exam_time TIME NOT NULL,
  duration INT NOT NULL COMMENT 'Thời gian thi (phút)',
  room VARCHAR(50),
  building VARCHAR(100),
  max_score DECIMAL(5,2) DEFAULT 10.00,
  semester INT NOT NULL,
  year INT NOT NULL,
  status ENUM('scheduled', 'ongoing', 'completed', 'cancelled') DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  
  INDEX idx_course_semester (course_id, semester, year),
  INDEX idx_exam_date (exam_date),
  INDEX idx_exam_type (exam_type),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Lịch thi của các môn học';

-- ========================================
-- 4. EXAM RESULTS TABLE (Optional - for future)
-- Kết quả thi của sinh viên
-- ========================================
CREATE TABLE IF NOT EXISTS exam_results (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  exam_id INT NOT NULL,
  score DECIMAL(5,2),
  status ENUM('passed', 'failed', 'absent', 'pending') DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
  
  UNIQUE KEY unique_exam_result (student_id, exam_id),
  INDEX idx_student (student_id),
  INDEX idx_exam (exam_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Kết quả thi của sinh viên';

-- ========================================
-- 5. TUITION PAYMENTS TABLE
-- Học phí và thanh toán
-- ========================================
CREATE TABLE IF NOT EXISTS tuition_payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  semester INT NOT NULL,
  year INT NOT NULL,
  total_fee DECIMAL(12,2) NOT NULL COMMENT 'Tổng học phí (VNĐ)',
  paid_amount DECIMAL(12,2) DEFAULT 0.00 COMMENT 'Số tiền đã đóng (VNĐ)',
  debt_amount DECIMAL(12,2) GENERATED ALWAYS AS (total_fee - paid_amount) STORED COMMENT 'Số tiền còn nợ (VNĐ)',
  due_date DATE COMMENT 'Hạn đóng học phí',
  payment_status ENUM('unpaid', 'partial', 'paid', 'overdue') DEFAULT 'unpaid',
  payment_date DATE COMMENT 'Ngày đóng tiền gần nhất',
  payment_method ENUM('cash', 'bank_transfer', 'card', 'online') COMMENT 'Phương thức thanh toán',
  transaction_id VARCHAR(100) COMMENT 'Mã giao dịch',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  
  UNIQUE KEY unique_tuition (student_id, semester, year),
  INDEX idx_student (student_id),
  INDEX idx_semester (semester, year),
  INDEX idx_payment_status (payment_status),
  INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Học phí và thanh toán của sinh viên';

-- ========================================
-- VERIFY TABLES CREATED
-- ========================================
SELECT 
  TABLE_NAME,
  TABLE_ROWS,
  CREATE_TIME,
  TABLE_COMMENT
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'ntt_student_support'
  AND TABLE_NAME IN ('course_schedules', 'attendance_records', 'exams', 'exam_results', 'tuition_payments')
ORDER BY TABLE_NAME;

-- ========================================
-- SUCCESS MESSAGE
-- ========================================
SELECT '✅ Migration completed successfully!' AS status,
       '5 tables created: course_schedules, attendance_records, exams, exam_results, tuition_payments' AS message;
