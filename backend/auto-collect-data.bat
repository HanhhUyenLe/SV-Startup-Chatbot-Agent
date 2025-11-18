@echo off
REM ===================================================================
REM AUTO DATA COLLECTION SCRIPT - NTT WEBSITE
REM Tự động thu thập dữ liệu từ ntt.edu.vn và import vào database
REM ===================================================================

echo ========================================
echo NTT DATA COLLECTION AUTOMATION
echo ========================================
echo.

REM Check Python installation
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://python.org
    pause
    exit /b 1
)

echo [INFO] Python detected
echo.

REM Step 1: Install dependencies
echo ========================================
echo STEP 1: Installing Python dependencies
echo ========================================
echo.

cd python-scripts
if not exist "requirements-scraper.txt" (
    echo [ERROR] requirements-scraper.txt not found!
    pause
    exit /b 1
)

pip install -r requirements-scraper.txt
if errorlevel 1 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Dependencies installed
echo.

REM Step 2: Run web scraper
echo ========================================
echo STEP 2: Scraping NTT website
echo ========================================
echo.
echo Target: https://ntt.edu.vn
echo.

python scrape_ntt_website.py
if errorlevel 1 (
    echo [ERROR] Scraping failed
    echo.
    echo Troubleshooting:
    echo - Check internet connection
    echo - Verify ntt.edu.vn is accessible
    echo - Check scraper.log for details
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Data scraped successfully
echo.

REM Check if JSON file exists
if not exist "ntt_scraped_data.json" (
    echo [ERROR] ntt_scraped_data.json not found
    echo Scraping may have failed silently
    pause
    exit /b 1
)

REM Step 3: Preview scraped data
echo ========================================
echo STEP 3: Preview scraped data
echo ========================================
echo.

type ntt_scraped_data.json | findstr /i "admission_methods admission_timeline leaders"
echo.
echo [INFO] Full data saved in: ntt_scraped_data.json
echo.

REM Step 4: Ask for database password
echo ========================================
echo STEP 4: Import to MySQL database
echo ========================================
echo.

set /p DB_PASSWORD="Enter MySQL root password (press Enter if no password): "

REM Update password in import script
python -c "import json; data = open('import_to_database.py', 'r', encoding='utf-8').read(); data = data.replace(\"'password': ''\", \"'password': '%DB_PASSWORD%'\"); open('import_to_database.py', 'w', encoding='utf-8').write(data)"

echo.
echo [INFO] Starting database import...
echo.

python import_to_database.py
if errorlevel 1 (
    echo [ERROR] Database import failed
    echo.
    echo Troubleshooting:
    echo - Check MySQL is running
    echo - Verify database 'ntt_student_support' exists
    echo - Check username/password is correct
    echo - Check import.log for details
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Data imported successfully
echo.

REM Step 5: Cleanup and summary
echo ========================================
echo COLLECTION SUMMARY
echo ========================================
echo.
echo Files created:
echo   - ntt_scraped_data.json (raw data)
echo   - scraper.log (scraping log)
echo   - import.log (import log)
echo.
echo Data collected and imported:
python -c "import json; data = json.load(open('ntt_scraped_data.json', encoding='utf-8')); print('  - Admission methods:', len(data.get('admission_methods', []))); print('  - Timeline events:', len(data.get('admission_timeline', []))); print('  - Admission scores:', len(data.get('admission_scores', []))); print('  - Leaders:', len(data.get('leaders', []))); print('  - Facilities:', len(data.get('facilities', []))); print('  - Partners:', len(data.get('partners', []))); print('  - FAQs:', len(data.get('faqs', [])))"

echo.
echo ========================================
echo SUCCESS! Data collection completed
echo ========================================
echo.
echo Next steps:
echo   1. Restart backend server: cd backend ^&^& node src/server.js
echo   2. Check frontend: cd frontend ^&^& ng serve
echo   3. Test all pages with real data
echo.

cd ..
pause
