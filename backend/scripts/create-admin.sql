/**
 * Quick SQL script để tạo admin
 * Copy và chạy trong MySQL Workbench hoặc terminal
 */

-- Tạo admin user (password: admin123)
INSERT INTO users (email, password, full_name, role, status, created_at, updated_at)
VALUES (
  'admin@ntt.edu.vn',
  '$2b$10$YourHashedPasswordHere', -- Sẽ thay sau
  'Administrator',
  'admin',
  'active',
  NOW(),
  NOW()
);

-- Lấy user_id vừa tạo
SELECT id FROM users WHERE email = 'admin@ntt.edu.vn';
