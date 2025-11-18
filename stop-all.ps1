# ============================================================
# Stop All Services - NTT Student Support Platform
# ============================================================

Write-Host "============================================================" -ForegroundColor Red
Write-Host "🛑 Stopping All Services" -ForegroundColor Red
Write-Host "============================================================" -ForegroundColor Red
Write-Host ""

# Dừng các process đang chạy trên các port
Write-Host "🔍 Finding and stopping processes..." -ForegroundColor Yellow
Write-Host ""

# Function để kill process trên port
function Stop-ProcessOnPort {
    param([int]$Port)
    
    $process = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | 
               Select-Object -ExpandProperty OwningProcess -First 1
    
    if ($process) {
        Write-Host "   ⚡ Stopping process on port $Port (PID: $process)" -ForegroundColor Cyan
        Stop-Process -Id $process -Force -ErrorAction SilentlyContinue
        Write-Host "   ✅ Port $Port freed" -ForegroundColor Green
    } else {
        Write-Host "   ℹ️  No process running on port $Port" -ForegroundColor Gray
    }
}

# 1. Stop Backend (Port 3000)
Write-Host "🔧 Stopping Backend..." -ForegroundColor Magenta
Stop-ProcessOnPort -Port 3000

# 2. Stop Frontend (Port 4200)
Write-Host "🎨 Stopping Frontend..." -ForegroundColor Magenta
Stop-ProcessOnPort -Port 4200

# 3. Stop Chatbot (Port 8501)
Write-Host "🤖 Stopping Chatbot..." -ForegroundColor Magenta
Stop-ProcessOnPort -Port 8501

# Dừng tất cả PowerShell jobs
Write-Host ""
Write-Host "📦 Stopping background jobs..." -ForegroundColor Yellow
$jobs = Get-Job -ErrorAction SilentlyContinue
if ($jobs) {
    Stop-Job -Job $jobs -ErrorAction SilentlyContinue
    Remove-Job -Job $jobs -Force -ErrorAction SilentlyContinue
    Write-Host "   ✅ All jobs stopped" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  No background jobs found" -ForegroundColor Gray
}

# Kill node processes nếu còn
Write-Host ""
Write-Host "🧹 Cleaning up Node.js processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $nodeProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "   ✅ Node.js processes stopped" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  No Node.js processes found" -ForegroundColor Gray
}

# Kill python processes của chatbot
Write-Host ""
Write-Host "🧹 Cleaning up Python processes..." -ForegroundColor Yellow
$pythonProcesses = Get-Process -Name "python*" -ErrorAction SilentlyContinue | 
                   Where-Object { $_.MainWindowTitle -like "*app.py*" -or $_.CommandLine -like "*app.py*" }
if ($pythonProcesses) {
    $pythonProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "   ✅ Python processes stopped" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  No Python chatbot processes found" -ForegroundColor Gray
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "✅ All services stopped successfully!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
