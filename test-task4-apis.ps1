# Test Task 4 APIs
# Test all 4 new student APIs

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  TASK 4: TESTING STUDENT APIs" -ForegroundColor Cyan  
Write-Host "========================================`n" -ForegroundColor Cyan

# Step 1: Login
Write-Host "[1/5] Logging in..." -ForegroundColor Yellow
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

# Step 2: Test Schedule API
Write-Host "[2/5] Testing GET /api/student/schedule..." -ForegroundColor Yellow
try {
    $scheduleResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/schedule' -Method GET -Headers $headers
    $scheduleJson = $scheduleResponse.Content | ConvertFrom-Json
    Write-Host "✅ Schedule API: SUCCESS" -ForegroundColor Green
    Write-Host "   - Total courses: $($scheduleJson.data.total_courses)" -ForegroundColor Gray
    Write-Host "   - Total credits: $($scheduleJson.data.total_credits)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Schedule API failed: $_" -ForegroundColor Red
}

# Step 3: Test Attendance Stats API
Write-Host "[3/5] Testing GET /api/student/attendance/stats..." -ForegroundColor Yellow
try {
    $attendanceResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/attendance/stats' -Method GET -Headers $headers
    $attendanceJson = $attendanceResponse.Content | ConvertFrom-Json
    Write-Host "✅ Attendance Stats API: SUCCESS" -ForegroundColor Green
    Write-Host "   - Total records: $($attendanceJson.data.total)" -ForegroundColor Gray
    Write-Host "   - Attendance rate: $($attendanceJson.data.attendance_rate)%" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Attendance Stats API failed: $_" -ForegroundColor Red
}

# Step 4: Test Academic Stats API
Write-Host "[4/5] Testing GET /api/student/academic/stats..." -ForegroundColor Yellow
try {
    $academicResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/academic/stats' -Method GET -Headers $headers
    $academicJson = $academicResponse.Content | ConvertFrom-Json
    Write-Host "✅ Academic Stats API: SUCCESS" -ForegroundColor Green
    Write-Host "   - GPA: $($academicJson.data.gpa)" -ForegroundColor Gray
    Write-Host "   - Completed credits: $($academicJson.data.completed_credits)" -ForegroundColor Gray
    Write-Host "   - Academic standing: $($academicJson.data.academic_standing)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Academic Stats API failed: $_" -ForegroundColor Red
}

# Step 5: Test Tuition API
Write-Host "[5/5] Testing GET /api/student/tuition..." -ForegroundColor Yellow
try {
    $tuitionResponse = Invoke-WebRequest -Uri 'http://localhost:3000/api/student/tuition' -Method GET -Headers $headers
    $tuitionJson = $tuitionResponse.Content | ConvertFrom-Json
    Write-Host "✅ Tuition API: SUCCESS" -ForegroundColor Green
    Write-Host "   - Total tuition records: $($tuitionJson.data.total_records)" -ForegroundColor Gray
    Write-Host "   - Balance: $($tuitionJson.data.balance) VND" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Tuition API failed: $_" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  ✅ ALL TESTS COMPLETE!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan
