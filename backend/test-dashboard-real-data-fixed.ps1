# Test Dashboard Real Data APIs
# Tests all 4 endpoints with proper authentication

Write-Host "`n🧪 Testing Student Dashboard Real Data APIs`n" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"
$headers = @{
    "Content-Type" = "application/json"
}

# Test student credentials (from database)
$loginData = @{
    email = "vu@gmail.com"
    password = "123456"
} | ConvertTo-Json

Write-Host "📝 Step 1: Login to get authentication token..." -ForegroundColor Yellow

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -Body $loginData -Headers $headers
    
    if ($loginResponse.success) {
        $token = $loginResponse.data.token
        Write-Host "✅ Login successful! Token: $($token.Substring(0, 20))..." -ForegroundColor Green
        
        # Add token to headers
        $authHeaders = @{
            "Content-Type" = "application/json"
            "Authorization" = "Bearer $token"
        }
    } else {
        Write-Host "❌ Login failed: $($loginResponse.message)" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Login error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response | ConvertTo-Json)" -ForegroundColor Red
    exit 1
}

Write-Host "`n" + ("="*80) + "`n"

# Test 1: Weekly Schedule
Write-Host "📅 Test 1: GET /api/student/dashboard/schedule" -ForegroundColor Yellow
try {
    $scheduleResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/schedule" -Method Get -Headers $authHeaders
    
    if ($scheduleResponse.success) {
        Write-Host "✅ Schedule API Success!" -ForegroundColor Green
        Write-Host "Total courses: $($scheduleResponse.data.total_courses)" -ForegroundColor Cyan
        Write-Host "Semester: $($scheduleResponse.data.semester), Year: $($scheduleResponse.data.year)" -ForegroundColor Cyan
        
        # Show schedule by day
        $scheduleByDay = $scheduleResponse.data.schedule_by_day
        @('monday', 'tuesday', 'wednesday', 'thursday', 'friday') | ForEach-Object {
            $day = $_
            $classes = $scheduleByDay.$day
            if ($classes.Count -gt 0) {
                Write-Host "`n  $($day.ToUpper()): $($classes.Count) classes" -ForegroundColor White
                $classes | ForEach-Object {
                    Write-Host "    - $($_.course_code): $($_.course_name) ($($_.start_time)-$($_.end_time), $($_.room))" -ForegroundColor Gray
                }
            }
        }
    } else {
        Write-Host "❌ Schedule API failed: $($scheduleResponse.message)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Schedule API error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + ("="*80) + "`n"

# Test 2: Attendance Summary
Write-Host "📊 Test 2: GET /api/student/dashboard/attendance" -ForegroundColor Yellow
try {
    $attendanceResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/attendance" -Method Get -Headers $authHeaders
    
    if ($attendanceResponse.success) {
        Write-Host "✅ Attendance API Success!" -ForegroundColor Green
        
        $summary = $attendanceResponse.data.summary
        Write-Host "`nOverall Summary:" -ForegroundColor Cyan
        Write-Host "  Total classes: $($summary.total_classes)" -ForegroundColor White
        Write-Host "  Present: $($summary.present)" -ForegroundColor Green
        Write-Host "  Absent: $($summary.absent)" -ForegroundColor Red
        Write-Host "  Late: $($summary.late)" -ForegroundColor Yellow
        Write-Host "  Attendance rate: $($summary.attendance_rate)%" -ForegroundColor $(if($summary.attendance_rate -ge 85){'Green'}elseif($summary.attendance_rate -ge 75){'Yellow'}else{'Red'})
        Write-Host "  Status: $($summary.status.ToUpper())" -ForegroundColor $(if($summary.status -eq 'good'){'Green'}elseif($summary.status -eq 'warning'){'Yellow'}else{'Red'})
        
        Write-Host "`nBy Course:" -ForegroundColor Cyan
        $attendanceResponse.data.by_course | ForEach-Object {
            Write-Host "  - $($_.course_code): $($_.attendance_rate)% ($($_.status))" -ForegroundColor $(if($_.status -eq 'good'){'Green'}elseif($_.status -eq 'warning'){'Yellow'}else{'Red'})
        }
    } else {
        Write-Host "❌ Attendance API failed: $($attendanceResponse.message)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Attendance API error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + ("="*80) + "`n"

# Test 3: Upcoming Exams
Write-Host "📝 Test 3: GET /api/student/dashboard/exams" -ForegroundColor Yellow
try {
    $examsResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/exams" -Method Get -Headers $authHeaders
    
    if ($examsResponse.success) {
        Write-Host "✅ Exams API Success!" -ForegroundColor Green
        Write-Host "Total exams: $($examsResponse.data.total)" -ForegroundColor Cyan
        Write-Host "Upcoming (soon): $($examsResponse.data.upcoming_count)" -ForegroundColor Yellow
        
        Write-Host "`nExam List:" -ForegroundColor Cyan
        $examsResponse.data.exams | ForEach-Object {
            $color = if($_.is_soon){'Red'}else{'White'}
            $soonFlag = if($_.is_soon){'🔥 SOON'}else{''}
            Write-Host "  - $($_.course_code): $($_.exam_type) on $($_.exam_date) at $($_.exam_time)" -ForegroundColor $color
            Write-Host "    Room: $($_.room), $($_.building) | $($_.days_until) days until $soonFlag" -ForegroundColor Gray
        }
    } else {
        Write-Host "❌ Exams API failed: $($examsResponse.message)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Exams API error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + ("="*80) + "`n"

# Test 4: Tuition Status
Write-Host "💰 Test 4: GET /api/student/dashboard/tuition" -ForegroundColor Yellow
try {
    $tuitionResponse = Invoke-RestMethod -Uri "$baseUrl/api/student/dashboard/tuition" -Method Get -Headers $authHeaders
    
    if ($tuitionResponse.success) {
        Write-Host "✅ Tuition API Success!" -ForegroundColor Green
        
        $summary = $tuitionResponse.data.summary
        Write-Host "`nTuition Summary:" -ForegroundColor Cyan
        Write-Host "  Total fee: $($summary.total_fee.ToString('N0')) VND" -ForegroundColor White
        Write-Host "  Paid: $($summary.total_paid.ToString('N0')) VND" -ForegroundColor Green
        Write-Host "  Debt: $($summary.total_debt.ToString('N0')) VND" -ForegroundColor $(if($summary.total_debt -gt 0){'Red'}else{'Green'})
        Write-Host "  Status: $($summary.status.ToUpper())" -ForegroundColor $(if($summary.status -eq 'paid'){'Green'}elseif($summary.status -eq 'partial'){'Yellow'}else{'Red'})
        Write-Host "  Payment rate: $($summary.payment_rate)%" -ForegroundColor Cyan
        
        Write-Host "`nRecords:" -ForegroundColor Cyan
        $tuitionResponse.data.records | ForEach-Object {
            $color = if($_.is_overdue){'Red'}elseif($_.status -eq 'paid'){'Green'}else{'Yellow'}
            Write-Host "  - Semester $($_.semester)/$($_.academic_year): $($_.status.ToUpper())" -ForegroundColor $color
            Write-Host "    Paid: $($_.paid_amount.ToString('N0'))/$($_.total_amount.ToString('N0')) VND | Due: $($_.due_date)" -ForegroundColor Gray
        }
    } else {
        Write-Host "❌ Tuition API failed: $($tuitionResponse.message)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Tuition API error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + ("="*80) + "`n"
Write-Host "✅ ALL TESTS COMPLETE!" -ForegroundColor Green
Write-Host "`n"
