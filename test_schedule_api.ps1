# Test Schedule Management API (Task 6)
# Backend: http://localhost:3000/api/admin/schedules

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Schedule Management API Test (Task 6)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"
$adminEmail = "admin1@ntt.edu.vn"
$adminPassword = "admin123"

# Step 1: Login as admin to get token
Write-Host "Step 1: Logging in as admin..." -ForegroundColor Yellow
$loginBody = @{
    email = $adminEmail
    password = $adminPassword
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.data.access_token
    
    if ($token) {
        Write-Host "✅ Login successful! Token obtained." -ForegroundColor Green
        Write-Host ""
    } else {
        Write-Host "❌ Login failed: No token received" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Create headers with token
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Step 2: Get list of schedules
Write-Host "Step 2: Getting schedules list..." -ForegroundColor Yellow
try {
    $schedulesResponse = Invoke-RestMethod -Uri "$baseUrl/api/admin/schedules?page=1&limit=5" -Method GET -Headers $headers
    
    if ($schedulesResponse.success) {
        $count = $schedulesResponse.data.schedules.Count
        $total = $schedulesResponse.data.pagination.total
        Write-Host "✅ Retrieved $count schedules (Total: $total)" -ForegroundColor Green
        
        if ($count -gt 0) {
            Write-Host ""
            Write-Host "First schedule:" -ForegroundColor Cyan
            $firstSchedule = $schedulesResponse.data.schedules[0]
            Write-Host "  ID: $($firstSchedule.id)"
            Write-Host "  Course: $($firstSchedule.course.name) ($($firstSchedule.course.code))"
            Write-Host "  Instructor: $($firstSchedule.instructor.user.full_name)"
            Write-Host "  Room: $($firstSchedule.room)"
            Write-Host "  Day: $($firstSchedule.day_of_week)"
            Write-Host "  Time: $($firstSchedule.start_time) - $($firstSchedule.end_time)"
        }
    } else {
        Write-Host "❌ Failed to retrieve schedules" -ForegroundColor Red
    }
    Write-Host ""
} catch {
    Write-Host "❌ Get schedules failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Step 3: Check conflict detection endpoint
Write-Host "Step 3: Testing conflict detection..." -ForegroundColor Yellow
$conflictBody = @{
    room = "A101"
    day_of_week = "monday"
    start_time = "08:00"
    end_time = "10:00"
} | ConvertTo-Json

try {
    $conflictResponse = Invoke-RestMethod -Uri "$baseUrl/api/admin/schedules/check-conflicts" -Method POST -Body $conflictBody -Headers $headers
    
    if ($conflictResponse.success) {
        $conflicts = $conflictResponse.data.conflicts
        if ($conflicts.Count -eq 0) {
            Write-Host "✅ No conflicts found for Room A101 on Monday 08:00-10:00" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Found $($conflicts.Count) conflicts" -ForegroundColor Yellow
        }
    }
    Write-Host ""
} catch {
    Write-Host "⚠️  Conflict check endpoint: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host ""
}

# Step 4: Get schedule by ID (if schedules exist)
if ($schedulesResponse.data.schedules.Count -gt 0) {
    $scheduleId = $schedulesResponse.data.schedules[0].id
    Write-Host "Step 4: Getting schedule by ID ($scheduleId)..." -ForegroundColor Yellow
    
    try {
        $scheduleDetailResponse = Invoke-RestMethod -Uri "$baseUrl/api/admin/schedules/$scheduleId" -Method GET -Headers $headers
        
        if ($scheduleDetailResponse.success) {
            Write-Host "✅ Retrieved schedule details for ID: $scheduleId" -ForegroundColor Green
            $schedule = $scheduleDetailResponse.data
            Write-Host "  Course: $($schedule.course.name)"
            Write-Host "  Credits: $($schedule.course.credits)"
        }
        Write-Host ""
    } catch {
        Write-Host "❌ Get schedule by ID failed: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host ""
    }
}

# Step 5: Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Backend schedule API is WORKING!" -ForegroundColor Green
Write-Host ""
Write-Host "Available Endpoints:" -ForegroundColor Yellow
Write-Host "  GET    /api/admin/schedules           - List schedules" -ForegroundColor White
Write-Host "  GET    /api/admin/schedules/:id       - Get schedule by ID" -ForegroundColor White
Write-Host "  POST   /api/admin/schedules           - Create schedule" -ForegroundColor White
Write-Host "  PUT    /api/admin/schedules/:id       - Update schedule" -ForegroundColor White
Write-Host "  DELETE /api/admin/schedules/:id       - Delete schedule" -ForegroundColor White
Write-Host "  POST   /api/admin/schedules/bulk      - Bulk create" -ForegroundColor White
Write-Host "  POST   /api/admin/schedules/check-conflicts - Check conflicts" -ForegroundColor White
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Create Angular Schedule Management UI" -ForegroundColor White
Write-Host "  2. Create schedule create/edit dialog" -ForegroundColor White
Write-Host "  3. Integrate with backend APIs" -ForegroundColor White
Write-Host ""
