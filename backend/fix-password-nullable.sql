-- ============================================
-- FIX: Make password field NULLABLE in users table
-- ============================================
-- Purpose: Allow inserting test users without password (will be set later)
-- Date: November 10, 2025

USE ntt_student_support;

-- Modify users table to allow NULL password
ALTER TABLE users 
MODIFY COLUMN password VARCHAR(255) NULL;

-- Verify the change
DESCRIBE users;

SELECT '✅ Password field is now NULLABLE!' as Status;
