@echo off
cls
echo ==========================================
echo   QUICK RESTART - NTT CHATBOT SERVER
echo ==========================================
echo.

echo [1] Killing Python processes...
taskkill /F /IM python.exe >nul 2>&1
timeout /t 1 /nobreak >nul

echo [2] Cleaning context file...
if exist rental_session_contexts.json (
    del rental_session_contexts.json
    echo     - Deleted context
)

echo [3] Starting server...
echo     - URL: http://127.0.0.1:8501
echo     - Press Ctrl+C to stop
echo.
python app.py
