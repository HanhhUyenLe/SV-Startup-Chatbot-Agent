# Force Restart Flask Server with Admin Rights

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FORCE RESTART FLASK SERVER" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill all Python processes
Write-Host "[1/3] Killing all Python processes..." -ForegroundColor Yellow
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "   ✓ Done" -ForegroundColor Green
Write-Host ""

# Step 2: Clean up context file
Write-Host "[2/3] Cleaning up context file..." -ForegroundColor Yellow
if (Test-Path rental_session_contexts.json) {
    Remove-Item rental_session_contexts.json -Force
    Write-Host "   ✓ Deleted rental_session_contexts.json" -ForegroundColor Green
} else {
    Write-Host "   - No context file to delete" -ForegroundColor Gray
}
Write-Host ""

# Step 3: Start server
Write-Host "[3/3] Starting Flask server..." -ForegroundColor Yellow
Write-Host "   Server will start at http://127.0.0.1:8501" -ForegroundColor Cyan
Write-Host "   Press Ctrl+C to stop" -ForegroundColor Cyan
Write-Host ""

python app.py
