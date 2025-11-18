# Run Phase 5 Database Migration
# Tạo tables cho public pages

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PHASE 5: PUBLIC PAGES MIGRATION" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$sqlFile = "e:\DATT\chatbot_ui\database\phase5-public-pages.sql"
$mysqlPath = "C:\xampp\mysql\bin\mysql.exe"
$user = "root"
$password = ""  # Empty password from .env
$database = "ntt_student_support"

# Check if MySQL exists
if (-not (Test-Path $mysqlPath)) {
    Write-Host "ERROR: MySQL not found at $mysqlPath" -ForegroundColor Red
    Write-Host "Please update the path in this script." -ForegroundColor Yellow
    exit 1
}

# Check if SQL file exists
if (-not (Test-Path $sqlFile)) {
    Write-Host "ERROR: SQL file not found: $sqlFile" -ForegroundColor Red
    exit 1
}

Write-Host "Running migration..." -ForegroundColor Yellow
Write-Host "Database: $database" -ForegroundColor Gray
Write-Host "SQL File: $sqlFile" -ForegroundColor Gray
Write-Host ""

# Run migration
try {
    if ($password -eq "") {
        Get-Content $sqlFile | & $mysqlPath -u $user $database
    } else {
        Get-Content $sqlFile | & $mysqlPath -u $user -p"$password" $database
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "MIGRATION COMPLETED SUCCESSFULLY!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Created tables:" -ForegroundColor Cyan
        Write-Host "  - admission_methods" -ForegroundColor White
        Write-Host "  - admission_timeline" -ForegroundColor White
        Write-Host "  - admission_scores" -ForegroundColor White
        Write-Host "  - university_info" -ForegroundColor White
        Write-Host "  - leaders" -ForegroundColor White
        Write-Host "  - facilities" -ForegroundColor White
        Write-Host "  - partners" -ForegroundColor White
        Write-Host "  - testimonials" -ForegroundColor White
        Write-Host "  - resources" -ForegroundColor White
        Write-Host "  - contact_submissions" -ForegroundColor White
        Write-Host "  - platform_features" -ForegroundColor White
        Write-Host ""
        Write-Host "Next step: Run seed data" -ForegroundColor Yellow
        Write-Host "Command: node backend/seed/index.js" -ForegroundColor Gray
    } else {
        Write-Host ""
        Write-Host "ERROR: Migration failed!" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host ""
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
