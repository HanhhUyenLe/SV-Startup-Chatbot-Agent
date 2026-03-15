# Test Dashboard API Endpoint
$baseUrl = "http://localhost:3000/api"
$adminEmail = "admin@ntt.edu.vn"
$adminPassword = "admin123"

Write-Host "===== Testing Dashboard API =====" -ForegroundColor Cyan
Write-Host ""

# Step 1: Login
Write-Host "Step 1: Login as admin..." -ForegroundColor Yellow
$loginBody = @{ email = $adminEmail; password = $adminPassword } | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    if ($loginResponse.success) {
        $token = $loginResponse.data.token
        Write-Host "✅ Login successful!" -ForegroundColor Green
        Write-Host "   Token: $($token.Substring(0, 20))..." -ForegroundColor Gray
        Write-Host ""
    } else {
        Write-Host "❌ Login failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Login error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 2: Call dashboard stats
Write-Host "Step 2: Calling GET /api/admin/dashboard/stats..." -ForegroundColor Yellow

try {
    $headers = @{ "Authorization" = "Bearer $token"; "Content-Type" = "application/json" }
    $statsResponse = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard/stats" -Method GET -Headers $headers
    
    if ($statsResponse.success) {
        Write-Host "✅ Dashboard stats retrieved!" -ForegroundColor Green
        Write-Host ""
        
        $data = $statsResponse.data
        
        Write-Host "📊 Overall Stats:" -ForegroundColor White
        Write-Host "   Total Students:     $($data.total_students)" -ForegroundColor Gray
        Write-Host "   Active Students:    $($data.active_students)" -ForegroundColor Green
        Write-Host "   Inactive Students:  $($data.inactive_students)" -ForegroundColor Yellow
        Write-Host "   Graduated Students: $($data.graduated_students)" -ForegroundColor Blue
        Write-Host "   Suspended Students: $($data.suspended_students)" -ForegroundColor Red
        Write-Host "   Total Majors:       $($data.total_majors)" -ForegroundColor Magenta
        Write-Host "   Average GPA:        $([math]::Round($data.average_gpa, 2))" -ForegroundColor Cyan
        Write-Host ""
        
        Write-Host "🎓 Students by Major:" -ForegroundColor White
        if ($data.students_by_major) {
            foreach ($m in $data.students_by_major) {
                Write-Host "   - $($m.major_name): $($m.count)" -ForegroundColor Gray
            }
        }
        Write-Host ""
        
        Write-Host "📈 Students by Status:" -ForegroundColor White
        Write-Host "   - Active:    $($data.students_by_status.active)" -ForegroundColor Green
        Write-Host "   - Inactive:  $($data.students_by_status.inactive)" -ForegroundColor Yellow
        Write-Host "   - Graduated: $($data.students_by_status.graduated)" -ForegroundColor Blue
        Write-Host "   - Suspended: $($data.students_by_status.suspended)" -ForegroundColor Red
        Write-Host ""
        
        Write-Host "📅 Students by Year:" -ForegroundColor White
        if ($data.students_by_year) {
            foreach ($y in $data.students_by_year | Sort-Object year) {
                Write-Host "   - Year $($y.year): $($y.count)" -ForegroundColor Gray
            }
        }
        Write-Host ""
        
        Write-Host "🎯 GPA Distribution:" -ForegroundColor White
        Write-Host "   - 0-1.0:   $($data.gpa_distribution.'0-1')" -ForegroundColor Red
        Write-Host "   - 1.0-2.0: $($data.gpa_distribution.'1-2')" -ForegroundColor DarkYellow
        Write-Host "   - 2.0-2.5: $($data.gpa_distribution.'2-2.5')" -ForegroundColor Yellow
        Write-Host "   - 2.5-3.0: $($data.gpa_distribution.'2.5-3')" -ForegroundColor Green
        Write-Host "   - 3.0-3.5: $($data.gpa_distribution.'3-3.5')" -ForegroundColor Cyan
        Write-Host "   - 3.5-4.0: $($data.gpa_distribution.'3.5-4')" -ForegroundColor Blue
        Write-Host ""
        
        Write-Host "===== Validation =====" -ForegroundColor Cyan
        Write-Host ""
        
        $allGood = $true
        if ($null -ne $data.total_students) { Write-Host "✅ total_students" -ForegroundColor Green } else { Write-Host "❌ total_students" -ForegroundColor Red; $allGood = $false }
        if ($null -ne $data.average_gpa) { Write-Host "✅ average_gpa" -ForegroundColor Green } else { Write-Host "❌ average_gpa" -ForegroundColor Red; $allGood = $false }
        if ($data.students_by_major) { Write-Host "✅ students_by_major ($($data.students_by_major.Count))" -ForegroundColor Green } else { Write-Host "❌ students_by_major" -ForegroundColor Red; $allGood = $false }
        if ($data.students_by_status) { Write-Host "✅ students_by_status" -ForegroundColor Green } else { Write-Host "❌ students_by_status" -ForegroundColor Red; $allGood = $false }
        if ($data.students_by_year) { Write-Host "✅ students_by_year ($($data.students_by_year.Count))" -ForegroundColor Green } else { Write-Host "❌ students_by_year" -ForegroundColor Red; $allGood = $false }
        if ($data.gpa_distribution) { Write-Host "✅ gpa_distribution" -ForegroundColor Green } else { Write-Host "❌ gpa_distribution" -ForegroundColor Red; $allGood = $false }
        
        Write-Host ""
        if ($allGood) {
            Write-Host "===== ✅ ALL TESTS PASSED =====" -ForegroundColor Green
            Write-Host ""
            Write-Host "Next: Open http://localhost:4200/admin/dashboard" -ForegroundColor Cyan
        } else {
            Write-Host "===== ⚠️  SOME VALIDATIONS FAILED =====" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "❌ API error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
