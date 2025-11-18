@echo off
REM ========================================
REM Quick Test All Schedule Endpoints
REM ========================================

echo.
echo ╔════════════════════════════════════════╗
echo ║  TESTING ALL SCHEDULE ENDPOINTS       ║
echo ╚════════════════════════════════════════╝
echo.

REM Check if backend is running
echo [1/3] Checking backend status...
curl -s http://localhost:3000/health > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Backend is not running!
    echo.
    echo Please start backend first:
    echo   cd backend
    echo   node src\server.js
    echo.
    pause
    exit /b 1
)
echo ✓ Backend is running
echo.

REM Test basic endpoints
echo [2/3] Testing 6 basic endpoints...
node test-schedule-endpoints.js
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Basic tests failed!
    pause
    exit /b 1
)
echo.

REM Test advanced endpoints
echo [3/3] Testing 5 advanced endpoints...
node test-advanced-schedule.js
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Advanced tests failed!
    pause
    exit /b 1
)
echo.

echo ╔════════════════════════════════════════╗
echo ║  ✓ ALL TESTS PASSED!                  ║
echo ╚════════════════════════════════════════╝
echo.
echo Total: 11 endpoints tested successfully
echo.
pause
