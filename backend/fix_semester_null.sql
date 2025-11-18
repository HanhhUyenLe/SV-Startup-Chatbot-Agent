-- Fix semester column to allow NULL in schedules table
-- Run this in MySQL Workbench or command line

USE ntt_student_support;

-- Alter semester column to allow NULL
ALTER TABLE schedules 
MODIFY COLUMN semester VARCHAR(20) NULL 
COMMENT 'Semester identifier (e.g., "2024-1", "Fall 2024")';

-- Also add academic_year column if not exists (matching validation)
ALTER TABLE schedules 
ADD COLUMN IF NOT EXISTS academic_year INT NULL 
COMMENT 'Academic year (e.g., 2024)';

-- Verify changes
DESC schedules;

-- Show some sample data
SELECT id, course_id, semester, academic_year, room, day_of_week 
FROM schedules 
LIMIT 5;
