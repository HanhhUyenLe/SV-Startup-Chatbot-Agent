# Quick Upload Test
$BaseUrl = "http://localhost:3000"

Write-Host "=== Testing Upload System ===" -ForegroundColor Cyan

# 1. Health Check
Write-Host "`n1. Health Check" -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BaseUrl/health"
    Write-Host "✅ Server is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Server not running" -ForegroundColor Red
    exit 1
}

# 2. Create test files
Write-Host "`n2. Creating test files" -ForegroundColor Yellow

# Create a simple test image (1x1 PNG)
$imageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
$imageBytes = [Convert]::FromBase64String($imageBase64)
$testImagePath = Join-Path $PSScriptRoot "test-image.png"
[System.IO.File]::WriteAllBytes($testImagePath, $imageBytes)

# Create test document
$testDocPath = Join-Path $PSScriptRoot "test-doc.txt"
"Test document content - Created at $(Get-Date)" | Out-File -FilePath $testDocPath -Encoding UTF8

Write-Host "✅ Created: $testImagePath, $testDocPath" -ForegroundColor Green

# 3. Register and Login
Write-Host "`n3. Getting admin token" -ForegroundColor Yellow

$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$adminEmail = "admin_upload_$timestamp@ntt.edu.vn"

try {
    # Register
    $regBody = @{
        email = $adminEmail
        password = "Admin123!@#"
        full_name = "Upload Test Admin"
        role = "admin"
    } | ConvertTo-Json

    $regResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/register" `
        -Method Post `
        -ContentType "application/json" `
        -Body $regBody

    $token = $regResponse.data.token
    Write-Host "✅ Admin registered and token received" -ForegroundColor Green

    $headers = @{
        "Authorization" = "Bearer $token"
    }

    # Create a student for testing
    $studentBody = @{
        email = "student_upload_$timestamp@ntt.edu.vn"
        password = "Student123"
        full_name = "Upload Test Student"
        student_code = "UPLOAD$timestamp"
        enrollment_year = 2024
    } | ConvertTo-Json

    $studentResponse = Invoke-RestMethod -Uri "$BaseUrl/api/students" `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $studentBody

    $studentId = $studentResponse.data.id
    Write-Host "✅ Test student created (ID: $studentId)" -ForegroundColor Green

} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 4. Test Student Photo Upload
Write-Host "`n4. Testing Student Photo Upload" -ForegroundColor Yellow

try {
    # PowerShell multipart form data
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"

    # Read image file
    $imageContent = [System.IO.File]::ReadAllBytes($testImagePath)
    
    # Build multipart body
    $bodyLines = (
        "--$boundary",
            "Content-Disposition: form-data; name=`"student_photo`"; filename=`"test.png`"",
        "Content-Type: image/png$LF",
        [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($imageContent),
        "--$boundary--$LF"
    ) -join $LF

    $uploadResponse = Invoke-RestMethod -Uri "$BaseUrl/api/upload/student-photo/$studentId" `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        } `
        -Body $bodyLines

    Write-Host "✅ Student photo uploaded" -ForegroundColor Green
    Write-Host "   Photo URL: $($uploadResponse.data.photo_url)" -ForegroundColor Gray

} catch {
    Write-Host "❌ Student photo upload failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

# 5. Test Generic Image Upload
Write-Host "`n5. Testing Generic Image Upload" -ForegroundColor Yellow

try {
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    $imageContent = [System.IO.File]::ReadAllBytes($testImagePath)
    
    $bodyLines = (
        "--$boundary",
        "Content-Disposition: form-data; name=`"image`"; filename=`"generic.png`"",
        "Content-Type: image/png$LF",
        [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($imageContent),
        "--$boundary--$LF"
    ) -join $LF

    $uploadResponse = Invoke-RestMethod -Uri "$BaseUrl/api/upload/image" `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        } `
        -Body $bodyLines

    Write-Host "✅ Generic image uploaded" -ForegroundColor Green
    Write-Host "   Image URL: $($uploadResponse.data.url)" -ForegroundColor Gray

} catch {
    Write-Host "❌ Generic image upload failed: $($_.Exception.Message)" -ForegroundColor Red
}

# 6. Test Document Upload
Write-Host "`n6. Testing Document Upload" -ForegroundColor Yellow

try {
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    $docContent = [System.IO.File]::ReadAllBytes($testDocPath)
    
    $bodyLines = (
        "--$boundary",
        "Content-Disposition: form-data; name=`"document`"; filename=`"test.txt`"",
        "Content-Type: text/plain$LF",
        [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($docContent),
        "--$boundary--$LF"
    ) -join $LF

    $uploadResponse = Invoke-RestMethod -Uri "$BaseUrl/api/upload/document" `
        -Method Post `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        } `
        -Body $bodyLines

    Write-Host "✅ Document uploaded" -ForegroundColor Green
    Write-Host "   Document URL: $($uploadResponse.data.url)" -ForegroundColor Gray

} catch {
    Write-Host "❌ Document upload failed: $($_.Exception.Message)" -ForegroundColor Red
}

# 7. Cleanup
Write-Host "`n7. Cleanup" -ForegroundColor Yellow

try {
    # Delete student
    Invoke-RestMethod -Uri "$BaseUrl/api/students/$studentId" `
        -Method Delete `
        -Headers $headers
    Write-Host "✅ Test student deleted" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Cleanup warning: $($_.Exception.Message)" -ForegroundColor Yellow
}

# Delete test files
Remove-Item -Path $testImagePath -ErrorAction SilentlyContinue
Remove-Item -Path $testDocPath -ErrorAction SilentlyContinue
Write-Host "✅ Test files cleaned up" -ForegroundColor Green

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
