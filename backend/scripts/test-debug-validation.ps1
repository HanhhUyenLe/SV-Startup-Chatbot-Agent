# Debug Excel Import Validation
$baseUrl = "http://localhost:3000/api"

Write-Host "=== Debug Validation Errors ===" -ForegroundColor Cyan
Write-Host ""

# Login
$loginData = @{
  email = "test.admin@ntt.edu.vn"
  password = "Test@123"
} | ConvertTo-Json

$loginResp = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post `
  -ContentType "application/json" -Body $loginData
$token = $loginResp.data.token

# Validate
$excelFile = "E:\DATT\chatbot_ui\backend\sample-students.xlsx"
$form = @{
  file = Get-Item $excelFile
  mode = "validate"
}

try {
  $response = Invoke-RestMethod -Uri "$baseUrl/students/import" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $token" } `
    -Form $form

  Write-Host "✅ Validation Response:" -ForegroundColor Green
  $response.data | ConvertTo-Json -Depth 10
  
  if ($response.data.errorReport) {
    Write-Host ""
    Write-Host "❌ Error Details:" -ForegroundColor Red
    $response.data.errorReport | ConvertTo-Json -Depth 10
  }
} catch {
  Write-Host "❌ Request failed: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) {
    $error = $_.ErrorDetails.Message | ConvertFrom-Json
    $error | ConvertTo-Json -Depth 10
  }
}
