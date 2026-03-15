# Test Import - Valid Data
$baseUrl = "http://localhost:3000/api"
$excelFile = "E:\DATT\chatbot_ui\backend\sample-students-valid.xlsx"

Write-Host "=== Excel Import - Valid Data Test ===" -ForegroundColor Cyan
Write-Host ""

# Login
$loginData = @{
  email = "test.admin@ntt.edu.vn"
  password = "Test@123"
} | ConvertTo-Json

$loginResp = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post `
  -ContentType "application/json" -Body $loginData
$token = $loginResp.data.token
Write-Host "✅ Logged in" -ForegroundColor Green

# Create valid Excel file
Write-Host "📝 Creating valid Excel file..." -ForegroundColor Yellow
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$workbook = $excel.Workbooks.Add()
$worksheet = $workbook.Worksheets.Item(1)

# Headers
$headers = @("student_code", "full_name", "email", "enrollment_year", "phone", "date_of_birth", "gender")
for ($i = 0; $i -lt $headers.Length; $i++) {
  $worksheet.Cells.Item(1, $i + 1) = $headers[$i]
  $worksheet.Cells.Item(1, $i + 1).Font.Bold = $true
}

# Valid data (no major_code, proper phone)
$students = @(
  @("2148102001", "Nguyen Van Valid1", "valid1@ntt.edu.vn", "2021", "0901234567", "2003-01-15", "male"),
  @("2148102002", "Tran Thi Valid2", "valid2@ntt.edu.vn", "2021", "0902345678", "2003-02-20", "female"),
  @("2148102003", "Le Van Valid3", "valid3@ntt.edu.vn", "2022", "0903456789", "2004-03-25", "male")
)

for ($row = 0; $row -lt $students.Length; $row++) {
  for ($col = 0; $col -lt $students[$row].Length; $col++) {
    $worksheet.Cells.Item($row + 2, $col + 1) = $students[$row][$col]
  }
}

$worksheet.Columns.AutoFit() | Out-Null
$workbook.SaveAs($excelFile)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null

Write-Host "✅ Excel created: $excelFile" -ForegroundColor Green
Write-Host ""

# Validate
Write-Host "📝 Step 1: Validate..." -ForegroundColor Yellow
$form = @{
  file = Get-Item $excelFile
  mode = "validate"
}

$valResp = Invoke-RestMethod -Uri "$baseUrl/students/import" `
  -Method Post -Headers @{ Authorization = "Bearer $token" } -Form $form

Write-Host "  Total: $($valResp.data.total), Valid: $($valResp.data.valid), Errors: $($valResp.data.errors)" -ForegroundColor Cyan

if ($valResp.data.errors -gt 0) {
  Write-Host "❌ Validation errors found!" -ForegroundColor Red
  $valResp.data.errorReport.details | Format-Table -AutoSize
  exit 1
}

Write-Host "✅ All data valid!" -ForegroundColor Green
Write-Host ""

# Import
Write-Host "📝 Step 2: Import..." -ForegroundColor Yellow
$form = @{
  file = Get-Item $excelFile
  mode = "import"
}

$impResp = Invoke-RestMethod -Uri "$baseUrl/students/import" `
  -Method Post -Headers @{ Authorization = "Bearer $token" } -Form $form

Write-Host "✅ Import Result:" -ForegroundColor Green
Write-Host "  Total: $($impResp.data.total)" -ForegroundColor Cyan
Write-Host "  Imported: $($impResp.data.imported)" -ForegroundColor Cyan
Write-Host "  Skipped: $($impResp.data.skipped)" -ForegroundColor Cyan
Write-Host "  Duration: $($impResp.data.duration_ms)ms" -ForegroundColor Cyan
Write-Host ""

# Verify
Write-Host "📝 Step 3: Verify..." -ForegroundColor Yellow
$students = Invoke-RestMethod -Uri "$baseUrl/students?limit=20" `
  -Headers @{ Authorization = "Bearer $token" }

$imported = $students.data | Where-Object { $_.student_code -like "2148102*" }
Write-Host "✅ Found $($imported.Count) imported students:" -ForegroundColor Green
$imported | Select-Object student_code, @{Name='name';Expression={$_.user.full_name}}, @{Name='email';Expression={$_.user.email}} | Format-Table -AutoSize

Write-Host ""
Write-Host "🎉 IMPORT SUCCESS!" -ForegroundColor Green
