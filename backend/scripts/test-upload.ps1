# ============================================================
# NTT STUDENT SUPPORT PLATFORM - FILE UPLOAD API TEST SCRIPT
# ============================================================
# Kiểm tra tất cả endpoint upload (6 endpoints):
# - POST /api/upload/student-photo/:id
# - DELETE /api/upload/student-photo/:id
# - POST /api/upload/news-image/:id
# - DELETE /api/upload/news-image/:id
# - POST /api/upload/image
# - POST /api/upload/document
# ============================================================

$baseUrl = "http://localhost:3000/api"
$testResults = @()
$uploadDir = ".\uploads"

# Màu sắc cho output
function Write-Success { param($msg) Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "✗ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ $msg" -ForegroundColor Cyan }
function Write-Warning { param($msg) Write-Host "⚠ $msg" -ForegroundColor Yellow }

Write-Host "`n=== NTT UPLOAD API TEST SUITE ===" -ForegroundColor Magenta
Write-Host "Testing 6 upload endpoints`n" -ForegroundColor Magenta

# ============================================================
# 1. TẠO FILE TEST
# ============================================================

Write-Info "Creating test files..."

# Tạo test image (1x1 PNG)
$imageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
$imageBytes = [Convert]::FromBase64String($imageBase64)
$testImagePath = ".\test-image.png"
[System.IO.File]::WriteAllBytes($testImagePath, $imageBytes)

# Tạo test document
$testDocPath = ".\test-document.txt"
"This is a test document for upload testing. Created at $(Get-Date)" | Out-File -FilePath $testDocPath -Encoding UTF8

Write-Success "Test files created: $testImagePath, $testDocPath"

# ============================================================
# 2. LOGIN VÀ LẤY TOKEN
# ============================================================

Write-Info "`nAuthenticating as admin..."

$loginBody = @{
    email = "admin@ntt.edu.vn"
    password = "Admin@123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $adminToken = $loginResponse.data.token
    $headers = @{
        "Authorization" = "Bearer $adminToken"
    }
    Write-Success "Admin login successful"
    $testResults += [PSCustomObject]@{ Test = "Admin Login"; Status = "PASS" }
} catch {
    Write-Error "Login failed: $($_.Exception.Message)"
    $testResults += [PSCustomObject]@{ Test = "Admin Login"; Status = "FAIL" }
    exit
}

# ============================================================
# 3. TẠO TEST STUDENT
# ============================================================

Write-Info "`nCreating test student..."

$studentData = @{
    email = "upload.test@student.ntt.edu.vn"
    password = "Test@123"
    full_name = "Upload Test Student"
    student_code = "UPLOAD$(Get-Random -Minimum 10000 -Maximum 99999)"
    major_id = 1
    status = "active"
    enrollment_year = 2024
} | ConvertTo-Json

try {
    $studentResponse = Invoke-RestMethod -Uri "$baseUrl/students" -Method Post -Body $studentData -ContentType "application/json" -Headers $headers
    $studentId = $studentResponse.data.id
    Write-Success "Test student created: ID = $studentId"
    $testResults += [PSCustomObject]@{ Test = "Create Test Student"; Status = "PASS" }
} catch {
    Write-Error "Failed to create student: $($_.Exception.Message)"
    $testResults += [PSCustomObject]@{ Test = "Create Test Student"; Status = "FAIL" }
}

# ============================================================
# 4. TẠO TEST NEWS
# ============================================================

Write-Info "`nCreating test news..."

$newsData = @{
    title = "Upload Test News - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    content = "This is a test news article for upload testing."
    category = "announcement"
    status = "draft"
    author_id = 1
} | ConvertTo-Json

try {
    $newsResponse = Invoke-RestMethod -Uri "$baseUrl/news" -Method Post -Body $newsData -ContentType "application/json" -Headers $headers
    $newsId = $newsResponse.data.id
    Write-Success "Test news created: ID = $newsId"
    $testResults += [PSCustomObject]@{ Test = "Create Test News"; Status = "PASS" }
} catch {
    Write-Error "Failed to create news: $($_.Exception.Message)"
    $testResults += [PSCustomObject]@{ Test = "Create Test News"; Status = "FAIL" }
}

# ============================================================
# 5. TEST UPLOAD STUDENT PHOTO
# ============================================================

Write-Info "`n[TEST 1/6] POST /api/upload/student-photo/:id"

if ($studentId) {
    try {
        # Tạo multipart form data
        $boundary = [System.Guid]::NewGuid().ToString()
        $fileContent = [System.IO.File]::ReadAllBytes($testImagePath)
        
        $bodyLines = @(
            "--$boundary",
            "Content-Disposition: form-data; name=`"photo`"; filename=`"student-photo.png`"",
            "Content-Type: image/png",
            "",
            [System.Text.Encoding]::GetEncoding('ISO-8859-1').GetString($fileContent),
            "--$boundary--"
        )
        
        $body = $bodyLines -join "`r`n"
        
        $uploadHeaders = @{
            "Authorization" = "Bearer $adminToken"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        }
        
        $uploadResponse = Invoke-RestMethod -Uri "$baseUrl/upload/student-photo/$studentId" -Method Post -Body $body -Headers $uploadHeaders
        
        Write-Success "Student photo uploaded: $($uploadResponse.data.photo_url)"
        Write-Info "  File size: $($uploadResponse.data.size) bytes"
        $testResults += [PSCustomObject]@{ Test = "Upload Student Photo"; Status = "PASS" }
        
        # Lưu photo URL để xóa sau
        $studentPhotoUrl = $uploadResponse.data.photo_url
        
    } catch {
        Write-Error "Upload failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Warning "  Details: $($_.ErrorDetails.Message)"
        }
        $testResults += [PSCustomObject]@{ Test = "Upload Student Photo"; Status = "FAIL" }
    }
} else {
    Write-Warning "Skipping student photo upload (no student ID)"
    $testResults += [PSCustomObject]@{ Test = "Upload Student Photo"; Status = "SKIP" }
}

Start-Sleep -Milliseconds 500

# ============================================================
# 6. TEST UPLOAD NEWS IMAGE
# ============================================================

Write-Info "`n[TEST 2/6] POST /api/upload/news-image/:id"

if ($newsId) {
    try {
        $boundary = [System.Guid]::NewGuid().ToString()
        $fileContent = [System.IO.File]::ReadAllBytes($testImagePath)
        
        $bodyLines = @(
            "--$boundary",
            "Content-Disposition: form-data; name=`"image`"; filename=`"news-image.png`"",
            "Content-Type: image/png",
            "",
            [System.Text.Encoding]::GetEncoding('ISO-8859-1').GetString($fileContent),
            "--$boundary--"
        )
        
        $body = $bodyLines -join "`r`n"
        
        $uploadHeaders = @{
            "Authorization" = "Bearer $adminToken"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        }
        
        $uploadResponse = Invoke-RestMethod -Uri "$baseUrl/upload/news-image/$newsId" -Method Post -Body $body -Headers $uploadHeaders
        
        Write-Success "News image uploaded: $($uploadResponse.data.image_url)"
        Write-Info "  File size: $($uploadResponse.data.size) bytes"
        $testResults += [PSCustomObject]@{ Test = "Upload News Image"; Status = "PASS" }
        
        $newsImageUrl = $uploadResponse.data.image_url
        
    } catch {
        Write-Error "Upload failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Warning "  Details: $($_.ErrorDetails.Message)"
        }
        $testResults += [PSCustomObject]@{ Test = "Upload News Image"; Status = "FAIL" }
    }
} else {
    Write-Warning "Skipping news image upload (no news ID)"
    $testResults += [PSCustomObject]@{ Test = "Upload News Image"; Status = "SKIP" }
}

Start-Sleep -Milliseconds 500

# ============================================================
# 7. TEST UPLOAD GENERAL IMAGE
# ============================================================

Write-Info "`n[TEST 3/6] POST /api/upload/image"

try {
    $boundary = [System.Guid]::NewGuid().ToString()
    $fileContent = [System.IO.File]::ReadAllBytes($testImagePath)
    
    $bodyLines = @(
        "--$boundary",
        "Content-Disposition: form-data; name=`"image`"; filename=`"general-image.png`"",
        "Content-Type: image/png",
        "",
        [System.Text.Encoding]::GetEncoding('ISO-8859-1').GetString($fileContent),
        "--$boundary--"
    )
    
    $body = $bodyLines -join "`r`n"
    
    $uploadHeaders = @{
        "Authorization" = "Bearer $adminToken"
        "Content-Type" = "multipart/form-data; boundary=$boundary"
    }
    
    $uploadResponse = Invoke-RestMethod -Uri "$baseUrl/upload/image" -Method Post -Body $body -Headers $uploadHeaders
    
    Write-Success "General image uploaded: $($uploadResponse.data.url)"
    Write-Info "  File name: $($uploadResponse.data.filename)"
    Write-Info "  File size: $($uploadResponse.data.size) bytes"
    Write-Info "  MIME type: $($uploadResponse.data.mimetype)"
    $testResults += [PSCustomObject]@{ Test = "Upload General Image"; Status = "PASS" }
    
} catch {
    Write-Error "Upload failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        Write-Warning "  Details: $($_.ErrorDetails.Message)"
    }
    $testResults += [PSCustomObject]@{ Test = "Upload General Image"; Status = "FAIL" }
}

Start-Sleep -Milliseconds 500

# ============================================================
# 8. TEST UPLOAD DOCUMENT
# ============================================================

Write-Info "`n[TEST 4/6] POST /api/upload/document"

try {
    $boundary = [System.Guid]::NewGuid().ToString()
    $fileContent = [System.IO.File]::ReadAllBytes($testDocPath)
    
    $bodyLines = @(
        "--$boundary",
        "Content-Disposition: form-data; name=`"document`"; filename=`"test-document.txt`"",
        "Content-Type: text/plain",
        "",
        [System.Text.Encoding]::GetEncoding('ISO-8859-1').GetString($fileContent),
        "--$boundary--"
    )
    
    $body = $bodyLines -join "`r`n"
    
    $uploadHeaders = @{
        "Authorization" = "Bearer $adminToken"
        "Content-Type" = "multipart/form-data; boundary=$boundary"
    }
    
    $uploadResponse = Invoke-RestMethod -Uri "$baseUrl/upload/document" -Method Post -Body $body -Headers $uploadHeaders
    
    Write-Success "Document uploaded: $($uploadResponse.data.url)"
    Write-Info "  File name: $($uploadResponse.data.filename)"
    Write-Info "  File size: $($uploadResponse.data.size) bytes"
    $testResults += [PSCustomObject]@{ Test = "Upload Document"; Status = "PASS" }
    
} catch {
    Write-Error "Upload failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        Write-Warning "  Details: $($_.ErrorDetails.Message)"
    }
    $testResults += [PSCustomObject]@{ Test = "Upload Document"; Status = "FAIL" }
}

Start-Sleep -Milliseconds 500

# ============================================================
# 9. TEST DELETE STUDENT PHOTO
# ============================================================

Write-Info "`n[TEST 5/6] DELETE /api/upload/student-photo/:id"

if ($studentId) {
    try {
        $deleteResponse = Invoke-RestMethod -Uri "$baseUrl/upload/student-photo/$studentId" -Method Delete -Headers $headers
        
        Write-Success "Student photo deleted successfully"
        Write-Info "  Message: $($deleteResponse.message)"
        $testResults += [PSCustomObject]@{ Test = "Delete Student Photo"; Status = "PASS" }
        
    } catch {
        Write-Error "Delete failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Warning "  Details: $($_.ErrorDetails.Message)"
        }
        $testResults += [PSCustomObject]@{ Test = "Delete Student Photo"; Status = "FAIL" }
    }
} else {
    Write-Warning "Skipping student photo deletion (no student ID)"
    $testResults += [PSCustomObject]@{ Test = "Delete Student Photo"; Status = "SKIP" }
}

Start-Sleep -Milliseconds 500

# ============================================================
# 10. TEST DELETE NEWS IMAGE
# ============================================================

Write-Info "`n[TEST 6/6] DELETE /api/upload/news-image/:id"

if ($newsId) {
    try {
        $deleteResponse = Invoke-RestMethod -Uri "$baseUrl/upload/news-image/$newsId" -Method Delete -Headers $headers
        
        Write-Success "News image deleted successfully"
        Write-Info "  Message: $($deleteResponse.message)"
        $testResults += [PSCustomObject]@{ Test = "Delete News Image"; Status = "PASS" }
        
    } catch {
        Write-Error "Delete failed: $($_.Exception.Message)"
        if ($_.ErrorDetails.Message) {
            Write-Warning "  Details: $($_.ErrorDetails.Message)"
        }
        $testResults += [PSCustomObject]@{ Test = "Delete News Image"; Status = "FAIL" }
    }
} else {
    Write-Warning "Skipping news image deletion (no news ID)"
    $testResults += [PSCustomObject]@{ Test = "Delete News Image"; Status = "SKIP" }
}

# ============================================================
# 11. CLEANUP
# ============================================================

Write-Info "`n=== CLEANUP ==="

# Xóa test student
if ($studentId) {
    try {
        Invoke-RestMethod -Uri "$baseUrl/students/$studentId" -Method Delete -Headers $headers | Out-Null
        Write-Success "Test student deleted"
    } catch {
        Write-Warning "Failed to delete test student"
    }
}

# Xóa test news
if ($newsId) {
    try {
        Invoke-RestMethod -Uri "$baseUrl/news/$newsId" -Method Delete -Headers $headers | Out-Null
        Write-Success "Test news deleted"
    } catch {
        Write-Warning "Failed to delete test news"
    }
}

# Xóa test files
if (Test-Path $testImagePath) {
    Remove-Item $testImagePath -Force
    Write-Success "Test image file deleted"
}

if (Test-Path $testDocPath) {
    Remove-Item $testDocPath -Force
    Write-Success "Test document file deleted"
}

# ============================================================
# 12. KẾT QUẢ CUỐI CÙNG
# ============================================================

Write-Host "`n=== TEST RESULTS SUMMARY ===" -ForegroundColor Magenta

$passCount = ($testResults | Where-Object { $_.Status -eq "PASS" }).Count
$failCount = ($testResults | Where-Object { $_.Status -eq "FAIL" }).Count
$skipCount = ($testResults | Where-Object { $_.Status -eq "SKIP" }).Count
$totalCount = $testResults.Count

Write-Host "`nTotal Tests: $totalCount" -ForegroundColor White
Write-Host "Passed: $passCount" -ForegroundColor Green
Write-Host "Failed: $failCount" -ForegroundColor Red
Write-Host "Skipped: $skipCount" -ForegroundColor Yellow

Write-Host "`nDetailed Results:" -ForegroundColor Cyan
$testResults | Format-Table -AutoSize

# Kiểm tra upload directories
Write-Host "`n=== UPLOAD DIRECTORIES ===" -ForegroundColor Magenta

$uploadDirs = @(
    "uploads",
    "uploads\students",
    "uploads\news",
    "uploads\documents"
)

foreach ($dir in $uploadDirs) {
    if (Test-Path $dir) {
        $fileCount = (Get-ChildItem $dir -File -ErrorAction SilentlyContinue).Count
        Write-Success "$dir exists ($fileCount files)"
    } else {
        Write-Warning "$dir does not exist"
    }
}

if ($failCount -eq 0) {
    Write-Host "`n✓ ALL TESTS PASSED!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n✗ SOME TESTS FAILED" -ForegroundColor Red
    exit 1
}
