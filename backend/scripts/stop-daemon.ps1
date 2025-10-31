# PowerShell script to stop scraper daemon

Write-Host "Stopping NTT Rental Scraper..." -ForegroundColor Cyan

# Find all python processes running scraper-daemon.py
$processes = Get-Process python -ErrorAction SilentlyContinue | Where-Object {
    $cmdLine = (Get-CimInstance Win32_Process -Filter "ProcessId = $($_.Id)" -ErrorAction SilentlyContinue).CommandLine
    $cmdLine -like "*scraper-daemon.py*"
}

if ($processes) {
    foreach ($proc in $processes) {
        Write-Host "Stopping process PID: $($proc.Id)..." -ForegroundColor Yellow
        Stop-Process -Id $proc.Id -Force
    }
    Write-Host "[SUCCESS] Scraper daemon stopped" -ForegroundColor Green
} else {
    Write-Host "[INFO] No scraper daemon running" -ForegroundColor Yellow
}
