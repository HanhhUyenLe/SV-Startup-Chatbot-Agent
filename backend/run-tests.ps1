# Run API Tests (keeps server running)
Write-Host "Running API Test Suite..." -ForegroundColor Cyan
Write-Host "Note: Make sure server is running on port 3000" -ForegroundColor Yellow
Write-Host ""

# Change to backend directory
Set-Location (Split-Path $MyInvocation.MyCommand.Path)

# Wait a moment for server to be ready
Start-Sleep -Seconds 1

# Run tests
node test-api.js

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
