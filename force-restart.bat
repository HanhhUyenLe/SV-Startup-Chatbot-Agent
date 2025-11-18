@echo off
echo ==========================================
echo   FORCE KILL ALL PYTHON + RESTART
echo ==========================================
echo.

echo [Step 1] Finding all Python processes...
tasklist /FI "IMAGENAME eq python.exe" /FO TABLE

echo.
echo [Step 2] Killing ALL Python processes...
taskkill /F /IM python.exe /T
if %ERRORLEVEL% EQU 0 (
    echo    SUCCESS: All Python killed
) else (
    echo    WARNING: Some processes couldn't be killed
    echo    You may need to close them manually in Task Manager
)

echo.
echo [Step 3] Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo.
echo [Step 4] Deleting old context...
if exist rental_session_contexts.json (
    del rental_session_contexts.json
    echo    SUCCESS: Deleted rental_session_contexts.json
) else (
    echo    INFO: No context file found
)

echo.
echo [Step 5] Starting Flask server...
echo    URL: http://127.0.0.1:8501
echo    Press Ctrl+C to stop
echo.
echo ==========================================
echo.

python app.py
