# PowerShell script to run MySQL migration
# Execute: .\run-migration.ps1

$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$sqlFile = "E:\DATT\chatbot_ui\backend\src\migrations\20251120-add-major-to-library-resources.sql"
$database = "ntt_student_support"
$username = "root"
$password = "password123"

Write-Host "🚀 Running migration: add-major-to-library-resources..." -ForegroundColor Cyan

if (Test-Path $mysqlPath) {
    & $mysqlPath -u $username -p"$password" $database -e "source $sqlFile"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Migration completed successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Migration failed with exit code: $LASTEXITCODE" -ForegroundColor Red
    }
} else {
    Write-Host "⚠️ MySQL CLI not found at: $mysqlPath" -ForegroundColor Yellow
    Write-Host "📝 Please run migration manually:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Option 1: MySQL Workbench" -ForegroundColor White
    Write-Host "1. Open MySQL Workbench" -ForegroundColor Gray
    Write-Host "2. File → Open SQL Script" -ForegroundColor Gray
    Write-Host "3. Select: $sqlFile" -ForegroundColor Gray
    Write-Host "4. Execute (Ctrl+Shift+Enter)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Option 2: Command Line (find mysql.exe first)" -ForegroundColor White
    Write-Host 'Get-ChildItem -Path "C:\Program Files\MySQL" -Recurse -Filter mysql.exe' -ForegroundColor Gray
}
