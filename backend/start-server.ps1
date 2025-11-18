# Start NTT Backend Server
# Ensures correct working directory for .env loading

Set-Location -Path $PSScriptRoot
Write-Host "Starting NTT Student Support Backend Server..." -ForegroundColor Green
Write-Host "Working directory: $(Get-Location)" -ForegroundColor Cyan
node src/server.js
