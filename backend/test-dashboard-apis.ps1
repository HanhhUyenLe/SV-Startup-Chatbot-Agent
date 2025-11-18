# Quick Test for Student Home Dashboard APIs
# Make sure backend is running first!

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Student Home Dashboard API Quick Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "[1/6] Testing Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get
    Write-Host "✅ Health Check PASSED" -ForegroundColor Green
    Write-Host ($response | ConvertTo-Json) -ForegroundColor White
} catch {
    Write-Host "❌ Health Check FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Test 2: Login
Write-Host "[2/6] Testing Login (student1)..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "student1@ntt.edu.vn"  # Changed from username to email
        password = "password123"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $loginResponse.data.token
    Write-Host "✅ Login PASSED" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0, 50))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Login FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Prepare headers
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Test 3: Today's Schedule
Write-Host "[3/6] Testing Today's Schedule..." -ForegroundColor Yellow
try {
    $schedule = Invoke-RestMethod -Uri "http://localhost:3000/api/student-home/schedule/today" `
        -Method Get `
        -Headers $headers
    
    Write-Host "✅ Today's Schedule PASSED" -ForegroundColor Green
    Write-Host "Day: $($schedule.data.day_of_week)" -ForegroundColor White
    Write-Host "Total Classes: $($schedule.data.total_classes)" -ForegroundColor White
    Write-Host "Message: $($schedule.message)" -ForegroundColor White
} catch {
    Write-Host "❌ Today's Schedule FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Test 4: Attendance Stats
Write-Host "[4/6] Testing Attendance Stats..." -ForegroundColor Yellow
try {
    $attendance = Invoke-RestMethod -Uri "http://localhost:3000/api/student-home/attendance/stats" `
        -Method Get `
        -Headers $headers
    
    Write-Host "✅ Attendance Stats PASSED" -ForegroundColor Green
    Write-Host "Semester: $($attendance.data.current_semester.semester)/$($attendance.data.current_semester.year)" -ForegroundColor White
    Write-Host "Attendance Rate: $($attendance.data.current_semester.attendance_rate)%" -ForegroundColor White
    Write-Host "Status: $($attendance.data.current_semester.status)" -ForegroundColor White
    Write-Host "Message: $($attendance.message)" -ForegroundColor White
} catch {
    Write-Host "❌ Attendance Stats FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Test 5: Upcoming Exams
Write-Host "[5/6] Testing Upcoming Exams..." -ForegroundColor Yellow
try {
    $exams = Invoke-RestMethod -Uri "http://localhost:3000/api/student-home/exams/upcoming?limit=3" `
        -Method Get `
        -Headers $headers
    
    Write-Host "✅ Upcoming Exams PASSED" -ForegroundColor Green
    Write-Host "Total Exams: $($exams.data.total)" -ForegroundColor White
    if ($exams.data.nearest_exam) {
        Write-Host "Nearest Exam: $($exams.data.nearest_exam.course_name) in $($exams.data.nearest_exam.days_until) days" -ForegroundColor White
    }
    Write-Host "Message: $($exams.message)" -ForegroundColor White
} catch {
    Write-Host "❌ Upcoming Exams FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Test 6: Tuition Status
Write-Host "[6/6] Testing Tuition Status..." -ForegroundColor Yellow
try {
    $tuition = Invoke-RestMethod -Uri "http://localhost:3000/api/student-home/tuition/status" `
        -Method Get `
        -Headers $headers
    
    Write-Host "✅ Tuition Status PASSED" -ForegroundColor Green
    Write-Host "Total Fee: $($tuition.data.current_semester.total_fee) VND" -ForegroundColor White
    Write-Host "Paid: $($tuition.data.current_semester.paid) VND" -ForegroundColor White
    Write-Host "Debt: $($tuition.data.current_semester.debt) VND" -ForegroundColor White
    Write-Host "Status: $($tuition.data.current_semester.status)" -ForegroundColor White
    Write-Host "Message: $($tuition.message)" -ForegroundColor White
} catch {
    Write-Host "❌ Tuition Status FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  All Tests Completed!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Open Swagger UI: http://localhost:3000/api-docs" -ForegroundColor White
Write-Host "2. Click 'Authorize' and paste token" -ForegroundColor White
Write-Host "3. Try the APIs in 'Student Home Dashboard' section" -ForegroundColor White
Write-Host ""
