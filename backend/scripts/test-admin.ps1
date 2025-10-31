# Quick Admin Dashboard Test
$BaseUrl = "http://localhost:3000"

Write-Host "=== Testing Admin Dashboard APIs ===" -ForegroundColor Cyan

# 1. Health Check
Write-Host "`n1. Health Check" -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BaseUrl/health"
    Write-Host "✅ Server is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Server not running" -ForegroundColor Red
    exit 1
}

# 2. Get Admin Token
Write-Host "`n2. Getting admin token" -ForegroundColor Yellow

# Create unique admin for this test
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$adminEmail = "admin_dashboard_$timestamp@ntt.edu.vn"
$adminPassword = "AdminDashboard2024!@#"

$token = $null

try {
    $loginBody = @{
        email = $adminEmail
        password = $adminPassword
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $loginResponse.data.token
    Write-Host "✅ Admin logged in successfully" -ForegroundColor Green

} catch {
    Write-Host "⚠️  Login failed, trying registration..." -ForegroundColor Yellow
    
    try {
        $regBody = @{
            email = $adminEmail
            password = $adminPassword
            full_name = "System Administrator"
            role = "admin"
        } | ConvertTo-Json

        $regResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/register" `
            -Method Post `
            -ContentType "application/json" `
            -Body $regBody

        $token = $regResponse.data.token
        Write-Host "✅ New admin registered" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed to get admin access" -ForegroundColor Red
        exit 1
    }
}

if (-not $token) {
    Write-Host "❌ No token available" -ForegroundColor Red
    exit 1
}

# 3. Test Dashboard Overview
Write-Host "`n3. Testing Dashboard Overview" -ForegroundColor Yellow

try {
    $dashboardResponse = Invoke-RestMethod -Uri "$BaseUrl/api/admin/dashboard" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $token"
        }

    Write-Host "✅ Dashboard data retrieved" -ForegroundColor Green
    Write-Host "   Total Students: $($dashboardResponse.data.overview.total_students)" -ForegroundColor Gray
    Write-Host "   Active Students: $($dashboardResponse.data.overview.active_students)" -ForegroundColor Gray
    Write-Host "   Total News: $($dashboardResponse.data.overview.total_news)" -ForegroundColor Gray
    Write-Host "   Published News: $($dashboardResponse.data.overview.published_news)" -ForegroundColor Gray
    Write-Host "   Total Chat Sessions: $($dashboardResponse.data.overview.total_chat_sessions)" -ForegroundColor Gray
    Write-Host "   Today Sessions: $($dashboardResponse.data.overview.today_sessions)" -ForegroundColor Gray
    Write-Host "   Total Users: $($dashboardResponse.data.overview.total_users)" -ForegroundColor Gray

} catch {
    Write-Host "❌ Dashboard test failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

# 4. Test Student Statistics
Write-Host "`n4. Testing Student Statistics" -ForegroundColor Yellow

try {
    $studentStatsResponse = Invoke-RestMethod -Uri "$BaseUrl/api/admin/stats/students" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $token"
        }

    Write-Host "✅ Student statistics retrieved" -ForegroundColor Green
    
    # Students by status
    if ($studentStatsResponse.data.by_status) {
        Write-Host "   Students by Status:" -ForegroundColor Gray
        foreach ($stat in $studentStatsResponse.data.by_status) {
            Write-Host "     - $($stat.status): $($stat.count)" -ForegroundColor Gray
        }
    }

    # GPA stats
    if ($studentStatsResponse.data.gpa_statistics) {
        $gpa = $studentStatsResponse.data.gpa_statistics
        Write-Host "   GPA Statistics:" -ForegroundColor Gray
        Write-Host "     - Average: $([math]::Round($gpa.avg_gpa, 2))" -ForegroundColor Gray
        Write-Host "     - Min: $($gpa.min_gpa)" -ForegroundColor Gray
        Write-Host "     - Max: $($gpa.max_gpa)" -ForegroundColor Gray
        Write-Host "     - Students with GPA: $($gpa.students_with_gpa)" -ForegroundColor Gray
    }

} catch {
    Write-Host "❌ Student stats test failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

# 5. Test News Statistics
Write-Host "`n5. Testing News Statistics" -ForegroundColor Yellow

try {
    $newsStatsResponse = Invoke-RestMethod -Uri "$BaseUrl/api/admin/stats/news" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $token"
        }

    Write-Host "✅ News statistics retrieved" -ForegroundColor Green
    
    # News by status
    if ($newsStatsResponse.data.by_status) {
        Write-Host "   News by Status:" -ForegroundColor Gray
        foreach ($stat in $newsStatsResponse.data.by_status) {
            Write-Host "     - $($stat.status): $($stat.count)" -ForegroundColor Gray
        }
    }

    # News by category
    if ($newsStatsResponse.data.by_category) {
        Write-Host "   News by Category:" -ForegroundColor Gray
        foreach ($stat in $newsStatsResponse.data.by_category) {
            Write-Host "     - $($stat.category): $($stat.count)" -ForegroundColor Gray
        }
    }

    # View statistics
    if ($newsStatsResponse.data.view_statistics) {
        $views = $newsStatsResponse.data.view_statistics
        Write-Host "   View Statistics:" -ForegroundColor Gray
        Write-Host "     - Total Views: $($views.total_views)" -ForegroundColor Gray
        Write-Host "     - Average Views: $([math]::Round($views.avg_views, 2))" -ForegroundColor Gray
        Write-Host "     - Max Views: $($views.max_views)" -ForegroundColor Gray
    }

} catch {
    Write-Host "❌ News stats test failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

# 6. Test Chat Statistics
Write-Host "`n6. Testing Chat Statistics" -ForegroundColor Yellow

try {
    $chatStatsResponse = Invoke-RestMethod -Uri "$BaseUrl/api/admin/stats/chat" `
        -Method Get `
        -Headers @{
            "Authorization" = "Bearer $token"
        }

    Write-Host "✅ Chat statistics retrieved" -ForegroundColor Green
    
    if ($chatStatsResponse.data.overview) {
        $overview = $chatStatsResponse.data.overview
        Write-Host "   Chat Overview:" -ForegroundColor Gray
        Write-Host "     - Total Sessions: $($overview.total_sessions)" -ForegroundColor Gray
        Write-Host "     - Total Messages: $($overview.total_messages)" -ForegroundColor Gray
        Write-Host "     - Avg Messages/Session: $($overview.avg_messages_per_session)" -ForegroundColor Gray
    }

    Write-Host "   Period Statistics:" -ForegroundColor Gray
    Write-Host "     - Today: $($chatStatsResponse.data.sessions_today)" -ForegroundColor Gray
    Write-Host "     - This Week: $($chatStatsResponse.data.sessions_this_week)" -ForegroundColor Gray
    Write-Host "     - This Month: $($chatStatsResponse.data.sessions_this_month)" -ForegroundColor Gray

} catch {
    Write-Host "❌ Chat stats test failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
Write-Host "All 4 admin endpoints tested!" -ForegroundColor Green
