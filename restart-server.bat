@echo off
echo ========================================
echo   FORCE RESTART FLASK SERVER
echo ========================================
echo.

echo [1/3] Killing all Python processes...
taskkill /F /IM python.exe /T >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/3] Cleaning up context file...
if exist rental_session_contexts.json (
    del rental_session_contexts.json
    echo    - Deleted rental_session_contexts.json
) else (
    echo    - No context file to delete
)
echo.

echo [3/3] Starting Flask server...
echo    Server will start at http://127.0.0.1:8501
echo    Press Ctrl+C to stop
echo.
python app.py
