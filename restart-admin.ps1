# Force Restart Flask Server (Run as Administrator)
# This script kills all Python processes and restarts Flask

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  FORCE RESTART FLASK SERVER" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

# Step 1: List Python processes
Write-Host "[Step 1] Finding Python processes..." -ForegroundColor Green
Get-Process python -ErrorAction SilentlyContinue | Format-Table Id, StartTime, Path -AutoSize

# Step 2: Stop all Python processes
Write-Host "`n[Step 2] Stopping ALL Python processes..." -ForegroundColor Green
try {
    Stop-Process -Name python -Force -ErrorAction Stop
    Write-Host "   SUCCESS: All Python processes stopped" -ForegroundColor Green
} catch {
    Write-Host "   WARNING: Some processes may still be running" -ForegroundColor Yellow
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "`n   PLEASE USE TASK MANAGER:" -ForegroundColor Yellow
    Write-Host "   1. Press Ctrl+Shift+Esc" -ForegroundColor White
    Write-Host "   2. Find python.exe (PID 18508)" -ForegroundColor White
    Write-Host "   3. Right-click -> End Task" -ForegroundColor White
    Write-Host "`n   Press any key after killing process..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

# Step 3: Verify no Python running
Write-Host "`n[Step 3] Verifying no Python processes..." -ForegroundColor Green
Start-Sleep -Seconds 2
$remaining = Get-Process python -ErrorAction SilentlyContinue
if ($remaining) {
    Write-Host "   WARNING: Python still running!" -ForegroundColor Red
    $remaining | Format-Table Id, StartTime, Path -AutoSize
    Write-Host "`n   Please kill manually in Task Manager" -ForegroundColor Yellow
    exit 1
} else {
    Write-Host "   SUCCESS: No Python processes running" -ForegroundColor Green
}

# Step 4: Delete old context file
Write-Host "`n[Step 4] Deleting old context file..." -ForegroundColor Green
if (Test-Path "rental_session_contexts.json") {
    Remove-Item "rental_session_contexts.json" -Force
    Write-Host "   SUCCESS: Deleted rental_session_contexts.json" -ForegroundColor Green
} else {
    Write-Host "   INFO: Context file not found (OK)" -ForegroundColor White
}

# Step 5: Start Flask server
Write-Host "`n[Step 5] Starting Flask server..." -ForegroundColor Green
Write-Host "   URL: http://127.0.0.1:8501" -ForegroundColor Cyan
Write-Host "   Press Ctrl+C to stop`n" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

# Start Flask in THIS terminal (not background)
python app.py
