# Quick batch operations test
# Run this AFTER server is already started

$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost:3000/api"

Write-Host "`n=== BATCH OPERATIONS QUICK TEST ===" -ForegroundColor Cyan

# Login
$loginBody = @{ email = "testadmin@ntt.edu.vn"; password = "Admin@12345" } | ConvertTo-Json
$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.data.token
Write-Host "✅ Logged in" -ForegroundColor Green

# Get students
$studentsResponse = Invoke-RestMethod -Uri "$baseUrl/students?limit=5" -Method GET -Headers @{ Authorization = "Bearer $token" }
$id1 = $studentsResponse.data[0].id
$id2 = $studentsResponse.data[1].id
Write-Host "✅ Got students: $id1, $id2" -ForegroundColor Green

# TEST 1: Batch update
Write-Host "`nTEST 1: Batch Update..." -ForegroundColor Yellow
$updateBody = @{ student_ids = @($id1, $id2); updates = @{ status = "inactive" } } | ConvertTo-Json
try {
    $updateResp = Invoke-RestMethod -Uri "$baseUrl/students/batch" -Method PATCH -Headers @{ Authorization = "Bearer $token" } -Body $updateBody -ContentType "application/json"
    if ($updateResp.success -and $updateResp.data.updated_count -eq 2) {
        Write-Host "✅ Test 1 PASSED: Updated $($updateResp.data.updated_count) students" -ForegroundColor Green
    } else {
        Write-Host "❌ Test 1 FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Test 1 FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# TEST 2: Verify in database
Write-Host "`nTEST 2: Verify Update..." -ForegroundColor Yellow
Start-Sleep -Milliseconds 300
$verify1 = Invoke-RestMethod -Uri "$baseUrl/students/$id1" -Method GET -Headers @{ Authorization = "Bearer $token" }
if ($verify1.data.status -eq "inactive") {
    Write-Host "✅ Test 2 PASSED: Status updated in database" -ForegroundColor Green
} else {
    Write-Host "❌ Test 2 FAILED: Expected=inactive, Got=$($verify1.data.status)" -ForegroundColor Red
}

# TEST 3: Create test student for deletion
Write-Host "`nTEST 3: Create & Delete..." -ForegroundColor Yellow
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$createBody = @{
    email = "del_$ts@test.com"
    password = "Test@123"
    full_name = "Delete Test"
    student_code = "DEL$ts"
} | ConvertTo-Json
$createResp = Invoke-RestMethod -Uri "$baseUrl/students" -Method POST -Headers @{ Authorization = "Bearer $token" } -Body $createBody -ContentType "application/json"
$delId = $createResp.data.id
Write-Host "   Created student ID=$delId" -ForegroundColor Gray

# TEST 4: Batch delete
$deleteBody = @{ student_ids = @($delId) } | ConvertTo-Json
try {
    $deleteResp = Invoke-RestMethod -Uri "$baseUrl/students/batch" -Method DELETE -Headers @{ Authorization = "Bearer $token" } -Body $deleteBody -ContentType "application/json"
    if ($deleteResp.success -and $deleteResp.data.deleted_students -eq 1) {
        Write-Host "✅ Test 3 PASSED: Deleted $($deleteResp.data.deleted_students) student(s)" -ForegroundColor Green
    } else {
        Write-Host "❌ Test 3 FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Test 3 FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# TEST 5: Invalid ID error handling
Write-Host "`nTEST 4: Error Handling..." -ForegroundColor Yellow
$invalidBody = @{ student_ids = @(999999); updates = @{ status = "active" } } | ConvertTo-Json
try {
    $invalidResp = Invoke-RestMethod -Uri "$baseUrl/students/batch" -Method PATCH -Headers @{ Authorization = "Bearer $token" } -Body $invalidBody -ContentType "application/json" -ErrorAction Stop
    Write-Host "❌ Test 4 FAILED: Should reject invalid ID" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 404) {
        Write-Host "✅ Test 4 PASSED: Correctly rejected invalid ID (404)" -ForegroundColor Green
    } else {
        Write-Host "❌ Test 4 FAILED: Wrong error code" -ForegroundColor Red
    }
}

# Restore students
Write-Host "`nCLEANUP: Restoring..." -ForegroundColor Yellow
$restoreBody = @{ student_ids = @($id1, $id2); updates = @{ status = "active" } } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/students/batch" -Method PATCH -Headers @{ Authorization = "Bearer $token" } -Body $restoreBody -ContentType "application/json" | Out-Null
Write-Host "✅ Restored to active" -ForegroundColor Green

Write-Host "`n=== BATCH OPERATIONS TEST COMPLETE ===" -ForegroundColor Cyan
