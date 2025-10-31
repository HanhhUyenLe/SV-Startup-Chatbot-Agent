# Test Student Photo Upload
# Uses PowerShell 7+ Form parameter for proper multipart/form-data

$baseUrl = "http://localhost:3000/api"

Write-Host "`n=== Student Photo Upload Test ===`n" -ForegroundColor Cyan

# Step 1: Login
Write-Host "📝 Step 1: Admin login..." -ForegroundColor Yellow
$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST `
    -Body (@{ email = "testadmin@ntt.edu.vn"; password = "Admin@12345" } | ConvertTo-Json) `
    -ContentType "application/json"
$token = $loginResponse.data.token
Write-Host "✅ Logged in`n" -ForegroundColor Green

# Step 2: Get student
Write-Host "📝 Step 2: Get first student..." -ForegroundColor Yellow
$studentsResponse = Invoke-RestMethod -Uri "$baseUrl/students?limit=1" -Method GET `
    -Headers @{ Authorization = "Bearer $token" }
$studentId = $studentsResponse.data[0].id
$studentCode = $studentsResponse.data[0].student_code
Write-Host "✅ Student ID: $studentId (Code: $studentCode)`n" -ForegroundColor Green

# Step 3: Create test PNG
Write-Host "📝 Step 3: Create test PNG image..." -ForegroundColor Yellow
$testImagePath = Join-Path (Get-Location) "test-photo.png"

# Valid PNG: 1x1 pixel
$pngData = [byte[]]@(
    137, 80, 78, 71, 13, 10, 26, 10,  
    0, 0, 0, 13, 73, 72, 68, 82,      
    0, 0, 0, 1, 0, 0, 0, 1,           
    8, 6, 0, 0, 0, 31, 21, 196, 137,  
    0, 0, 0, 10, 73, 68, 65, 84,      
    8, 153, 99, 0, 1, 0, 0, 5, 0, 1,  
    13, 10, 43, 182,                   
    0, 0, 0, 0, 73, 69, 78, 68,       
    174, 66, 96, 130                   
)

[System.IO.File]::WriteAllBytes($testImagePath, $pngData)
$fileSize = (Get-Item $testImagePath).Length
Write-Host "✅ Test image created: $fileSize bytes`n" -ForegroundColor Green

# Step 4: Upload photo using PowerShell 7 -Form parameter
Write-Host "📝 Test 1: Upload student photo..." -ForegroundColor Yellow
try {
    $uploadResponse = Invoke-RestMethod -Uri "$baseUrl/students/$studentId/photo" -Method POST `
        -Headers @{ Authorization = "Bearer $token" } `
        -Form @{ photo = Get-Item -Path $testImagePath }
    
    Write-Host "✅ Photo uploaded successfully!" -ForegroundColor Green
    Write-Host "   Photo URL: $($uploadResponse.data.photo_url)" -ForegroundColor Gray
    Write-Host "   Message: $($uploadResponse.message)`n" -ForegroundColor Gray
    
    # Check uploaded file
    $uploadedFile = "uploads/students/" + ($uploadResponse.data.photo_url -split '/' | Select-Object -Last 1)
    if (Test-Path $uploadedFile) {
        $uploadedSize = (Get-Item $uploadedFile).Length
        Write-Host "   ✅ File saved: $uploadedSize bytes (resized 400x400, quality 85%)" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Upload failed!" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        $error = ($_.ErrorDetails.Message | ConvertFrom-Json).error
        Write-Host "   Error: $($error.code) - $($error.message)" -ForegroundColor Gray
    } else {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
}

# Step 5: Verify database
Write-Host "`n📝 Test 2: Verify photo URL in database..." -ForegroundColor Yellow
try {
    $studentResponse = Invoke-RestMethod -Uri "$baseUrl/students/$studentId" -Method GET `
        -Headers @{ Authorization = "Bearer $token" }
    
    if ($studentResponse.data.photo_url) {
        Write-Host "✅ Photo URL saved: $($studentResponse.data.photo_url)`n" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Photo URL not saved`n" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed to verify`n" -ForegroundColor Red
}

# Step 6: Upload again (test replace old photo)
Write-Host "📝 Test 3: Upload again (replace old photo)..." -ForegroundColor Yellow
try {
    $oldPhotoUrl = $studentResponse.data.photo_url
    
    $uploadResponse2 = Invoke-RestMethod -Uri "$baseUrl/students/$studentId/photo" -Method POST `
        -Headers @{ Authorization = "Bearer $token" } `
        -Form @{ photo = Get-Item -Path $testImagePath }
    
    $newPhotoUrl = $uploadResponse2.data.photo_url
    
    if ($newPhotoUrl -ne $oldPhotoUrl) {
        Write-Host "✅ Old photo replaced with new one" -ForegroundColor Green
        Write-Host "   Old: $oldPhotoUrl" -ForegroundColor Gray
        Write-Host "   New: $newPhotoUrl`n" -ForegroundColor Gray
        
        # Check old file deleted
        $oldFile = "uploads/students/" + ($oldPhotoUrl -split '/' | Select-Object -Last 1)
        if (-not (Test-Path $oldFile)) {
            Write-Host "   ✅ Old photo file deleted" -ForegroundColor Green
        } else {
            Write-Host "   ⚠️  Old photo file still exists" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "❌ Re-upload failed`n" -ForegroundColor Red
}

# Step 7: Test errors
Write-Host "`n📝 Test 4: Upload to non-existent student..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "$baseUrl/students/99999/photo" -Method POST `
        -Headers @{ Authorization = "Bearer $token" } `
        -Form @{ photo = Get-Item -Path $testImagePath }
    Write-Host "❌ Should have failed!`n" -ForegroundColor Red
} catch {
    $error = ($_.ErrorDetails.Message | ConvertFrom-Json).error
    if ($error.code -eq "STUDENT_NOT_FOUND") {
        Write-Host "✅ Correctly rejected: $($error.message)`n" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Unexpected error: $($error.message)`n" -ForegroundColor Yellow
    }
}

# Cleanup
Write-Host "📝 Cleanup..." -ForegroundColor Yellow
Remove-Item $testImagePath -ErrorAction SilentlyContinue
Write-Host "✅ Test image removed`n" -ForegroundColor Green

Write-Host "🎉 Photo Upload Test Complete!`n" -ForegroundColor Cyan
Write-Host "➡️  Check uploaded photos in: uploads/students/`n" -ForegroundColor Gray
