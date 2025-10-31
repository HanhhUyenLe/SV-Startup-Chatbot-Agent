-- Add photo_url column to students table
ALTER TABLE students 
ADD COLUMN photo_url VARCHAR(500) AFTER enrollment_year;

-- Add photo_url index for faster queries
CREATE INDEX idx_photo_url ON students(photo_url);

-- Select to verify
SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'students' AND TABLE_SCHEMA = 'ntt_student_support' 
AND COLUMN_NAME = 'photo_url';
