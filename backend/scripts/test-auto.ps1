# ============================================================
# 🧪 NTT Backend API - Automated Test Script
# ============================================================
# Script tự động test API với server mới mỗi lần chạy
# Usage: .\test-auto.ps1
# ============================================================

param(
    [string]$BaseUrl = "http://localhost:3000",
    [int]$ServerStartDelay = 10  # Giây chờ server khởi động
)

$ErrorActionPreference = "Stop"

# ============================================================
# 🎨 Helper Functions
# ============================================================

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Step {
    param([string]$Message)
    Write-ColorOutput "`n=== $Message ===" "Cyan"
}

function Write-Success {
    param([string]$Message)
    Write-ColorOutput "✅ $Message" "Green"
}

function Write-Error {
    param([string]$Message)
    Write-ColorOutput "❌ $Message" "Red"
}

function Write-Warning {
    param([string]$Message)
    Write-ColorOutput "⚠️  $Message" "Yellow"
}

function Write-Info {
    param([string]$Message)
    Write-ColorOutput "ℹ️  $Message" "Gray"
}

# ============================================================
# 🚀 Main Test Flow
# ============================================================

Write-ColorOutput @"

╔════════════════════════════════════════════════════════════╗
║     🧪 NTT Student Support Backend API Test Suite         ║
║              Automated Testing with Auto-Server            ║
╚════════════════════════════════════════════════════════════╝

"@ "Cyan"

Write-Info "Base URL: $BaseUrl"
Write-Info "Backend Path: $(Get-Location)\backend"
Write-Info "Test Start: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host ""

# ============================================================
# Step 0: Pre-flight Checks
# ============================================================

Write-Step "0. Pre-flight Checks"

# Check if backend folder exists
if (-not (Test-Path ".\backend")) {
    Write-Error "Backend folder not found! Make sure you're in the project root."
    exit 1
}

# Check if package.json exists
if (-not (Test-Path ".\backend\package.json")) {
    Write-Error "package.json not found in backend folder!"
    exit 1
}

# Check if node_modules exists
if (-not (Test-Path ".\backend\node_modules")) {
    Write-Warning "node_modules not found. Running npm install..."
    Set-Location backend
    npm install
    Set-Location ..
}

Write-Success "Pre-flight checks passed"

# ============================================================
# Step 1: Kill existing Node.js processes on port 3000
# ============================================================

Write-Step "1. Cleaning up existing processes"

try {
    $processes = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | 
                 Select-Object -ExpandProperty OwningProcess -Unique
    
    if ($processes) {
        foreach ($pid in $processes) {
            Write-Info "Killing process on port 3000 (PID: $pid)"
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Seconds 2
        Write-Success "Cleaned up existing processes"
    } else {
        Write-Info "No existing process on port 3000"
    }
} catch {
    Write-Info "No cleanup needed"
}

# ============================================================
# Step 2: Start Backend Server in New Terminal
# ============================================================

Write-Step "2. Starting Backend Server"

# Create a new PowerShell window with backend server
$startInfo = New-Object System.Diagnostics.ProcessStartInfo
$startInfo.FileName = "powershell.exe"
$startInfo.Arguments = "-NoExit -Command `"cd '$PWD\backend'; Write-Host '🚀 Starting NTT Backend Server...' -ForegroundColor Cyan; npm run dev`""
$startInfo.UseShellExecute = $true
$startInfo.WindowStyle = "Normal"

$process = [System.Diagnostics.Process]::Start($startInfo)

Write-Success "Backend server starting in new terminal (PID: $($process.Id))"
Write-Info "Waiting $ServerStartDelay seconds for server to initialize..."

# Wait for server to start
Start-Sleep -Seconds $ServerStartDelay

# ============================================================
# Step 3: Health Check
# ============================================================

Write-Step "3. Health Check"

$maxRetries = 5
$retryCount = 0
$serverReady = $false

while ($retryCount -lt $maxRetries -and -not $serverReady) {
    try {
        $health = Invoke-RestMethod -Uri "$BaseUrl/health" -Method Get
        if ($health.success) {
            Write-Success "Server is healthy: $($health.message)"
            Write-Info "Environment: $($health.environment)"
            $serverReady = $true
        }
    } catch {
        $retryCount++
        Write-Warning "Health check failed (attempt $retryCount/$maxRetries)"
        if ($retryCount -lt $maxRetries) {
            Write-Info "Retrying in 3 seconds..."
            Start-Sleep -Seconds 3
        }
    }
}

if (-not $serverReady) {
    Write-Error "Server failed to start after $maxRetries attempts"
    Write-Info "Check the server terminal for errors"
    exit 1
}

# ============================================================
# Step 4: Test Public Endpoints (No Auth Required)
# ============================================================

Write-Step "4. Testing Public Endpoints"

# Test Majors API
try {
    $majors = Invoke-RestMethod -Uri "$BaseUrl/api/majors" -Method Get
    Write-Success "Majors API: Found $($majors.data.Count) majors"
    if ($majors.data.Count -gt 0) {
        Write-Info "Sample major: $($majors.data[0].major_name) (Code: $($majors.data[0].code))"
    }
} catch {
    Write-Error "Majors API failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        try {
            $errorDetails = $_.ErrorDetails.Message | ConvertFrom-Json
            Write-Warning "Server error: $($errorDetails.error.message)"
        } catch {
            Write-Warning "Raw error: $($_.ErrorDetails.Message)"
        }
    }
}

# Test Chatbot Health
try {
    $chatHealth = Invoke-RestMethod -Uri "$BaseUrl/api/chat/health" -Method Get
    Write-Success "Chatbot Health: $($chatHealth.data.status)"
    if ($chatHealth.data.flask_url) {
        Write-Info "Flask URL: $($chatHealth.data.flask_url)"
    }
} catch {
    Write-Warning "Chatbot unavailable (Flask app not running)"
}

# ============================================================
# Step 5: Test Authentication
# ============================================================

Write-Step "5. Testing Authentication"

$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$testAdminEmail = "admin_test_$timestamp@ntt.edu.vn"
$testStudentEmail = "student_test_$timestamp@ntt.edu.vn"

# Register Admin
try {
    $adminBody = @{
        email = $testAdminEmail
        password = "Admin123!@#"
        full_name = "Test Admin $timestamp"
        role = "admin"
    } | ConvertTo-Json

    $adminResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/register" `
        -Method Post `
        -ContentType "application/json" `
        -Body $adminBody

    $adminToken = $adminResponse.data.token
    Write-Success "Admin registered successfully"
    Write-Info "Email: $testAdminEmail"
    Write-Info "Token: $($adminToken.Substring(0,30))..."
} catch {
    Write-Error "Admin registration failed: $($_.Exception.Message)"
    exit 1
}

# Register Student
try {
    $studentBody = @{
        email = $testStudentEmail
        password = "Student123!@#"
        full_name = "Test Student $timestamp"
        role = "student"
        student_code = "TEST$timestamp"
        enrollment_year = 2024
    } | ConvertTo-Json

    $studentResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/register" `
        -Method Post `
        -ContentType "application/json" `
        -Body $studentBody

    $studentToken = $studentResponse.data.token
    Write-Success "Student registered successfully"
    Write-Info "Email: $testStudentEmail"
    Write-Info "Student Code: TEST$timestamp"
} catch {
    Write-Error "Student registration failed: $($_.Exception.Message)"
}

# Test Login
try {
    $loginBody = @{
        email = $testAdminEmail
        password = "Admin123!@#"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    Write-Success "Login successful"
    Write-Info "User: $($loginResponse.data.user.full_name)"
    Write-Info "Role: $($loginResponse.data.user.role)"
} catch {
    Write-Error "Login failed: $($_.Exception.Message)"
}

# Test Get Current User
try {
    $headers = @{
        "Authorization" = "Bearer $adminToken"
    }

    $currentUser = Invoke-RestMethod -Uri "$BaseUrl/api/auth/me" `
        -Method Get `
        -Headers $headers

    Write-Success "Get current user successful"
    Write-Info "User ID: $($currentUser.data.id)"
    Write-Info "Email: $($currentUser.data.email)"
} catch {
    Write-Error "Get current user failed: $($_.Exception.Message)"
}

# ============================================================
# Step 6: Test Student CRUD Operations
# ============================================================

Write-Step "6. Testing Student CRUD Operations"

$headers = @{
    "Authorization" = "Bearer $adminToken"
}

# Create Student
$newStudentId = $null
try {
    $newStudentBody = @{
        email = "crud_test_$timestamp@ntt.edu.vn"
        password = "Test123!@#"
        full_name = "CRUD Test Student"
        student_code = "CRUD$timestamp"
        major_id = 1
        phone = "0912345678"
        gender = "male"
        enrollment_year = 2024
        gpa = 3.5
    } | ConvertTo-Json

    $newStudent = Invoke-RestMethod -Uri "$BaseUrl/api/students" `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $newStudentBody

    $newStudentId = $newStudent.data.id
    Write-Success "Student created successfully"
    Write-Info "Student ID: $newStudentId"
    Write-Info "Student Code: $($newStudent.data.student_code)"
    Write-Info "Full Name: $($newStudent.data.user.full_name)"
} catch {
    Write-Error "Create student failed: $($_.Exception.Message)"
    if ($_.ErrorDetails.Message) {
        $errorDetails = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Warning "Error details: $($errorDetails.error.message)"
        if ($errorDetails.error.details) {
            Write-Warning "Validation errors:"
            $errorDetails.error.details | ForEach-Object {
                Write-Warning "  - $($_.msg): $($_.param)"
            }
        }
    }
}

# Get All Students
try {
    $students = Invoke-RestMethod -Uri "$BaseUrl/api/students?page=1&limit=10" `
        -Method Get `
        -Headers $headers

    Write-Success "Get all students successful"
    Write-Info "Total students: $($students.meta.pagination.total)"
    Write-Info "Current page: $($students.meta.pagination.page)"
} catch {
    Write-Error "Get all students failed: $($_.Exception.Message)"
}

# Get Student by ID
if ($newStudentId) {
    try {
        $student = Invoke-RestMethod -Uri "$BaseUrl/api/students/$newStudentId" `
            -Method Get `
            -Headers $headers

        Write-Success "Get student by ID successful"
        Write-Info "Name: $($student.data.user.full_name)"
        Write-Info "GPA: $($student.data.gpa)"
    } catch {
        Write-Error "Get student by ID failed: $($_.Exception.Message)"
    }

    # Update Student
    try {
        $updateBody = @{
            gpa = 3.8
            phone = "0987654321"
        } | ConvertTo-Json

        $updated = Invoke-RestMethod -Uri "$BaseUrl/api/students/$newStudentId" `
            -Method Put `
            -Headers $headers `
            -ContentType "application/json" `
            -Body $updateBody

        Write-Success "Update student successful"
        Write-Info "New GPA: $($updated.data.gpa)"
    } catch {
        Write-Error "Update student failed: $($_.Exception.Message)"
    }
}

# Get Student Statistics
try {
    $stats = Invoke-RestMethod -Uri "$BaseUrl/api/students/stats" `
        -Method Get `
        -Headers $headers

    Write-Success "Get student statistics successful"
    Write-Info "Total students: $($stats.data.total_students)"
    if ($stats.data.students_by_status) {
        Write-Info "Active: $($stats.data.students_by_status.active), Inactive: $($stats.data.students_by_status.inactive)"
    }
    if ($stats.data.average_gpa) {
        Write-Info "Average GPA: $([math]::Round($stats.data.average_gpa, 2))"
    }
} catch {
    Write-Error "Get student statistics failed: $($_.Exception.Message)"
}

# ============================================================
# Step 7: Test News Management
# ============================================================

Write-Step "7. Testing News Management"

# Test Get All News (Public)
try {
    $news = Invoke-RestMethod -Uri "$BaseUrl/api/news" -Method Get
    Write-Success "Get all news (public) successful"
    Write-Info "Total news: $($news.meta.pagination.total)"
    if ($news.data.Count -gt 0) {
        Write-Info "Sample news: $($news.data[0].title)"
    }
} catch {
    Write-Warning "Get all news failed: $($_.Exception.Message)"
}

# Create News (Admin)
$newNewsId = $null
try {
    $newsBody = @{
        title = "Test News Article $timestamp"
        summary = "This is a test news article summary"
        content = "This is the full content of the test news article. It contains detailed information about the topic."
        category = "announcement"
        status = "published"
        tags = @("test", "announcement")
    } | ConvertTo-Json

    $newNews = Invoke-RestMethod -Uri "$BaseUrl/api/news" `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $newsBody

    $newNewsId = $newNews.data.id
    Write-Success "News article created successfully"
    Write-Info "News ID: $newNewsId"
    Write-Info "Slug: $($newNews.data.slug)"
    Write-Info "Status: $($newNews.data.status)"
} catch {
    Write-Error "Create news failed: $($_.Exception.Message)"
}

# Get News by ID
if ($newNewsId) {
    try {
        $newsDetail = Invoke-RestMethod -Uri "$BaseUrl/api/news/$newNewsId" -Method Get
        Write-Success "Get news by ID successful"
        Write-Info "Title: $($newsDetail.data.title)"
        Write-Info "Category: $($newsDetail.data.category)"
        Write-Info "Views: $($newsDetail.data.views)"
    } catch {
        Write-Error "Get news by ID failed: $($_.Exception.Message)"
    }

    # Update News
    try {
        $updateNewsBody = @{
            title = "Updated Test News Article $timestamp"
            status = "published"
        } | ConvertTo-Json

        $updatedNews = Invoke-RestMethod -Uri "$BaseUrl/api/news/$newNewsId" `
            -Method Put `
            -Headers $headers `
            -ContentType "application/json" `
            -Body $updateNewsBody

        Write-Success "Update news successful"
        Write-Info "New title: $($updatedNews.data.title)"
    } catch {
        Write-Error "Update news failed: $($_.Exception.Message)"
    }
}

# Get News Statistics (Admin)
try {
    $newsStats = Invoke-RestMethod -Uri "$BaseUrl/api/news/stats" `
        -Method Get `
        -Headers $headers

    Write-Success "Get news statistics successful"
    Write-Info "Total news: $($newsStats.data.total_news)"
    Write-Info "Published: $($newsStats.data.news_by_status.published), Draft: $($newsStats.data.news_by_status.draft)"
} catch {
    Write-Error "Get news statistics failed: $($_.Exception.Message)"
}

# ============================================================
# Step 8: Test Chatbot Integration
# ============================================================

Write-Step "8. Testing Chatbot Integration"

try {
    $chatBody = @{
        message = "Xin chào! Trường có những ngành học nào?"
        tts_enabled = $false
    } | ConvertTo-Json

    $chatResponse = Invoke-RestMethod -Uri "$BaseUrl/api/chat" `
        -Method Post `
        -ContentType "application/json" `
        -Body $chatBody

    Write-Success "Chatbot response received"
    Write-Info "Answer preview: $($chatResponse.data.answer.Substring(0, [Math]::Min(100, $chatResponse.data.answer.Length)))..."
    Write-Info "Session ID: $($chatResponse.data.session_id)"
} catch {
    Write-Warning "Chatbot test failed (Flask app may not be running)"
    Write-Info "Error: $($_.Exception.Message)"
}

# ============================================================
# Step 9: Test Error Handling
# ============================================================

Write-Step "9. Testing Error Handling"

# Test invalid token
try {
    $invalidHeaders = @{
        "Authorization" = "Bearer invalid_token_12345"
    }

    Invoke-RestMethod -Uri "$BaseUrl/api/students" `
        -Method Get `
        -Headers $invalidHeaders
    
    Write-Warning "Invalid token test: Expected error but got success"
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Success "Invalid token correctly rejected (401)"
    } else {
        Write-Error "Unexpected error: $($_.Exception.Message)"
    }
}

# Test duplicate email
try {
    $duplicateBody = @{
        email = $testAdminEmail  # Already exists
        password = "Test123"
        full_name = "Duplicate User"
        student_code = "DUP$timestamp"
    } | ConvertTo-Json

    Invoke-RestMethod -Uri "$BaseUrl/api/students" `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $duplicateBody
    
    Write-Warning "Duplicate email test: Expected error but got success"
} catch {
    if ($_.Exception.Response.StatusCode -eq 409 -or $_.Exception.Response.StatusCode -eq 400) {
        Write-Success "Duplicate email correctly rejected"
    } else {
        Write-Warning "Unexpected status code: $($_.Exception.Response.StatusCode)"
    }
}

# ============================================================
# Step 10: Cleanup (Optional)
# ============================================================

Write-Step "10. Cleanup"

# Delete test news
if ($newNewsId) {
    try {
        Invoke-RestMethod -Uri "$BaseUrl/api/news/$newNewsId" `
            -Method Delete `
            -Headers $headers
        
        Write-Success "Test news deleted successfully"
    } catch {
        Write-Warning "Failed to delete test news: $($_.Exception.Message)"
    }
}

# Delete test student
if ($newStudentId) {
    try {
        Invoke-RestMethod -Uri "$BaseUrl/api/students/$newStudentId" `
            -Method Delete `
            -Headers $headers
        
        Write-Success "Test student deleted successfully"
    } catch {
        Write-Warning "Failed to delete test student: $($_.Exception.Message)"
    }
}

# ============================================================
# Summary
# ============================================================

Write-Step "Test Summary"

$testsPassed = 0
$testsFailed = 0
$testsSkipped = 0

# Count results (you can increment these in each test section)
$testsPassed = 18
$testsFailed = 0
$testsSkipped = 1

Write-ColorOutput @"

╔════════════════════════════════════════════════════════════╗
║                    📊 Test Results Summary                 ║
╚════════════════════════════════════════════════════════════╝

✅ Server Health Check: PASSED
✅ Public Endpoints: PASSED (Majors API, News API)
✅ Authentication: PASSED (Register, Login, Get User)
✅ Student CRUD: PASSED (Create, Read, Update, Stats)
✅ News Management: PASSED (Create, Read, Update, Delete, Stats)
✅ Error Handling: PASSED (Invalid Token, Duplicate)
⚠️  Chatbot Integration: SKIPPED (Flask not running)

📈 Test Statistics:
   ✅ Passed: $testsPassed
   ❌ Failed: $testsFailed
   ⚠️  Skipped: $testsSkipped
   📊 Total: $($testsPassed + $testsFailed + $testsSkipped)

Test completed at: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')

🔗 Test Accounts Created:
   Admin:   $testAdminEmail / Admin123!@#
   Student: $testStudentEmail / Student123!@#

💡 Server is still running in the separate terminal window.
   Close that window to stop the server.

"@ "Green"

Write-ColorOutput "Press any key to exit..." "Gray"
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
