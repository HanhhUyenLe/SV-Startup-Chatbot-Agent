# PowerShell script to run scraper daemon in background
# Alternative to PM2 for Windows

Write-Host "=" -ForegroundColor Cyan -NoNewline
Write-Host ("=" * 69) -ForegroundColor Cyan
Write-Host "NTT RENTAL SCRAPER - Background Deployment (Windows)" -ForegroundColor Green
Write-Host "=" -ForegroundColor Cyan -NoNewline
Write-Host ("=" * 69) -ForegroundColor Cyan

# Check if already running
$existing = Get-Process python -ErrorAction SilentlyContinue | Where-Object {$_.CommandLine -like "*scraper-daemon.py*"}
if ($existing) {
    Write-Host "`n[WARNING] Scraper daemon already running (PID: $($existing.Id))" -ForegroundColor Yellow
    Write-Host "Stop it first with: Stop-Process -Id $($existing.Id)" -ForegroundColor Yellow
    exit 1
}

# Create logs directory
if (-not (Test-Path "logs")) {
    New-Item -ItemType Directory -Path "logs" | Out-Null
}

# Start daemon in background
Write-Host "`n[INFO] Starting scraper daemon..." -ForegroundColor Cyan
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$logFile = "logs/scraper-$timestamp.log"

$job = Start-Process python `
    -ArgumentList "scraper-daemon.py" `
    -WorkingDirectory (Get-Location) `
    -NoNewWindow `
    -PassThru `
    -RedirectStandardOutput "logs/scraper-out-$timestamp.log" `
    -RedirectStandardError "logs/scraper-err-$timestamp.log"

Start-Sleep -Seconds 3

# Check if started successfully
if ($job.HasExited) {
    Write-Host "[ERROR] Daemon failed to start!" -ForegroundColor Red
    Write-Host "Check logs/scraper-err-$timestamp.log for details" -ForegroundColor Red
    exit 1
}

Write-Host "[SUCCESS] Scraper daemon started!" -ForegroundColor Green
Write-Host "`nProcess Info:" -ForegroundColor Cyan
Write-Host "  PID: $($job.Id)"
Write-Host "  Log: $logFile"
Write-Host "  Status: Running"

Write-Host "`nMonitoring:" -ForegroundColor Cyan
Write-Host "  View logs: Get-Content logs/scraper-daemon.log -Wait"
Write-Host "  Check status: Get-Process -Id $($job.Id)"
Write-Host "  Stop daemon: Stop-Process -Id $($job.Id)"

Write-Host "`nDatabase Stats (in 30 seconds):" -ForegroundColor Cyan
Start-Sleep -Seconds 30

python -c @"
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
from scrapers.database_handler import MySQLRentalHandler
h = MySQLRentalHandler()
s = h.get_stats()
print(f'  Total rentals: {s.get(\"total\", 0)}')
print(f'  Active: {s.get(\"active\", 0)}')
print(f'  Districts: {len(s.get(\"by_district\", []))}')
"@

Write-Host "`n" -NoNewline
Write-Host "=" -ForegroundColor Cyan -NoNewline
Write-Host ("=" * 69) -ForegroundColor Cyan
Write-Host "[SUCCESS] Daemon running in background (PID: $($job.Id))" -ForegroundColor Green
Write-Host "=" -ForegroundColor Cyan -NoNewline
Write-Host ("=" * 69) -ForegroundColor Cyan
