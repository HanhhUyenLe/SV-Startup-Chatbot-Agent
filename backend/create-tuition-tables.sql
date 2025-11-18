-- ============================================
-- CREATE TUITION TABLE
-- ============================================
-- Table để lưu thông tin học phí và thanh toán của sinh viên

USE ntt_student_support;

-- Drop table if exists
DROP TABLE IF EXISTS tuition_payments;
DROP TABLE IF EXISTS tuition;

-- Create tuition table (học phí theo kỳ)
CREATE TABLE tuition (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  semester VARCHAR(20) NOT NULL COMMENT 'HK1, HK2, HK3',
  academic_year INT NOT NULL COMMENT 'Năm học: 2024, 2025',
  total_amount DECIMAL(12,2) NOT NULL COMMENT 'Tổng học phí (VNĐ)',
  paid_amount DECIMAL(12,2) DEFAULT 0 COMMENT 'Số tiền đã thanh toán',
  remaining_amount DECIMAL(12,2) GENERATED ALWAYS AS (total_amount - paid_amount) STORED COMMENT 'Số tiền còn lại',
  due_date DATE NOT NULL COMMENT 'Hạn thanh toán',
  status ENUM('unpaid', 'partial', 'paid', 'overdue') DEFAULT 'unpaid',
  discount DECIMAL(12,2) DEFAULT 0 COMMENT 'Giảm giá/học bổng',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  
  UNIQUE KEY unique_tuition (student_id, semester, academic_year),
  INDEX idx_student (student_id),
  INDEX idx_status (status),
  INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create tuition_payments table (lịch sử thanh toán)
CREATE TABLE tuition_payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tuition_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền thanh toán',
  payment_date DATE NOT NULL COMMENT 'Ngày thanh toán',
  payment_method ENUM('cash', 'bank_transfer', 'credit_card', 'momo', 'vnpay') DEFAULT 'bank_transfer',
  transaction_code VARCHAR(100) NULL COMMENT 'Mã giao dịch',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (tuition_id) REFERENCES tuition(id) ON DELETE CASCADE,
  
  INDEX idx_tuition (tuition_id),
  INDEX idx_payment_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED TEST DATA
-- ============================================

SET @test_student_id = (SELECT id FROM students WHERE user_id = (SELECT id FROM users WHERE email = 'sv.test@ntt.edu.vn'));

-- Học phí HK3 2023 (đã hoàn thành và thanh toán)
INSERT INTO tuition (student_id, semester, academic_year, total_amount, paid_amount, due_date, status, discount)
VALUES 
(@test_student_id, 'HK3', 2023, 6000000, 6000000, '2023-12-15', 'paid', 0);

SET @tuition_hk3_2023 = LAST_INSERT_ID();

-- Lịch sử thanh toán HK3 2023
INSERT INTO tuition_payments (tuition_id, amount, payment_date, payment_method, transaction_code)
VALUES 
(@tuition_hk3_2023, 6000000, '2023-12-10', 'bank_transfer', 'TXN2023120001');

-- Học phí HK1 2024 (đang học, đã thanh toán một phần)
INSERT INTO tuition (student_id, semester, academic_year, total_amount, paid_amount, due_date, status, discount, notes)
VALUES 
(@test_student_id, 'HK1', 2024, 9000000, 5000000, '2024-12-15', 'partial', 500000, 'Học bổng khuyến khích học tập');

SET @tuition_hk1_2024 = LAST_INSERT_ID();

-- Lịch sử thanh toán HK1 2024
INSERT INTO tuition_payments (tuition_id, amount, payment_date, payment_method, transaction_code)
VALUES 
(@tuition_hk1_2024, 3000000, '2024-09-05', 'bank_transfer', 'TXN2024090501'),
(@tuition_hk1_2024, 2000000, '2024-10-10', 'vnpay', 'VNPAY2024101001');

-- Verification query
SELECT 
  t.id,
  t.semester,
  t.academic_year,
  t.total_amount,
  t.paid_amount,
  t.remaining_amount,
  t.due_date,
  t.status,
  t.discount,
  COUNT(tp.id) as payment_count,
  s.student_code,
  u.full_name
FROM tuition t
JOIN students s ON s.id = t.student_id
JOIN users u ON u.id = s.user_id
LEFT JOIN tuition_payments tp ON tp.tuition_id = t.id
WHERE u.email = 'sv.test@ntt.edu.vn'
GROUP BY t.id
ORDER BY t.academic_year DESC, t.semester DESC;

-- Summary
SELECT 
  '✅ Tuition tables created!' as message,
  COUNT(DISTINCT t.id) as total_tuition_records,
  COUNT(tp.id) as total_payments,
  SUM(t.paid_amount) as total_paid,
  SUM(t.remaining_amount) as total_remaining
FROM tuition t
LEFT JOIN tuition_payments tp ON tp.tuition_id = t.id
WHERE t.student_id = @test_student_id;
