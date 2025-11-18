@echo off
REM Quick District Test Runner
REM Tests multiple districts in sequence

echo ==========================================
echo   DISTRICT FILTERING - QUICK TEST
echo ==========================================
echo.

REM Test Quan 12
echo [1/3] Testing Quan 12...
python quick_test_district.py "Quan 12"
if %ERRORLEVEL% NEQ 0 (
    echo    FAILED: Quan 12 has wrong districts!
    set FAILED=1
) else (
    echo    PASSED: Quan 12 OK
)
echo.

timeout /t 2 >nul

REM Test Quan 4
echo [2/3] Testing Quan 4...
python quick_test_district.py "Quan 4"
if %ERRORLEVEL% NEQ 0 (
    echo    FAILED: Quan 4 has wrong districts!
    set FAILED=1
) else (
    echo    PASSED: Quan 4 OK
)
echo.

timeout /t 2 >nul

REM Test Thu Duc
echo [3/3] Testing Thu Duc...
python quick_test_district.py "Thu Duc"
if %ERRORLEVEL% NEQ 0 (
    echo    FAILED: Thu Duc has wrong districts!
    set FAILED=1
) else (
    echo    PASSED: Thu Duc OK
)
echo.

echo ==========================================
if defined FAILED (
    echo   RESULT: SOME TESTS FAILED
    echo   District filtering needs fixing!
) else (
    echo   RESULT: ALL TESTS PASSED
    echo   District filtering is working correctly!
)
echo ==========================================

pause
