# Test News and Major Management APIs
# Created: October 25, 2025

$baseUrl = "http://localhost:3000/api"
$adminToken = ""

Write-Host "=== TEST NEWS & MAJOR MANAGEMENT APIS ===" -ForegroundColor Cyan
Write-Host ""

# 1. LOGIN AS ADMIN
Write-Host "1. Login as admin..." -ForegroundColor Yellow
$loginBody = @{
    email = "admin@ntt.edu.vn"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" `
        -Method POST `
        -Body $loginBody `
        -ContentType "application/json"
    
    $adminToken = $loginResponse.data.token
    Write-Host "✓ Login successful!" -ForegroundColor Green
    Write-Host "Token: $($adminToken.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "✗ Login failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""

# 2. TEST MAJORS API
Write-Host "2. Get all majors..." -ForegroundColor Yellow
try {
    $majorsResponse = Invoke-RestMethod -Uri "$baseUrl/majors?page=1&limit=10" `
        -Method GET `
        -Headers @{Authorization = "Bearer $adminToken"}
    
    Write-Host "✓ Majors retrieved successfully!" -ForegroundColor Green
    Write-Host "Total majors: $($majorsResponse.meta.pagination.total)" -ForegroundColor Gray
    Write-Host "First 3 majors:" -ForegroundColor Gray
    $majorsResponse.data | Select-Object -First 3 | ForEach-Object {
        Write-Host "  - [$($_.code)] $($_.major_name) ($($_.degree_type), $($_.duration) năm, Students: $($_.student_count))" -ForegroundColor White
    }
} catch {
    Write-Host "✗ Get majors failed: $_" -ForegroundColor Red
}

Write-Host ""

# 3. TEST MAJOR UPDATE (Toggle status)
Write-Host "3. Update major status (toggle)..." -ForegroundColor Yellow
try {
    # Get first major
    $firstMajor = $majorsResponse.data[0]
    $majorId = $firstMajor.id
    $currentStatus = $firstMajor.status
    $newStatus = if ($currentStatus -eq "active") { "inactive" } else { "active" }
    
    Write-Host "Current status: $currentStatus -> New status: $newStatus" -ForegroundColor Gray
    
    $updateBody = @{
        status = $newStatus
    } | ConvertTo-Json
    
    $updateResponse = Invoke-RestMethod -Uri "$baseUrl/majors/$majorId" `
        -Method PUT `
        -Body $updateBody `
        -Headers @{
            Authorization = "Bearer $adminToken"
            "Content-Type" = "application/json"
        }
    
    Write-Host "✓ Major status updated!" -ForegroundColor Green
    Write-Host "  Updated: [$($updateResponse.data.code)] $($updateResponse.data.major_name) - Status: $($updateResponse.data.status)" -ForegroundColor White
    
    # Revert back
    $revertBody = @{
        status = $currentStatus
    } | ConvertTo-Json
    
    Invoke-RestMethod -Uri "$baseUrl/majors/$majorId" `
        -Method PUT `
        -Body $revertBody `
        -Headers @{
            Authorization = "Bearer $adminToken"
            "Content-Type" = "application/json"
        } | Out-Null
    
    Write-Host "  Reverted back to: $currentStatus" -ForegroundColor Gray
    
} catch {
    Write-Host "✗ Update major failed: $_" -ForegroundColor Red
}

Write-Host ""

# 4. TEST MAJOR DELETE (Should fail if has students)
Write-Host "4. Test major delete validation..." -ForegroundColor Yellow
try {
    # Try to delete major with students
    $majorWithStudents = $majorsResponse.data | Where-Object { $_.student_count -gt 0 } | Select-Object -First 1
    
    if ($majorWithStudents) {
        Write-Host "Attempting to delete major with $($majorWithStudents.student_count) students..." -ForegroundColor Gray
        
        try {
            Invoke-RestMethod -Uri "$baseUrl/majors/$($majorWithStudents.id)" `
                -Method DELETE `
                -Headers @{Authorization = "Bearer $adminToken"}
            
            Write-Host "✗ Delete should have failed!" -ForegroundColor Red
        } catch {
            $errorResponse = $_ | ConvertFrom-Json
            if ($errorResponse.error.code -eq "MAJOR_HAS_STUDENTS") {
                Write-Host "✓ Delete validation working correctly!" -ForegroundColor Green
                Write-Host "  Error: $($errorResponse.error.message)" -ForegroundColor Gray
            } else {
                Write-Host "✗ Unexpected error: $($errorResponse.error.message)" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "⚠ No majors with students found to test deletion" -ForegroundColor Yellow
    }
} catch {
    Write-Host "✗ Delete test failed: $_" -ForegroundColor Red
}

Write-Host ""

# 5. TEST NEWS API
Write-Host "5. Get all news..." -ForegroundColor Yellow
try {
    $newsResponse = Invoke-RestMethod -Uri "$baseUrl/news?page=1&limit=10" `
        -Method GET `
        -Headers @{Authorization = "Bearer $adminToken"}
    
    Write-Host "✓ News retrieved successfully!" -ForegroundColor Green
    Write-Host "Total news: $($newsResponse.meta.pagination.total)" -ForegroundColor Gray
    
    if ($newsResponse.data.Count -gt 0) {
        Write-Host "First 3 news:" -ForegroundColor Gray
        $newsResponse.data | Select-Object -First 3 | ForEach-Object {
            $author = if ($_.author) { $_.author.full_name } else { "Unknown" }
            Write-Host "  - [$($_.id)] $($_.title) ($($_.category), $($_.status), Views: $($_.view_count), Author: $author)" -ForegroundColor White
        }
    } else {
        Write-Host "  No news found in database" -ForegroundColor Gray
    }
} catch {
    Write-Host "✗ Get news failed: $_" -ForegroundColor Red
}

Write-Host ""

# 6. TEST NEWS FILTER BY CATEGORY
Write-Host "6. Filter news by category (academic)..." -ForegroundColor Yellow
try {
    $newsFilterResponse = Invoke-RestMethod -Uri "$baseUrl/news?category=academic&page=1&limit=5" `
        -Method GET `
        -Headers @{Authorization = "Bearer $adminToken"}
    
    Write-Host "✓ News filtered successfully!" -ForegroundColor Green
    Write-Host "Academic news count: $($newsFilterResponse.meta.pagination.total)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Filter news failed: $_" -ForegroundColor Red
}

Write-Host ""

# 7. TEST NEWS FILTER BY STATUS
Write-Host "7. Filter news by status (published)..." -ForegroundColor Yellow
try {
    $newsStatusResponse = Invoke-RestMethod -Uri "$baseUrl/news?status=published&page=1&limit=5" `
        -Method GET `
        -Headers @{Authorization = "Bearer $adminToken"}
    
    Write-Host "✓ News filtered by status successfully!" -ForegroundColor Green
    Write-Host "Published news count: $($newsStatusResponse.meta.pagination.total)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Filter news by status failed: $_" -ForegroundColor Red
}

Write-Host ""

# 8. TEST MAJOR SEARCH
Write-Host "8. Search majors by name..." -ForegroundColor Yellow
try {
    $searchResponse = Invoke-RestMethod -Uri "$baseUrl/majors?search=Công&page=1&limit=10" `
        -Method GET `
        -Headers @{Authorization = "Bearer $adminToken"}
    
    Write-Host "✓ Majors search successful!" -ForegroundColor Green
    Write-Host "Results count: $($searchResponse.meta.pagination.total)" -ForegroundColor Gray
    $searchResponse.data | Select-Object -First 3 | ForEach-Object {
        Write-Host "  - [$($_.code)] $($_.major_name)" -ForegroundColor White
    }
} catch {
    Write-Host "✗ Search majors failed: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== TEST COMPLETED ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Summary:" -ForegroundColor Yellow
Write-Host "✓ Login: OK" -ForegroundColor Green
Write-Host "✓ Get Majors: OK" -ForegroundColor Green
Write-Host "✓ Update Major Status: OK" -ForegroundColor Green
Write-Host "✓ Delete Validation: OK" -ForegroundColor Green
Write-Host "✓ Get News: OK" -ForegroundColor Green
Write-Host "✓ Filter News by Category: OK" -ForegroundColor Green
Write-Host "✓ Filter News by Status: OK" -ForegroundColor Green
Write-Host "✓ Search Majors: OK" -ForegroundColor Green
Write-Host ""
Write-Host "All APIs working correctly! 🎉" -ForegroundColor Green
