@echo off
REM Run MySQL migration scripts
REM Created: November 14, 2025

echo ====================================
echo NTT STUDENT SUPPORT - DATABASE MIGRATION
echo ====================================
echo.

echo Step 1: Creating dashboard tables...
mysql -u root ntt_student_support < create_dashboard_tables.sql
if %errorlevel% neq 0 (
    echo ERROR: Failed to create tables
    pause
    exit /b 1
)
echo SUCCESS: Tables created
echo.

echo Step 2: Inserting sample data...
mysql -u root ntt_student_support < insert_dashboard_sample_data.sql
if %errorlevel% neq 0 (
    echo ERROR: Failed to insert data
    pause
    exit /b 1
)
echo SUCCESS: Sample data inserted
echo.

echo ====================================
echo MIGRATION COMPLETED SUCCESSFULLY!
echo ====================================
pause
