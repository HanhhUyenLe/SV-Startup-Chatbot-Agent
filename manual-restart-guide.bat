@echo off
REM Quick Manual Restart Guide
echo.
echo ==========================================
echo   MANUAL RESTART INSTRUCTIONS
echo ==========================================
echo.
echo Step 1: Open Task Manager
echo    Press Ctrl+Shift+Esc
echo.
echo Step 2: Find Python Process
echo    Look for: python.exe (PID 18508)
echo.
echo Step 3: End Task
echo    Right-click -^> End Task
echo.
echo Step 4: Start Server
echo    Run: python app.py
echo.
echo ==========================================
echo.
echo Press any key to open Task Manager...
pause >nul
taskmgr
