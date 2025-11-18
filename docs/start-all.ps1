# ============================================================
# Start All Services - NTT Student Support Platform
# ============================================================
# Chạy đồng thời: Backend (Node.js) + Frontend (Angular) + Chatbot (Flask)
# ============================================================

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "🚀 Starting NTT Student Support Platform" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra xem các thư mục có tồn tại không
$backendPath = ".\backend"
$frontendPath = ".\frontend"
$chatbotPath = "."

if (-not (Test-Path $backendPath)) {
    Write-Host "❌ Backend folder not found!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $frontendPath)) {
    Write-Host "❌ Frontend folder not found!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path ".\app.py")) {
    Write-Host "❌ Chatbot (app.py) not found!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ All folders found" -ForegroundColor Green
Write-Host ""

# Tạo job để chạy các service trong background
Write-Host "📦 Starting services..." -ForegroundColor Yellow
Write-Host ""

# 1. Start Backend (Node.js - Port 3000)
Write-Host "🔧 Starting Backend (Node.js)..." -ForegroundColor Magenta
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:backendPath
    npm run dev
}
Write-Host "   ✅ Backend job started (Job ID: $($backendJob.Id))" -ForegroundColor Green
Start-Sleep -Seconds 2

# 2. Start Frontend (Angular - Port 4200)
Write-Host "🎨 Starting Frontend (Angular)..." -ForegroundColor Magenta
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:frontendPath
    npm start
}
Write-Host "   ✅ Frontend job started (Job ID: $($frontendJob.Id))" -ForegroundColor Green
Start-Sleep -Seconds 2

# 3. Start Chatbot (Flask - Port 8501)
Write-Host "🤖 Starting Chatbot (Flask)..." -ForegroundColor Magenta
$chatbotJob = Start-Job -ScriptBlock {
    Set-Location $using:chatbotPath
    python app.py
}
Write-Host "   ✅ Chatbot job started (Job ID: $($chatbotJob.Id))" -ForegroundColor Green

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "✅ All services are starting up!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 Service URLs:" -ForegroundColor Yellow
Write-Host "   🔧 Backend:  http://localhost:3000" -ForegroundColor White
Write-Host "   🎨 Frontend: http://localhost:4200" -ForegroundColor White
Write-Host "   🤖 Chatbot:  http://localhost:8501" -ForegroundColor White
Write-Host ""
Write-Host "⏳ Waiting for services to fully start (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

Write-Host ""
Write-Host "🌐 Opening browser..." -ForegroundColor Cyan
Start-Process "http://localhost:4200"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "💡 How to use:" -ForegroundColor Yellow
Write-Host "   - Press Ctrl+C to view running jobs" -ForegroundColor White
Write-Host "   - Run 'Get-Job' to see job status" -ForegroundColor White
Write-Host "   - Run 'Receive-Job -Id <ID>' to see job output" -ForegroundColor White
Write-Host "   - Run '.\stop-all.ps1' to stop all services" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Giữ script chạy và hiển thị logs
Write-Host "📊 Monitoring services (Press Ctrl+C to exit)..." -ForegroundColor Cyan
Write-Host ""

try {
    while ($true) {
        # Kiểm tra trạng thái jobs
        $allJobs = @($backendJob, $frontendJob, $chatbotJob)
        
        foreach ($job in $allJobs) {
            if ($job.State -eq "Failed") {
                Write-Host "❌ Job $($job.Id) failed!" -ForegroundColor Red
                Receive-Job -Id $job.Id
            }
        }
        
        Start-Sleep -Seconds 5
    }
}
finally {
    Write-Host ""
    Write-Host "🛑 Stopping all services..." -ForegroundColor Red
    Stop-Job -Id $backendJob.Id, $frontendJob.Id, $chatbotJob.Id -ErrorAction SilentlyContinue
    Remove-Job -Id $backendJob.Id, $frontendJob.Id, $chatbotJob.Id -Force -ErrorAction SilentlyContinue
    Write-Host "✅ All services stopped" -ForegroundColor Green
}
