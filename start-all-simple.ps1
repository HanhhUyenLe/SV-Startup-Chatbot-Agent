# ============================================================
# Start All Services (Simple) - NTT Student Support Platform
# ============================================================
# Version đơn giản: Mở 3 terminal windows riêng biệt
# ============================================================

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "🚀 Starting NTT Student Support Platform (Simple Mode)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Start Backend in new terminal
Write-Host "🔧 Opening Backend terminal..." -ForegroundColor Magenta
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"
Start-Sleep -Seconds 1

# 2. Start Frontend in new terminal
Write-Host "🎨 Opening Frontend terminal..." -ForegroundColor Magenta
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd frontend; npm start"
Start-Sleep -Seconds 1

# 3. Start Chatbot in new terminal
Write-Host "🤖 Opening Chatbot terminal..." -ForegroundColor Magenta
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "python app.py"
Start-Sleep -Seconds 1

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "✅ All services are starting in separate terminals!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 Service URLs:" -ForegroundColor Yellow
Write-Host "   🔧 Backend:  http://localhost:3000" -ForegroundColor White
Write-Host "   🎨 Frontend: http://localhost:4200" -ForegroundColor White
Write-Host "   🤖 Chatbot:  http://localhost:8501" -ForegroundColor White
Write-Host ""
Write-Host "⏳ Waiting 30 seconds before opening browser..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

Write-Host "🌐 Opening browser..." -ForegroundColor Cyan
Start-Process "http://localhost:4200"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "✅ Done! Check the opened terminal windows" -ForegroundColor Green
Write-Host "💡 To stop: Close each terminal window or run stop-all.ps1" -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Green
