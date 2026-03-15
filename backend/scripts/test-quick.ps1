# ============================================================
# 🧪 Quick API Test - For Debugging
# ============================================================

$BaseUrl = "http://localhost:3000"

Write-Host "`n=== Quick API Test ===" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "`n1. Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BaseUrl/health"
    Write-Host "✅ Health: $($health.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Health check failed" -ForegroundColor Red
    exit 1
}

# Test 2: Majors API
Write-Host "`n2. Testing Majors API..." -ForegroundColor Yellow
try {
    $majors = Invoke-RestMethod -Uri "$BaseUrl/api/majors"
    Write-Host "✅ Majors: Found $($majors.data.Count) majors" -ForegroundColor Green
    if ($majors.data.Count -gt 0) {
        Write-Host "   First major: $($majors.data[0].major_name)" -ForegroundColor Gray
        Write-Host "   Code: $($majors.data[0].code)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Majors API failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}

# Test 3: Register & Create Student
Write-Host "`n3. Testing Authentication & Student Creation..." -ForegroundColor Yellow

$timestamp = Get-Date -Format "yyyyMMddHHmmss"

# Register admin
try {
    $adminBody = @{
        email = "quicktest_$timestamp@ntt.edu.vn"
        password = "Test123456"
        full_name = "Quick Test Admin"
        role = "admin"
    } | ConvertTo-Json

    $adminResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/register" `
        -Method Post `
        -ContentType "application/json" `
        -Body $adminBody

    $token = $adminResponse.data.token
    Write-Host "✅ Admin registered: $($adminResponse.data.user.email)" -ForegroundColor Green
} catch {
    Write-Host "❌ Admin registration failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    exit 1
}

# Create student
Write-Host "`n4. Testing Student Creation..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
    }

    $studentBody = @{
        email = "quickstudent_$timestamp@ntt.edu.vn"
        password = "Test123456"
        full_name = "Quick Test Student"
        student_code = "QTS$timestamp"
        major_id = 1
        phone = "0912345678"
        gender = "male"
        enrollment_year = 2024
        gpa = 3.5
    } | ConvertTo-Json

    Write-Host "Request body:" -ForegroundColor Gray
    Write-Host $studentBody -ForegroundColor Gray

    $studentResponse = Invoke-RestMethod -Uri "$BaseUrl/api/students" `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $studentBody

    Write-Host "✅ Student created: $($studentResponse.data.student_code)" -ForegroundColor Green
    Write-Host "   Name: $($studentResponse.data.user.full_name)" -ForegroundColor Gray
    Write-Host "   GPA: $($studentResponse.data.gpa)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Student creation failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        try {
            $errorDetails = $_.ErrorDetails.Message | ConvertFrom-Json
            Write-Host "   Error code: $($errorDetails.error.code)" -ForegroundColor Red
            Write-Host "   Message: $($errorDetails.error.message)" -ForegroundColor Red
            
            if ($errorDetails.error.details) {
                Write-Host "   Validation errors:" -ForegroundColor Red
                $errorDetails.error.details | ForEach-Object {
                    Write-Host "     - Field: $($_.param), Message: $($_.msg)" -ForegroundColor Red
                }
            }
        } catch {
            Write-Host "   Raw: $($_.ErrorDetails.Message)" -ForegroundColor Red
        }
    }
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
