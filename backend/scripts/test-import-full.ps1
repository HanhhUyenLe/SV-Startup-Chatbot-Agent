# Excel Import - Full Test
# Phase 2 - Day 1

$baseUrl = "http://localhost:3000/api"
$excelFile = "E:\DATT\chatbot_ui\backend\sample-students.xlsx"

Write-Host "=== Excel Import - Full Test ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Login as admin
Write-Host "📝 Step 1: Admin login..." -ForegroundColor Yellow
$loginData = @{
  email = "test.admin@ntt.edu.vn"
  password = "Test@123"
} | ConvertTo-Json

$loginResp = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post `
  -ContentType "application/json" -Body $loginData
$token = $loginResp.data.token
Write-Host "✅ Token ready" -ForegroundColor Green
Write-Host ""

# Step 2: Create sample Excel file
Write-Host "📝 Step 2: Create sample Excel file..." -ForegroundColor Yellow

# Check if Excel COM is available
try {
  $excel = New-Object -ComObject Excel.Application
  $excel.Visible = $false
  $workbook = $excel.Workbooks.Add()
  $worksheet = $workbook.Worksheets.Item(1)
  
  # Headers
  $headers = @("student_code", "full_name", "email", "major_code", "enrollment_year", "phone", "date_of_birth", "gender")
  for ($i = 0; $i -lt $headers.Length; $i++) {
    $worksheet.Cells.Item(1, $i + 1) = $headers[$i]
  }
  
  # Sample data (3 students)
  $students = @(
    @("2148101901", "Nguyen Van A", "a.nguyen.test@ntt.edu.vn", "CNTT", "2021", "0901234567", "2003-01-15", "male"),
    @("2148101902", "Tran Thi B", "b.tran.test@ntt.edu.vn", "CNTT", "2021", "0901234568", "2003-02-20", "female"),
    @("2148101903", "Le Van C", "c.le.test@ntt.edu.vn", "CNTT", "2021", "0901234569", "2003-03-15", "male")
  )
  
  for ($row = 0; $row -lt $students.Length; $row++) {
    for ($col = 0; $col -lt $students[$row].Length; $col++) {
      $worksheet.Cells.Item($row + 2, $col + 1) = $students[$row][$col]
    }
  }
  
  # Save file
  $worksheet.Cells.Item(1, 1).EntireRow.Font.Bold = $true
  $worksheet.Columns.AutoFit() | Out-Null
  $workbook.SaveAs($excelFile)
  $excel.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
  
  Write-Host "✅ Excel file created: $excelFile" -ForegroundColor Green
  Write-Host ""
} catch {
  Write-Host "❌ Failed to create Excel file: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "ℹ️ Please create Excel file manually with 3 students" -ForegroundColor Yellow
  exit 1
}

# Step 3: Test Validate Mode
Write-Host "📝 Step 3: Validate Excel data..." -ForegroundColor Yellow
try {
  $form = @{
    file = Get-Item $excelFile
    mode = "validate"
  }
  
  $response = Invoke-RestMethod -Uri "$baseUrl/students/import" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $token" } `
    -Form $form `
    -ContentType "multipart/form-data"
  
  Write-Host "✅ Validation Result:" -ForegroundColor Green
  Write-Host "  Total: $($response.data.total)" -ForegroundColor Cyan
  Write-Host "  Valid: $($response.data.valid)" -ForegroundColor Cyan
  Write-Host "  Errors: $($response.data.errors)" -ForegroundColor Cyan
  Write-Host "  Duration: $($response.data.duration_ms)ms" -ForegroundColor Cyan
  Write-Host ""
} catch {
  Write-Host "❌ Validation failed: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) {
    $error = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "Error: $($error.error.message)" -ForegroundColor Red
  }
  Write-Host ""
}

# Step 4: Import Students
Write-Host "📝 Step 4: Import students..." -ForegroundColor Yellow
try {
  $form = @{
    file = Get-Item $excelFile
    mode = "import"
  }
  
  $response = Invoke-RestMethod -Uri "$baseUrl/students/import" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $token" } `
    -Form $form `
    -ContentType "multipart/form-data"
  
  Write-Host "✅ Import Success!" -ForegroundColor Green
  Write-Host "  Total: $($response.data.total)" -ForegroundColor Cyan
  Write-Host "  Imported: $($response.data.imported)" -ForegroundColor Cyan
  Write-Host "  Skipped: $($response.data.skipped)" -ForegroundColor Cyan
  Write-Host "  Duration: $($response.data.duration_ms)ms" -ForegroundColor Cyan
  Write-Host ""
} catch {
  Write-Host "❌ Import failed: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) {
    $error = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "Error: $($error.error.message)" -ForegroundColor Red
  }
  Write-Host ""
}

# Step 5: Verify imported students
Write-Host "📝 Step 5: Verify imported students..." -ForegroundColor Yellow
try {
  $response = Invoke-RestMethod -Uri "$baseUrl/students?limit=10" `
    -Headers @{ Authorization = "Bearer $token" }
  
  Write-Host "✅ Found $($response.meta.pagination.total) students total" -ForegroundColor Green
  Write-Host ""
  Write-Host "Recently imported:" -ForegroundColor Cyan
  $response.data | Where-Object { $_.student_code -like "2148101*" } | Format-Table student_code, user -AutoSize
} catch {
  Write-Host "❌ Verification failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ Excel Import Test Complete!" -ForegroundColor Green
