@echo off
REM Quick API Test Script
echo ========================================
echo NTT API Testing
echo ========================================
echo.

echo Test 1: Backend Health Check
curl -s http://localhost:3000/api/health
echo.
echo.

echo Test 2: Get Faculties
curl -s http://localhost:3000/api/admin/faculties | findstr "success"
echo.
echo.

echo Test 3: Get Programs
curl -s http://localhost:3000/api/admin/programs | findstr "success"
echo.
echo.

echo Test 4: Get Courses
curl -s http://localhost:3000/api/admin/courses | findstr "success"
echo.
echo.

echo Test 5: Get News
curl -s http://localhost:3000/api/admin/news | findstr "success"
echo.
echo.

echo ========================================
echo Testing Complete!
echo ========================================
echo.
echo Next: Open http://localhost:4200/admin/courses
pause
