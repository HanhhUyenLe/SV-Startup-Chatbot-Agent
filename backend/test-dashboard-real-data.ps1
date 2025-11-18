# Test Student Dashboard APIs with Real Data
# Uses students 1, 2, 8, or 9 (who have data in course_schedules)

$baseUrl = "http://localhost:3000"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "STUDENT DASHBOARD API TESTS (REAL DATA)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Login as student (vu@gmail.com = Student ID 1)
Write-Host "1. Logging in as vu@gmail.com (Student ID: 1)..." -ForegroundColor Yellow
$loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" `
    -Method POST `
    -ContentType "application/json" `
    -Body '{"email": "vu@gmail.com", "password": "123456"}'

$token = $loginResponse.data.token
Write-Host "   ✅ Login successful! Token obtained" -ForegroundColor Green
Write-Host ""

# Headers with token
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Step 2: Test Schedule Endpoint
Write-Host "2. Testing GET /api/student/dashboard/schedule" -ForegroundColor Yellow
try {
    $scheduleResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/schedule?semester=1&year=2024" `
        -Method GET `
        -Headers $headers
    
    Write-Host "   ✅ SUCCESS" -ForegroundColor Green
    Write-Host "   Message: $($scheduleResponse.message)" -ForegroundColor White
    Write-Host "   Total Courses: $($scheduleResponse.data.total_courses)" -ForegroundColor White
    
    # Show Monday schedule
    $mondayClasses = $scheduleResponse.data.schedule_by_day.monday
    if ($mondayClasses.Count -gt 0) {
        Write-Host "   Monday Classes: $($mondayClasses.Count)" -ForegroundColor Cyan
        $mondayClasses | ForEach-Object {
            Write-Host "      • $($_.course_code) - $($_.course_name) ($($_.start_time)-$($_.end_time), $($_.room))" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Step 3: Test Attendance Endpoint
Write-Host "3. Testing GET /api/student/dashboard/attendance" -ForegroundColor Yellow
try {
    $attendanceResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/attendance?semester=1&year=2024" `
        -Method GET `
        -Headers $headers
    
    Write-Host "   ✅ SUCCESS" -ForegroundColor Green
    Write-Host "   Message: $($attendanceResponse.message)" -ForegroundColor White
    
    $summary = $attendanceResponse.data.summary
    Write-Host "   Total Classes: $($summary.total_classes)" -ForegroundColor White
    Write-Host "   Present: $($summary.present)" -ForegroundColor Green
    Write-Host "   Absent: $($summary.absent)" -ForegroundColor Red
    Write-Host "   Attendance Rate: $($summary.attendance_rate)%" -ForegroundColor Cyan
    Write-Host "   Status: $($summary.status)" -ForegroundColor $(
        if ($summary.status -eq 'good') { 'Green' } 
        elseif ($summary.status -eq 'warning') { 'Yellow' } 
        else { 'Red' }
    )
    
    # Show courses
    if ($attendanceResponse.data.by_course.Count -gt 0) {
        Write-Host "   Attendance by Course:" -ForegroundColor Cyan
        $attendanceResponse.data.by_course | ForEach-Object {
            Write-Host "      • $($_.course_code): $($_.attendance_rate)% ($($_.status))" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Step 4: Test Exams Endpoint
Write-Host "4. Testing GET /api/student/dashboard/exams" -ForegroundColor Yellow
try {
    $examsResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/exams?semester=1&year=2024&limit=5" `
        -Method GET `
        -Headers $headers
    
    Write-Host "   ✅ SUCCESS" -ForegroundColor Green
    Write-Host "   Message: $($examsResponse.message)" -ForegroundColor White
    Write-Host "   Total Exams: $($examsResponse.data.total)" -ForegroundColor White
    Write-Host "   Upcoming (within 7 days): $($examsResponse.data.upcoming_count)" -ForegroundColor Yellow
    
    if ($examsResponse.data.exams.Count -gt 0) {
        Write-Host "   Upcoming Exams:" -ForegroundColor Cyan
        $examsResponse.data.exams | Select-Object -First 3 | ForEach-Object {
            $color = if ($_.is_soon) { 'Red' } else { 'Gray' }
            Write-Host "      • $($_.course_code) - $($_.exam_type): $($_.exam_date) at $($_.exam_time) ($($_.days_until) days)" -ForegroundColor $color
            Write-Host "        Room: $($_.room), $($_.building)" -ForegroundColor DarkGray
        }
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Step 5: Test Tuition Endpoint
Write-Host "5. Testing GET /api/student/dashboard/tuition" -ForegroundColor Yellow
try {
    $tuitionResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/tuition?semester=1&year=2024" `
        -Method GET `
        -Headers $headers
    
    Write-Host "   ✅ SUCCESS" -ForegroundColor Green
    Write-Host "   Message: $($tuitionResponse.message)" -ForegroundColor White
    
    $summary = $tuitionResponse.data.summary
    Write-Host "   Total Fee: $($summary.total_fee) VND" -ForegroundColor White
    Write-Host "   Total Paid: $($summary.total_paid) VND" -ForegroundColor Green
    Write-Host "   Total Debt: $($summary.total_debt) VND" -ForegroundColor $(
        if ($summary.total_debt -eq 0) { 'Green' } else { 'Red' }
    )
    Write-Host "   Payment Rate: $($summary.payment_rate)%" -ForegroundColor Cyan
    Write-Host "   Status: $($summary.status)" -ForegroundColor $(
        if ($summary.status -eq 'paid') { 'Green' } 
        elseif ($summary.status -eq 'partial') { 'Yellow' } 
        else { 'Red' }
    )
    
    if ($tuitionResponse.data.records.Count -gt 0) {
        Write-Host "   Tuition Records:" -ForegroundColor Cyan
        $tuitionResponse.data.records | ForEach-Object {
            Write-Host "      • Semester $($_.semester)/$($_.academic_year): $($_.paid_amount)/$($_.total_amount) VND - $($_.status)" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "ALL TESTS COMPLETED!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
