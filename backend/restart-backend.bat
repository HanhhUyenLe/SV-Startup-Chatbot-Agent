@echo off
echo ========================================
echo   RESTART BACKEND SERVER
echo ========================================
echo.

echo [1/3] Stopping old Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
if %errorlevel% == 0 (
    echo   ✅ Stopped all Node.js processes
) else (
    echo   ⚠️  No Node.js processes found
)
timeout /t 2 /nobreak >nul

echo.
echo [2/3] Starting backend server...
cd backend
start "NTT Backend Server" cmd /k "node src/server.js"
timeout /t 3 /nobreak >nul

echo.
echo [3/3] Checking if server is running...
curl -s http://localhost:3000/api/health >nul 2>&1
if %errorlevel% == 0 (
    echo   ✅ Server is running on http://localhost:3000
) else (
    echo   ⚠️  Server may still be starting...
    echo   Check the server window for details
)

echo.
echo ✅ Backend server restarted!
echo    - API: http://localhost:3000
echo    - Logs: Check the backend server window
echo.
pause
