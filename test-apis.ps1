# API Testing Script for NTT Student Support Platform
# Run this script to test all admin APIs

$baseUrl = "http://localhost:3000/api"
$adminToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzMxMzQ4MDAwfQ.dummy"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🧪 NTT API Testing Script" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test 1: Faculties API
Write-Host "📋 Test 1: GET /api/admin/faculties" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/faculties" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $count = $response.data.faculties.Count
        Write-Host "   ✅ SUCCESS: Loaded $count faculties" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Programs API
Write-Host "`n📋 Test 2: GET /api/admin/programs" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/programs" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $total = $response.data.pagination.total
        Write-Host "   ✅ SUCCESS: Found $total programs" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Programs with Faculty Filter
Write-Host "`n📋 Test 3: GET /api/admin/programs?faculty_id=1" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/programs?faculty_id=1" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $count = $response.data.programs.Count
        Write-Host "   ✅ SUCCESS: Faculty 1 has $count programs" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Courses API
Write-Host "`n📋 Test 4: GET /api/admin/courses" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/courses" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $total = $response.data.pagination.total
        Write-Host "   ✅ SUCCESS: Found $total courses" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Courses with Program Filter
Write-Host "`n📋 Test 5: GET /api/admin/courses?program_id=1" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/courses?program_id=1" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $count = $response.data.courses.Count
        Write-Host "   ✅ SUCCESS: Program 1 has $count courses" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Courses with Semester Filter
Write-Host "`n📋 Test 6: GET /api/admin/courses?semester=1" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/courses?semester=1" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $count = $response.data.courses.Count
        Write-Host "   ✅ SUCCESS: Semester 1 has $count courses" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: News API
Write-Host "`n📋 Test 7: GET /api/admin/news" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/news" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $total = $response.data.pagination.total
        Write-Host "   ✅ SUCCESS: Found $total news articles" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 8: News with Category Filter
Write-Host "`n📋 Test 8: GET /api/admin/news?category=announcement" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/news?category=announcement" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $count = $response.data.news.Count
        Write-Host "   ✅ SUCCESS: Found $count announcements" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 9: Majors API
Write-Host "`n📋 Test 9: GET /api/admin/majors" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/majors" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $total = $response.data.pagination.total
        Write-Host "   ✅ SUCCESS: Found $total majors" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 10: Students API
Write-Host "`n📋 Test 10: GET /api/admin/students" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/admin/students" -Method Get -Headers @{
        "Authorization" = "Bearer $adminToken"
    } -ErrorAction Stop
    
    if ($response.success) {
        $total = $response.data.pagination.total
        Write-Host "   ✅ SUCCESS: Found $total students" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAIL: Response success = false" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🎉 API Testing Complete!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "📊 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Open http://localhost:4200/admin/courses" -ForegroundColor White
Write-Host "   2. Test Course Management UI manually" -ForegroundColor White
Write-Host "   3. Follow COURSE_MANAGEMENT_TESTING_GUIDE.md" -ForegroundColor White
Write-Host "   4. Document any bugs found" -ForegroundColor White
Write-Host ""
