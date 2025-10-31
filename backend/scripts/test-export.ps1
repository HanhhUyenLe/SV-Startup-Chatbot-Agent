# Test Excel Export API
# Phase 2 - Day 2

$baseUrl = "http://localhost:3000/api"
$outputDir = "E:\DATT\chatbot_ui\backend\exports"

Write-Host "=== Excel Export Test ===" -ForegroundColor Cyan
Write-Host ""

# Create output directory
if (-not (Test-Path $outputDir)) {
  New-Item -ItemType Directory -Path $outputDir | Out-Null
}

# Login
Write-Host "📝 Step 1: Admin login..." -ForegroundColor Yellow
$loginData = @{
  email = "test.admin@ntt.edu.vn"
  password = "Test@123"
} | ConvertTo-Json

$loginResp = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post `
  -ContentType "application/json" -Body $loginData
$token = $loginResp.data.token
Write-Host "✅ Logged in" -ForegroundColor Green
Write-Host ""

# Test 1: Download empty template
Write-Host "📝 Test 1: Download import template..." -ForegroundColor Yellow
try {
  $templateFile = Join-Path $outputDir "template.xlsx"
  Invoke-WebRequest -Uri "$baseUrl/students/export?template=true" `
    -Headers @{ Authorization = "Bearer $token" } `
    -OutFile $templateFile
  
  $fileSize = (Get-Item $templateFile).Length
  Write-Host "✅ Template downloaded: $templateFile ($fileSize bytes)" -ForegroundColor Green
} catch {
  Write-Host "❌ Template download failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 2: Export all students (Excel)
Write-Host "📝 Test 2: Export all students (Excel)..." -ForegroundColor Yellow
try {
  $excelFile = Join-Path $outputDir "all_students.xlsx"
  Invoke-WebRequest -Uri "$baseUrl/students/export?format=xlsx" `
    -Headers @{ Authorization = "Bearer $token" } `
    -OutFile $excelFile
  
  $fileSize = (Get-Item $excelFile).Length
  Write-Host "✅ Excel exported: $excelFile ($fileSize bytes)" -ForegroundColor Green
} catch {
  Write-Host "❌ Excel export failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 3: Export all students (CSV)
Write-Host "📝 Test 3: Export all students (CSV)..." -ForegroundColor Yellow
try {
  $csvFile = Join-Path $outputDir "all_students.csv"
  Invoke-WebRequest -Uri "$baseUrl/students/export?format=csv" `
    -Headers @{ Authorization = "Bearer $token" } `
    -OutFile $csvFile
  
  $fileSize = (Get-Item $csvFile).Length
  Write-Host "✅ CSV exported: $csvFile ($fileSize bytes)" -ForegroundColor Green
  
  # Show first 5 lines
  Write-Host "  First 5 lines:" -ForegroundColor Cyan
  Get-Content $csvFile -TotalCount 5 | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
} catch {
  Write-Host "❌ CSV export failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 4: Export with filters (status=active)
Write-Host "📝 Test 4: Export active students only..." -ForegroundColor Yellow
try {
  $activeFile = Join-Path $outputDir "active_students.xlsx"
  Invoke-WebRequest -Uri "$baseUrl/students/export?format=xlsx&status=active" `
    -Headers @{ Authorization = "Bearer $token" } `
    -OutFile $activeFile
  
  $fileSize = (Get-Item $activeFile).Length
  Write-Host "✅ Active students exported: $activeFile ($fileSize bytes)" -ForegroundColor Green
} catch {
  Write-Host "❌ Active students export failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 5: Export with selected columns
Write-Host "📝 Test 5: Export with selected columns..." -ForegroundColor Yellow
try {
  $columnsFile = Join-Path $outputDir "students_basic.xlsx"
  $columns = "student_code,full_name,email,status"
  Invoke-WebRequest -Uri "$baseUrl/students/export?format=xlsx&columns=$columns" `
    -Headers @{ Authorization = "Bearer $token" } `
    -OutFile $columnsFile
  
  $fileSize = (Get-Item $columnsFile).Length
  Write-Host "✅ Selected columns exported: $columnsFile ($fileSize bytes)" -ForegroundColor Green
  Write-Host "  Columns: $columns" -ForegroundColor Cyan
} catch {
  Write-Host "❌ Columns export failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 6: Export with search
Write-Host "📝 Test 6: Export with search filter..." -ForegroundColor Yellow
try {
  $searchFile = Join-Path $outputDir "students_search.csv"
  Invoke-WebRequest -Uri "$baseUrl/students/export?format=csv&search=Valid" `
    -Headers @{ Authorization = "Bearer $token" } `
    -OutFile $searchFile
  
  $fileSize = (Get-Item $searchFile).Length
  $lineCount = (Get-Content $searchFile).Count
  Write-Host "✅ Search results exported: $searchFile ($fileSize bytes, $lineCount lines)" -ForegroundColor Green
} catch {
  Write-Host "❌ Search export failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Summary
Write-Host "📊 Export Summary:" -ForegroundColor Cyan
Write-Host "  Output directory: $outputDir" -ForegroundColor Gray
Get-ChildItem $outputDir -File | ForEach-Object {
  $size = if ($_.Length -gt 1KB) { "$([math]::Round($_.Length/1KB, 2)) KB" } else { "$($_.Length) bytes" }
  Write-Host "  - $($_.Name): $size" -ForegroundColor Gray
}

Write-Host ""
Write-Host "🎉 Export Test Complete!" -ForegroundColor Green
Write-Host "➡️ Check files in: $outputDir" -ForegroundColor Cyan
