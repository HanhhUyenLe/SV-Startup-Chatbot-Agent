@echo off
echo ======================================
echo  Import Test Data to MySQL Database
echo ======================================
echo.

REM Try common MySQL installation paths
set MYSQL_PATHS[0]="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
set MYSQL_PATHS[1]="C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
set MYSQL_PATHS[2]="C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin\mysql.exe"
set MYSQL_PATHS[3]="C:\xampp\mysql\bin\mysql.exe"
set MYSQL_PATHS[4]="C:\wamp64\bin\mysql\mysql8.0.31\bin\mysql.exe"

set MYSQL_EXE=
for /L %%i in (0,1,4) do (
    if exist !MYSQL_PATHS[%%i]! (
        set MYSQL_EXE=!MYSQL_PATHS[%%i]!
        goto :found
    )
)

:found
if "%MYSQL_EXE%"=="" (
    echo [ERROR] MySQL not found in common paths!
    echo.
    echo Please install MySQL or update the path in this script.
    echo Common paths checked:
    echo   - C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe
    echo   - C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe
    echo   - C:\xampp\mysql\bin\mysql.exe
    echo   - C:\wamp64\bin\mysql\...
    echo.
    echo Alternative: Use MySQL Workbench to import test-data.sql manually.
    pause
    exit /b 1
)

echo [INFO] MySQL found at: %MYSQL_EXE%
echo.

REM Database configuration
set DB_HOST=localhost
set DB_PORT=3306
set DB_NAME=ntt_student_support
set DB_USER=root
set /p DB_PASSWORD="Enter MySQL root password (default: 12345678): "

if "%DB_PASSWORD%"=="" set DB_PASSWORD=12345678

echo.
echo [INFO] Importing test data...
echo [INFO] Database: %DB_NAME%
echo [INFO] User: %DB_USER%
echo [INFO] Script: test-data.sql
echo.

%MYSQL_EXE% -h %DB_HOST% -P %DB_PORT% -u %DB_USER% -p%DB_PASSWORD% %DB_NAME% < test-data.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo  SUCCESS! Test data imported
    echo ========================================
    echo.
    echo Data imported:
    echo   - 3 Instructors with user accounts
    echo   - 5 Courses (IT301-IT305)
    echo   - 7 Schedules (Monday-Friday)
    echo   - 10 Attendance records
    echo   - 3 News articles
    echo.
    echo Next steps:
    echo   1. Restart backend server: npm start
    echo   2. Open frontend: http://localhost:4200/student/home
    echo   3. Login with: student@ntt.edu.vn / student123
    echo   4. Verify data appears correctly
    echo.
) else (
    echo.
    echo ========================================
    echo  ERROR! Import failed
    echo ========================================
    echo.
    echo Common issues:
    echo   1. Wrong password - Check .env file
    echo   2. Database doesn't exist - Create it first:
    echo      CREATE DATABASE ntt_student_support;
    echo   3. MySQL service not running - Start it:
    echo      net start MySQL80
    echo.
)

pause
