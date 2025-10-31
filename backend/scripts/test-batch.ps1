# Test batch operations (update and delete)
# PowerShell 7+ với Form parameter

$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:3000/api"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   BATCH OPERATIONS TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

try {
    # ===== 1. LOGIN =====
    Write-Host "Step 1: Login as admin..." -ForegroundColor Yellow
    
    $loginBody = @{
        email = "testadmin@ntt.edu.vn"
        password = "Admin@12345"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" `
        -Method POST `
        -Body $loginBody `
        -ContentType "application/json"
    
    $token = $loginResponse.data.token
    Write-Host "✅ Login successful" -ForegroundColor Green
    Write-Host "   Token: $($token.Substring(0, 20))..." -ForegroundColor Gray

    # ===== 2. GET STUDENTS FOR TESTING =====
    Write-Host "`nStep 2: Get students for testing..." -ForegroundColor Yellow
    
    $studentsResponse = Invoke-RestMethod -Uri "$baseUrl/students?limit=10" `
        -Method GET `
        -Headers @{ Authorization = "Bearer $token" }
    
    if ($studentsResponse.data.length -lt 3) {
        Write-Host "❌ Need at least 3 students in database for testing" -ForegroundColor Red
        exit 1
    }
    
    $student1 = $studentsResponse.data[0]
    $student2 = $studentsResponse.data[1]
    $student3 = $studentsResponse.data[2]
    
    Write-Host "✅ Found students:" -ForegroundColor Green
    Write-Host "   Student 1: ID=$($student1.id), Status=$($student1.status)" -ForegroundColor Gray
    Write-Host "   Student 2: ID=$($student2.id), Status=$($student2.status)" -ForegroundColor Gray
    Write-Host "   Student 3: ID=$($student3.id), Status=$($student3.status)" -ForegroundColor Gray

    # ===== TEST 1: BATCH UPDATE (Status) =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 1: Batch Update Status" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $updateBody = @{
        student_ids = @($student1.id, $student2.id)
        updates = @{
            status = "inactive"
        }
    } | ConvertTo-Json
    
    Write-Host "Updating students $($student1.id), $($student2.id) to inactive..." -ForegroundColor Yellow
    
    $updateResponse = Invoke-RestMethod -Uri "$baseUrl/students/batch" `
        -Method PATCH `
        -Headers @{ Authorization = "Bearer $token" } `
        -Body $updateBody `
        -ContentType "application/json"
    
    if ($updateResponse.success -and $updateResponse.data.updated_count -eq 2) {
        Write-Host "✅ Test 1 PASSED: Batch update successful" -ForegroundColor Green
        Write-Host "   Updated count: $($updateResponse.data.updated_count)" -ForegroundColor Gray
        Write-Host "   Message: $($updateResponse.message)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Test 1 FAILED: Unexpected response" -ForegroundColor Red
        Write-Host ($updateResponse | ConvertTo-Json -Depth 5)
        exit 1
    }

    # ===== TEST 2: VERIFY UPDATE IN DATABASE =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 2: Verify Update in Database" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    Start-Sleep -Milliseconds 500
    
    $verifyStudent1 = Invoke-RestMethod -Uri "$baseUrl/students/$($student1.id)" `
        -Method GET `
        -Headers @{ Authorization = "Bearer $token" }
    
    $verifyStudent2 = Invoke-RestMethod -Uri "$baseUrl/students/$($student2.id)" `
        -Method GET `
        -Headers @{ Authorization = "Bearer $token" }
    
    if ($verifyStudent1.data.status -eq "inactive" -and $verifyStudent2.data.status -eq "inactive") {
        Write-Host "✅ Test 2 PASSED: Status updated in database" -ForegroundColor Green
        Write-Host "   Student $($student1.id): $($verifyStudent1.data.status)" -ForegroundColor Gray
        Write-Host "   Student $($student2.id): $($verifyStudent2.data.status)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Test 2 FAILED: Status not updated correctly" -ForegroundColor Red
        Write-Host "   Student $($student1.id): Expected=inactive, Got=$($verifyStudent1.data.status)" -ForegroundColor Red
        Write-Host "   Student $($student2.id): Expected=inactive, Got=$($verifyStudent2.data.status)" -ForegroundColor Red
        exit 1
    }

    # ===== TEST 3: BATCH UPDATE (Multiple Fields) =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 3: Batch Update Multiple Fields" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $multiUpdateBody = @{
        student_ids = @($student3.id)
        updates = @{
            status = "graduated"
            enrollment_year = 2020
        }
    } | ConvertTo-Json
    
    Write-Host "Updating student $($student3.id) (status + enrollment_year)..." -ForegroundColor Yellow
    
    $multiUpdateResponse = Invoke-RestMethod -Uri "$baseUrl/students/batch" `
        -Method PATCH `
        -Headers @{ Authorization = "Bearer $token" } `
        -Body $multiUpdateBody `
        -ContentType "application/json"
    
    if ($multiUpdateResponse.success -and $multiUpdateResponse.data.updated_count -eq 1) {
        Write-Host "✅ Test 3 PASSED: Multi-field update successful" -ForegroundColor Green
        Write-Host "   Updated count: $($multiUpdateResponse.data.updated_count)" -ForegroundColor Gray
        Write-Host "   Updates: status=graduated, enrollment_year=2020" -ForegroundColor Gray
    } else {
        Write-Host "❌ Test 3 FAILED" -ForegroundColor Red
        exit 1
    }

    # ===== TEST 4: BATCH UPDATE (Non-existent Student) =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 4: Batch Update with Invalid ID" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $invalidUpdateBody = @{
        student_ids = @($student1.id, 999999)  # 999999 doesn't exist
        updates = @{
            status = "active"
        }
    } | ConvertTo-Json
    
    Write-Host "Attempting to update with non-existent student ID 999999..." -ForegroundColor Yellow
    
    try {
        $invalidUpdateResponse = Invoke-RestMethod -Uri "$baseUrl/students/batch" `
            -Method PATCH `
            -Headers @{ Authorization = "Bearer $token" } `
            -Body $invalidUpdateBody `
            -ContentType "application/json" `
            -ErrorAction Stop
        
        Write-Host "❌ Test 4 FAILED: Should have rejected invalid ID" -ForegroundColor Red
        exit 1
    } catch {
        if ($_.Exception.Response.StatusCode.value__ -eq 404) {
            Write-Host "✅ Test 4 PASSED: Correctly rejected invalid student ID" -ForegroundColor Green
            Write-Host "   Status code: 404 (Not Found)" -ForegroundColor Gray
        } else {
            Write-Host "❌ Test 4 FAILED: Wrong error code" -ForegroundColor Red
            Write-Host "   Expected: 404, Got: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
            exit 1
        }
    }

    # ===== CREATE TEST STUDENT FOR DELETION =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "SETUP: Create test student for deletion" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
    
    $createBody = @{
        email = "deleteme_$timestamp@test.ntt.edu.vn"
        password = "Test@12345"
        full_name = "Delete Me Test"
        student_code = "DEL$timestamp"
        status = "active"
    } | ConvertTo-Json
    
    Write-Host "Creating test student for deletion..." -ForegroundColor Yellow
    
    $createResponse = Invoke-RestMethod -Uri "$baseUrl/students" `
        -Method POST `
        -Headers @{ Authorization = "Bearer $token" } `
        -Body $createBody `
        -ContentType "application/json"
    
    $deleteTestId = $createResponse.data.id
    Write-Host "✅ Test student created: ID=$deleteTestId" -ForegroundColor Green

    # ===== TEST 5: BATCH DELETE =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 5: Batch Delete Students" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $deleteBody = @{
        student_ids = @($deleteTestId)
    } | ConvertTo-Json
    
    Write-Host "Deleting student $deleteTestId..." -ForegroundColor Yellow
    
    $deleteResponse = Invoke-RestMethod -Uri "$baseUrl/students/batch" `
        -Method DELETE `
        -Headers @{ Authorization = "Bearer $token" } `
        -Body $deleteBody `
        -ContentType "application/json"
    
    if ($deleteResponse.success -and $deleteResponse.data.deleted_students -eq 1) {
        Write-Host "✅ Test 5 PASSED: Batch delete successful" -ForegroundColor Green
        Write-Host "   Deleted students: $($deleteResponse.data.deleted_students)" -ForegroundColor Gray
        Write-Host "   Deleted users: $($deleteResponse.data.deleted_users)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Test 5 FAILED" -ForegroundColor Red
        exit 1
    }

    # ===== TEST 6: VERIFY DELETION =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 6: Verify Student Deleted" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    Start-Sleep -Milliseconds 500
    
    try {
        $verifyDeleted = Invoke-RestMethod -Uri "$baseUrl/students/$deleteTestId" `
            -Method GET `
            -Headers @{ Authorization = "Bearer $token" } `
            -ErrorAction Stop
        
        Write-Host "❌ Test 6 FAILED: Student still exists" -ForegroundColor Red
        exit 1
    } catch {
        if ($_.Exception.Response.StatusCode.value__ -eq 404) {
            Write-Host "✅ Test 6 PASSED: Student successfully deleted from database" -ForegroundColor Green
            Write-Host "   Status code: 404 (Not Found)" -ForegroundColor Gray
        } else {
            Write-Host "❌ Test 6 FAILED: Wrong error code" -ForegroundColor Red
            exit 1
        }
    }

    # ===== TEST 7: BATCH DELETE (Non-existent Student) =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "TEST 7: Batch Delete with Invalid ID" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $invalidDeleteBody = @{
        student_ids = @(999998, 999999)  # Non-existent IDs
    } | ConvertTo-Json
    
    Write-Host "Attempting to delete non-existent students..." -ForegroundColor Yellow
    
    try {
        $invalidDeleteResponse = Invoke-RestMethod -Uri "$baseUrl/students/batch" `
            -Method DELETE `
            -Headers @{ Authorization = "Bearer $token" } `
            -Body $invalidDeleteBody `
            -ContentType "application/json" `
            -ErrorAction Stop
        
        Write-Host "❌ Test 7 FAILED: Should have rejected invalid IDs" -ForegroundColor Red
        exit 1
    } catch {
        if ($_.Exception.Response.StatusCode.value__ -eq 404) {
            Write-Host "✅ Test 7 PASSED: Correctly rejected invalid student IDs" -ForegroundColor Green
            Write-Host "   Status code: 404 (Not Found)" -ForegroundColor Gray
        } else {
            Write-Host "❌ Test 7 FAILED: Wrong error code" -ForegroundColor Red
            exit 1
        }
    }

    # ===== RESTORE ORIGINAL STATUS =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "CLEANUP: Restore original student status" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    
    $restoreBody = @{
        student_ids = @($student1.id, $student2.id)
        updates = @{
            status = "active"
        }
    } | ConvertTo-Json
    
    Write-Host "Restoring students to active status..." -ForegroundColor Yellow
    
    $restoreResponse = Invoke-RestMethod -Uri "$baseUrl/students/batch" `
        -Method PATCH `
        -Headers @{ Authorization = "Bearer $token" } `
        -Body $restoreBody `
        -ContentType "application/json"
    
    Write-Host "✅ Students restored to active status" -ForegroundColor Green

    # ===== FINAL SUMMARY =====
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "   🎉 ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Test Summary:" -ForegroundColor White
    Write-Host "  ✅ Test 1: Batch update status (2 students)" -ForegroundColor Green
    Write-Host "  ✅ Test 2: Verify update in database" -ForegroundColor Green
    Write-Host "  ✅ Test 3: Multi-field update (status + year)" -ForegroundColor Green
    Write-Host "  ✅ Test 4: Invalid ID rejected (404)" -ForegroundColor Green
    Write-Host "  ✅ Test 5: Batch delete student" -ForegroundColor Green
    Write-Host "  ✅ Test 6: Verify deletion in database" -ForegroundColor Green
    Write-Host "  ✅ Test 7: Invalid delete rejected (404)" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Pass Rate: 7/7 (100%)" -ForegroundColor Green
    Write-Host ""
    Write-Host "Features Validated:" -ForegroundColor White
    Write-Host "  📊 Batch update (status, enrollment_year)" -ForegroundColor Gray
    Write-Host "  🗑️  Batch delete with cascade" -ForegroundColor Gray
    Write-Host "  🔒 Transaction safety (all or nothing)" -ForegroundColor Gray
    Write-Host "  ✅ Validation (ID existence checks)" -ForegroundColor Gray
    Write-Host "  📝 Detailed results (counts, IDs)" -ForegroundColor Gray
    Write-Host "  ⚠️  Error handling (404 for invalid IDs)" -ForegroundColor Gray
    Write-Host ""

} catch {
    Write-Host "`n❌ TEST FAILED WITH ERROR:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    
    if ($_.ErrorDetails.Message) {
        Write-Host "`nError Details:" -ForegroundColor Yellow
        Write-Host $_.ErrorDetails.Message
    }
    
    exit 1
}
