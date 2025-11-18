# Force Restart Flask Server
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FORCE RESTART FLASK SERVER" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Kill processes
Write-Host "[1/3] Killing Python processes..." -ForegroundColor Yellow
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "   Done" -ForegroundColor Green
Write-Host ""

# Clean context
Write-Host "[2/3] Cleaning context file..." -ForegroundColor Yellow
if (Test-Path rental_session_contexts.json) {
    Remove-Item rental_session_contexts.json -Force
    Write-Host "   Deleted rental_session_contexts.json" -ForegroundColor Green
}
Write-Host ""

# Start server
Write-Host "[3/3] Starting server..." -ForegroundColor Yellow
Write-Host "   URL: http://127.0.0.1:8501" -ForegroundColor Cyan
Write-Host ""
python app.py
