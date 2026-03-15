# Test Excel Import API
# Phase 2 - Day 1

Write-Host "🧪 Testing Excel Import Feature..." -ForegroundColor Cyan
Write-Host ""

# Get admin token (from previous tests)
$loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body '{"email":"admin@ntt.edu.vn","password":"admin123"}'

$token = $loginResponse.data.token
Write-Host "✅ Admin token obtained" -ForegroundColor Green
Write-Host ""

# Create sample Excel file path
$excelPath = Join-Path $PSScriptRoot "sample-students.xlsx"

if (-Not (Test-Path $excelPath)) {
  Write-Host "⚠️ Sample Excel file not found: $excelPath" -ForegroundColor Yellow
  Write-Host "Creating sample Excel file..." -ForegroundColor Yellow
  
  # Create Excel file using PowerShell
  $excel = New-Object -ComObject Excel.Application
  $excel.Visible = $false
  $workbook = $excel.Workbooks.Add()
  $worksheet = $workbook.Worksheets.Item(1)
  
  # Headers
  $worksheet.Cells.Item(1, 1) = "student_code"
  $worksheet.Cells.Item(1, 2) = "full_name"
  $worksheet.Cells.Item(1, 3) = "email"
  $worksheet.Cells.Item(1, 4) = "major_code"
  $worksheet.Cells.Item(1, 5) = "enrollment_year"
  $worksheet.Cells.Item(1, 6) = "phone"
  $worksheet.Cells.Item(1, 7) = "date_of_birth"
  $worksheet.Cells.Item(1, 8) = "gender"
  
  # Sample data
  $worksheet.Cells.Item(2, 1) = "2148101001"
  $worksheet.Cells.Item(2, 2) = "Nguyen Van A"
  $worksheet.Cells.Item(2, 3) = "a.nguyen@ntt.edu.vn"
  $worksheet.Cells.Item(2, 4) = "CNTT"
  $worksheet.Cells.Item(2, 5) = 2021
  $worksheet.Cells.Item(2, 6) = "0901234567"
  $worksheet.Cells.Item(2, 7) = "2003-01-15"
  $worksheet.Cells.Item(2, 8) = "male"
  
  $worksheet.Cells.Item(3, 1) = "2148101002"
  $worksheet.Cells.Item(3, 2) = "Tran Thi B"
  $worksheet.Cells.Item(3, 3) = "b.tran@ntt.edu.vn"
  $worksheet.Cells.Item(3, 4) = "QTKD"
  $worksheet.Cells.Item(3, 5) = 2021
  $worksheet.Cells.Item(3, 6) = "0901234568"
  $worksheet.Cells.Item(3, 7) = "2003-05-20"
  $worksheet.Cells.Item(3, 8) = "female"
  
  $worksheet.Cells.Item(4, 1) = "2148101003"
  $worksheet.Cells.Item(4, 2) = "Le Van C"
  $worksheet.Cells.Item(4, 3) = "c.le@ntt.edu.vn"
  $worksheet.Cells.Item(4, 4) = "CNTT"
  $worksheet.Cells.Item(4, 5) = 2022
  $worksheet.Cells.Item(4, 6) = "0901234569"
  $worksheet.Cells.Item(4, 7) = "2004-02-10"
  $worksheet.Cells.Item(4, 8) = "male"
  
  # Save and close
  $workbook.SaveAs($excelPath)
  $excel.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
  
  Write-Host "✅ Sample Excel file created" -ForegroundColor Green
  Write-Host ""
}

# Test 1: Validate mode
Write-Host "📝 Test 1: Validate Excel file..." -ForegroundColor Yellow

$form = @{
  file = Get-Item $excelPath
  mode = "validate"
}

try {
  $response = Invoke-RestMethod -Uri "http://localhost:3000/api/students/import" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $token" } `
    -Form $form
  
  Write-Host "✅ Validation Response:" -ForegroundColor Green
  $response | ConvertTo-Json -Depth 10
  Write-Host ""
} catch {
  Write-Host "❌ Validation Failed:" -ForegroundColor Red
  $_.Exception.Message
  Write-Host ""
}

# Test 2: Import mode
Write-Host "📥 Test 2: Import students..." -ForegroundColor Yellow

$form = @{
  file = Get-Item $excelPath
  mode = "import"
}

try {
  $response = Invoke-RestMethod -Uri "http://localhost:3000/api/students/import" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $token" } `
    -Form $form
  
  Write-Host "✅ Import Response:" -ForegroundColor Green
  $response | ConvertTo-Json -Depth 10
  Write-Host ""
} catch {
  Write-Host "❌ Import Failed:" -ForegroundColor Red
  $_.Exception.Message
  if ($_.ErrorDetails.Message) {
    $_.ErrorDetails.Message | ConvertFrom-Json | ConvertTo-Json -Depth 10
  }
  Write-Host ""
}

# Test 3: Verify imported students
Write-Host "🔍 Test 3: Verify imported students..." -ForegroundColor Yellow

try {
  $students = Invoke-RestMethod -Uri "http://localhost:3000/api/students?limit=10" `
    -Method Get `
    -Headers @{ Authorization = "Bearer $token" }
  
  Write-Host "✅ Students List:" -ForegroundColor Green
  Write-Host "Total: $($students.meta.pagination.total)" -ForegroundColor Cyan
  $students.data | Select-Object student_code, user -First 5 | Format-Table
  Write-Host ""
} catch {
  Write-Host "❌ Verification Failed:" -ForegroundColor Red
  $_.Exception.Message
  Write-Host ""
}

Write-Host "✅ Excel Import Test Complete!" -ForegroundColor Green
