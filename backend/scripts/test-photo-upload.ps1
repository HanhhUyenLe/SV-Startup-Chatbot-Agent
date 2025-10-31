# Test Student Photo Upload
# Tests POST /api/students/:id/photo endpoint

$baseUrl = "http://localhost:3000/api"
$ErrorActionPreference = "Continue"

Write-Host "`n=== Student Photo Upload Test ===`n" -ForegroundColor Cyan

# Step 1: Admin login
Write-Host "📝 Step 1: Admin login..." -ForegroundColor Yellow
$loginBody = @{
    email = "testadmin@ntt.edu.vn"
    password = "Admin@12345"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST `
        -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.data.token
    Write-Host "✅ Logged in`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Get first student ID
Write-Host "📝 Step 2: Get first student..." -ForegroundColor Yellow
try {
    $studentsResponse = Invoke-RestMethod -Uri "$baseUrl/students?limit=1" -Method GET `
        -Headers @{ Authorization = "Bearer $token" }
    $studentId = $studentsResponse.data[0].id
    $studentCode = $studentsResponse.data[0].student_code
    Write-Host "✅ Student ID: $studentId (Code: $studentCode)`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get students: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Create a test image (simple 100x100 red square)
Write-Host "📝 Step 3: Create test image..." -ForegroundColor Yellow
$testImagePath = "test-photo.png"

# Create a minimal valid PNG (1x1 red pixel)
$pngBytes = @(
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,  # PNG signature
    0x00, 0x00, 0x00, 0x0D,                          # IHDR length
    0x49, 0x48, 0x44, 0x52,                          # IHDR
    0x00, 0x00, 0x00, 0x64,                          # Width: 100
    0x00, 0x00, 0x00, 0x64,                          # Height: 100
    0x08, 0x02, 0x00, 0x00, 0x00,                    # Bit depth, color, compression, filter, interlace
    0xFF, 0x80, 0x02, 0x03,                          # CRC
    0x00, 0x00, 0x00, 0x0C,                          # IDAT length
    0x49, 0x44, 0x41, 0x54,                          # IDAT
    0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00, 0x00,  # Compressed data (red pixel)
    0x03, 0x01, 0x01, 0x00,
    0xE2, 0x21, 0xBC, 0x33,                          # CRC
    0x00, 0x00, 0x00, 0x00,                          # IEND length
    0x49, 0x45, 0x4E, 0x44,                          # IEND
    0xAE, 0x42, 0x60, 0x82                           # CRC
)
[System.IO.File]::WriteAllBytes($testImagePath, $pngBytes)

$fileSize = (Get-Item $testImagePath).Length
Write-Host "✅ Test image created: $fileSize bytes`n" -ForegroundColor Green

# Step 4: Upload photo
Write-Host "📝 Test 1: Upload student photo..." -ForegroundColor Yellow
try {
    # PowerShell multipart form-data upload
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    
    $fileBytes = [System.IO.File]::ReadAllBytes($testImagePath)
    $fileContent = [System.Text.Encoding]::GetEncoding('iso-8859-1').GetString($fileBytes)
    
    $bodyLines = @(
        "--$boundary",
        "Content-Disposition: form-data; name=`"photo`"; filename=`"test-photo.jpg`"",
        "Content-Type: image/jpeg$LF",
        $fileContent,
        "--$boundary--$LF"
    ) -join $LF
    
    $uploadResponse = Invoke-RestMethod -Uri "$baseUrl/students/$studentId/photo" `
        -Method POST `
        -Headers @{ 
            Authorization = "Bearer $token"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        } `
        -Body $bodyLines
    
    Write-Host "✅ Photo uploaded successfully!" -ForegroundColor Green
    Write-Host "   Photo URL: $($uploadResponse.data.photo_url)" -ForegroundColor Gray
    Write-Host "   Student: $($uploadResponse.data.student_code)`n" -ForegroundColor Gray
    
    # Check if file exists
    $photoPath = Join-Path (Get-Location) $uploadResponse.data.photo_url.TrimStart('/')
    if (Test-Path $photoPath) {
        $uploadedSize = (Get-Item $photoPath).Length
        Write-Host "   ✅ File exists: $uploadedSize bytes (resized from $fileSize bytes)" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  File not found at: $photoPath" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Photo upload failed: $_" -ForegroundColor Red
    Write-Host "   Error details: $($_.Exception.Message)" -ForegroundColor Gray
}

# Step 5: Test invalid file (no photo field)
Write-Host "`n📝 Test 2: Upload without photo field..." -ForegroundColor Yellow
try {
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    
    $bodyLines = "--$boundary--$LF"
    
    $errorResponse = Invoke-RestMethod -Uri "$baseUrl/students/$studentId/photo" `
        -Method POST `
        -Headers @{ 
            Authorization = "Bearer $token"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        } `
        -Body $bodyLines
    
    Write-Host "❌ Should have failed but succeeded!" -ForegroundColor Red
} catch {
    $errorBody = $_.ErrorDetails.Message | ConvertFrom-Json
    if ($errorBody.error.code -eq "NO_FILE") {
        Write-Host "✅ Correctly rejected: $($errorBody.error.message)`n" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Unexpected error: $($errorBody.error.message)`n" -ForegroundColor Yellow
    }
}

# Step 6: Test non-existent student
Write-Host "📝 Test 3: Upload to non-existent student..." -ForegroundColor Yellow
try {
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    
    $fileBytes = [System.IO.File]::ReadAllBytes($testImagePath)
    $fileContent = [System.Text.Encoding]::GetEncoding('iso-8859-1').GetString($fileBytes)
    
    $bodyLines = @(
        "--$boundary",
        "Content-Disposition: form-data; name=`"photo`"; filename=`"test-photo.jpg`"",
        "Content-Type: image/jpeg$LF",
        $fileContent,
        "--$boundary--$LF"
    ) -join $LF
    
    $errorResponse = Invoke-RestMethod -Uri "$baseUrl/students/99999/photo" `
        -Method POST `
        -Headers @{ 
            Authorization = "Bearer $token"
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        } `
        -Body $bodyLines
    
    Write-Host "❌ Should have failed but succeeded!" -ForegroundColor Red
} catch {
    $errorBody = $_.ErrorDetails.Message | ConvertFrom-Json
    if ($errorBody.error.code -eq "STUDENT_NOT_FOUND") {
        Write-Host "✅ Correctly rejected: $($errorBody.error.message)`n" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Unexpected error: $($errorBody.error.message)`n" -ForegroundColor Yellow
    }
}

# Step 7: Verify student photo_url in database
Write-Host "📝 Test 4: Verify photo_url in database..." -ForegroundColor Yellow
try {
    $studentResponse = Invoke-RestMethod -Uri "$baseUrl/students/$studentId" -Method GET `
        -Headers @{ Authorization = "Bearer $token" }
    
    if ($studentResponse.data.photo_url) {
        Write-Host "✅ Photo URL saved in database: $($studentResponse.data.photo_url)`n" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Photo URL not saved in database`n" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed to verify: $_`n" -ForegroundColor Red
}

# Cleanup
Write-Host "📝 Cleanup: Remove test image..." -ForegroundColor Yellow
Remove-Item $testImagePath -ErrorAction SilentlyContinue
Write-Host "✅ Test image removed`n" -ForegroundColor Green

Write-Host "🎉 Photo Upload Test Complete!`n" -ForegroundColor Cyan
Write-Host "➡️  Check uploaded photos in: uploads/students/" -ForegroundColor Gray
