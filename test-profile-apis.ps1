# Test Profile Management APIs
# Test GET, PUT profile, PUT password, POST avatar

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  TASK 5: TESTING PROFILE APIs" -ForegroundColor Cyan  
Write-Host "========================================`n" -ForegroundColor Cyan

# Login to get token
Write-Host "[1/6] Logging in..." -ForegroundColor Yellow
$loginBody = @{email='student1@ntt.edu.vn';password='123456'} | ConvertTo-Json
try {
    $loginResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/auth/login' -Method POST -Body $loginBody -ContentType 'application/json'
    $loginJson = $loginResponse.Content | ConvertFrom-Json
    $token = $loginJson.data.token
    $studentId = $loginJson.data.user.student.id
    Write-Host "✅ Login successful! Student ID: $studentId`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $_" -ForegroundColor Red
    exit 1
}

$headers = @{Authorization="Bearer $token"}

# Test 1: GET Profile
Write-Host "[2/6] Testing GET /api/student/profile..." -ForegroundColor Yellow
try {
    $profileResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/profile' -Method GET -Headers $headers
    $profileJson = $profileResponse.Content | ConvertFrom-Json
    Write-Host "✅ GET Profile: SUCCESS" -ForegroundColor Green
    Write-Host "   - Student Code: $($profileJson.data.student_code)" -ForegroundColor Gray
    Write-Host "   - Full Name: $($profileJson.data.user.full_name)" -ForegroundColor Gray
    Write-Host "   - Email: $($profileJson.data.user.email)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ GET Profile failed: $_" -ForegroundColor Red
}

# Test 2: UPDATE Profile
Write-Host "[3/6] Testing PUT /api/student/profile..." -ForegroundColor Yellow
$updateBody = @{
    full_name = "Nguyễn Văn A (Updated)"
    phone = "0901234567"
    address = "123 Lê Lợi, Q1, TP.HCM"
    gender = "male"
    date_of_birth = "2000-01-15"
} | ConvertTo-Json

try {
    $updateResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/profile' -Method PUT -Headers $headers -Body $updateBody -ContentType 'application/json'
    $updateJson = $updateResponse.Content | ConvertFrom-Json
    Write-Host "✅ UPDATE Profile: SUCCESS" -ForegroundColor Green
    Write-Host "   - Phone: $($updateJson.data.phone)" -ForegroundColor Gray
    Write-Host "   - Address: $($updateJson.data.address)" -ForegroundColor Gray
    Write-Host "   - Gender: $($updateJson.data.gender)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ UPDATE Profile failed: $_" -ForegroundColor Red
}

# Test 3: Change Password
Write-Host "[4/6] Testing PUT /api/student/profile/password..." -ForegroundColor Yellow
$passwordBody = @{
    old_password = "123456"
    new_password = "newpass123"
} | ConvertTo-Json

try {
    $passwordResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/profile/password' -Method PUT -Headers $headers -Body $passwordBody -ContentType 'application/json'
    $passwordJson = $passwordResponse.Content | ConvertFrom-Json
    Write-Host "✅ CHANGE Password: SUCCESS" -ForegroundColor Green
    Write-Host "   - Message: $($passwordJson.message)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ CHANGE Password failed: $_" -ForegroundColor Red
}

# Test 4: Change password back
Write-Host "[5/6] Changing password back to original..." -ForegroundColor Yellow
$passwordBackBody = @{
    old_password = "newpass123"
    new_password = "123456"
} | ConvertTo-Json

try {
    $passwordBackResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/profile/password' -Method PUT -Headers $headers -Body $passwordBackBody -ContentType 'application/json'
    Write-Host "✅ Password restored" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Password restore failed: $_" -ForegroundColor Red
}

# Test 5: Upload Avatar (skip if no test image)
Write-Host "[6/6] Testing POST /api/student/profile/avatar..." -ForegroundColor Yellow
Write-Host "⚠️  Avatar upload test skipped (requires test image file)" -ForegroundColor Yellow
Write-Host "   To test manually: Use Postman with multipart/form-data" -ForegroundColor Gray
Write-Host "   Field name: 'avatar', File type: jpg/png, Max size: 2MB" -ForegroundColor Gray
Write-Host ""

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  ✅ PROFILE TESTS COMPLETE!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan
