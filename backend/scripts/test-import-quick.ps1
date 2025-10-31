# Quick Test - Excel Import with Known Admin
# Phase 2 - Day 1

$baseUrl = "http://localhost:3000/api"

Write-Host "=== Excel Import Quick Test ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Create admin if not exists
Write-Host "📝 Step 1: Create test admin..." -ForegroundColor Yellow
$adminData = @{
  email = "test.admin@ntt.edu.vn"
  password = "Test@123"
  full_name = "Test Admin"
  role = "admin"
  student_code = "ADMIN001"
} | ConvertTo-Json

try {
  $regResp = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post `
    -ContentType "application/json" -Body $adminData
  Write-Host "✅ Admin created!" -ForegroundColor Green
} catch {
  if ($_.Exception.Response.StatusCode -eq 409) {
    Write-Host "ℹ️ Admin already exists (OK)" -ForegroundColor Cyan
  } else {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
  }
}
Write-Host ""

# Step 2: Login
Write-Host "📝 Step 2: Admin login..." -ForegroundColor Yellow
$loginData = @{
  email = "test.admin@ntt.edu.vn"
  password = "Test@123"
} | ConvertTo-Json

try {
  $loginResp = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post `
    -ContentType "application/json" -Body $loginData
  
  $token = $loginResp.data.token
  Write-Host "✅ Login successful! Token: $($token.Substring(0, 20))..." -ForegroundColor Green
  Write-Host ""
} catch {
  Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

# Step 3: Test Import Endpoint (without file - checking route)
Write-Host "📝 Step 3: Test import endpoint (no file)..." -ForegroundColor Yellow
try {
  $response = Invoke-WebRequest -Uri "$baseUrl/students/import" -Method Post `
    -Headers @{ Authorization = "Bearer $token" } `
    -ErrorAction SilentlyContinue
  
  Write-Host "Response: $($response.StatusCode)" -ForegroundColor Cyan
} catch {
  $statusCode = $_.Exception.Response.StatusCode.value__
  $errorBody = $_.ErrorDetails.Message | ConvertFrom-Json
  
  Write-Host "Status: $statusCode" -ForegroundColor Yellow
  Write-Host "Error: $($errorBody.error.code) - $($errorBody.error.message)" -ForegroundColor Yellow
  
  if ($statusCode -eq 400 -and $errorBody.error.code -eq "NO_FILE") {
    Write-Host "✅ Endpoint working! (Expected error: NO_FILE)" -ForegroundColor Green
  }
}
Write-Host ""

Write-Host "✅ Quick Test Complete!" -ForegroundColor Green
Write-Host "➡️ Next: Create Excel file and test full import" -ForegroundColor Cyan
