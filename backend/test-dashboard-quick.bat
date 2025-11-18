@echo off
REM Quick test for Student Home Dashboard APIs
REM Run this after logging in to get JWT token

echo ========================================
echo Student Home Dashboard API Quick Test
echo ========================================
echo.

REM Health check first
echo [1/5] Testing Health Check...
curl -X GET http://localhost:3000/health
echo.
echo.

echo [2/5] Testing Login (to get token)...
echo Username: student1 / Password: password123
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"student1\",\"password\":\"password123\"}"
echo.
echo.

echo ========================================
echo COPY THE TOKEN FROM ABOVE!
echo Then manually test these URLs:
echo ========================================
echo.
echo 1. Today's Schedule:
echo    curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/student-home/schedule/today
echo.
echo 2. Attendance Stats:
echo    curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/student-home/attendance/stats
echo.
echo 3. Upcoming Exams:
echo    curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/student-home/exams/upcoming
echo.
echo 4. Tuition Status:
echo    curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/student-home/tuition/status
echo.
echo ========================================
echo Or open Swagger UI:
echo http://localhost:3000/api-docs
echo ========================================

pause
