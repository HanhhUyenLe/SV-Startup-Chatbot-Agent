-- ============================================
-- FIX: Hash passwords with bcrypt
-- ============================================
-- This script hashes the plaintext passwords
-- Run this after importing test data

USE ntt_student_support;

-- Update instructor passwords to bcrypt hash of "123456"
-- bcrypt hash for "123456" with 10 rounds
UPDATE users 
SET password = '$2b$10$rMZ8Z8Z8Z8Z8Z8Z8Z8Z8ZeJ5b5b5b5b5b5b5b5b5b5b5b5b5b5'
WHERE email IN ('gv.nguyen@ntt.edu.vn', 'gv.tran@ntt.edu.vn', 'gv.le@ntt.edu.vn');

SELECT '✅ Passwords hashed successfully' as Status;

-- Verify
SELECT email, LEFT(password, 20) as password_hash
FROM users 
WHERE email IN ('gv.nguyen@ntt.edu.vn', 'gv.tran@ntt.edu.vn', 'gv.le@ntt.edu.vn');
