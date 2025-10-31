# ============================================================
# AUTOMATED TEST SCRIPT - Chatbot Improvements Phase 6
# ============================================================
# File: tests/test_improvements.ps1
# Purpose: Quick automated testing of security & analytics
# Usage: .\tests\test_improvements.ps1
# ============================================================

Write-Host "`n" -NoNewline
Write-Host "╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                          ║" -ForegroundColor Cyan
Write-Host "║      🧪 CHATBOT IMPROVEMENTS TEST SUITE - PHASE 6       ║" -ForegroundColor Cyan
Write-Host "║                                                          ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$testResults = @()
$passCount = 0
$failCount = 0

# ============================================================
# Helper Functions
# ============================================================

function Test-Module {
    param($TestName, $ScriptBlock)
    
    Write-Host "Testing: $TestName..." -NoNewline
    
    try {
        $result = & $ScriptBlock
        if ($result) {
            Write-Host " ✅ PASS" -ForegroundColor Green
            $script:passCount++
            return @{Name=$TestName; Status="PASS"; Message="OK"}
        } else {
            Write-Host " ❌ FAIL" -ForegroundColor Red
            $script:failCount++
            return @{Name=$TestName; Status="FAIL"; Message="Test returned false"}
        }
    } catch {
        Write-Host " ❌ FAIL" -ForegroundColor Red
        $script:failCount++
        return @{Name=$TestName; Status="FAIL"; Message=$_.Exception.Message}
    }
}

# ============================================================
# TEST 1: Python Dependencies
# ============================================================

$test1 = Test-Module "Dependencies (flask-limiter, bleach, sentry-sdk)" {
    $output = python -c "import flask_limiter, bleach, sentry_sdk; print('OK')" 2>&1
    return ($output -match "OK")
}
$testResults += $test1

# ============================================================
# TEST 2: Validation Module
# ============================================================

$test2 = Test-Module "Validation Module (XSS protection, sanitization)" {
    $output = python utils/validation.py 2>&1
    return ($output -match "All validation tests passed")
}
$testResults += $test2

# ============================================================
# TEST 3: Analytics Module
# ============================================================

$test3 = Test-Module "Analytics Module (event tracking)" {
    # Run test
    python utils/analytics.py test 2>&1 | Out-Null
    
    # Check if analytics file created
    return (Test-Path data/analytics.json)
}
$testResults += $test3

# ============================================================
# TEST 4: Analytics Dashboard
# ============================================================

$test4 = Test-Module "Analytics Dashboard (reporting)" {
    $output = python utils/analytics.py report 1 2>&1
    return ($output -match "ANALYTICS REPORT")
}
$testResults += $test4

# ============================================================
# TEST 5: Server Startup
# ============================================================

Write-Host "Testing: Server Startup (Flask app)..." -NoNewline

# Start server in background
$serverJob = Start-Job -ScriptBlock { 
    Set-Location $using:PWD
    python app.py 2>&1
}

# Wait for startup
Start-Sleep -Seconds 8

# Check if server is running
try {
    $response = Invoke-WebRequest -Uri http://localhost:5000 -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host " ✅ PASS" -ForegroundColor Green
    $passCount++
    $testResults += @{Name="Server Startup"; Status="PASS"; Message="Server running on port 5000"}
    $serverRunning = $true
} catch {
    Write-Host " ❌ FAIL" -ForegroundColor Red
    $failCount++
    $testResults += @{Name="Server Startup"; Status="FAIL"; Message=$_.Exception.Message}
    $serverRunning = $false
}

# ============================================================
# TEST 6: API Endpoint (if server running)
# ============================================================

if ($serverRunning) {
    Write-Host "Testing: API Endpoint (/api/chat)..." -NoNewline
    
    try {
        $body = @{message="test message"} | ConvertTo-Json
        $response = Invoke-RestMethod -Uri http://localhost:5000/api/chat `
            -Method POST `
            -ContentType "application/json" `
            -Body $body `
            -TimeoutSec 10 `
            -ErrorAction Stop
        
        if ($response.answer) {
            Write-Host " ✅ PASS" -ForegroundColor Green
            $passCount++
            $testResults += @{Name="API Endpoint"; Status="PASS"; Message="Chat API responding"}
        } else {
            Write-Host " ❌ FAIL" -ForegroundColor Red
            $failCount++
            $testResults += @{Name="API Endpoint"; Status="FAIL"; Message="No answer in response"}
        }
    } catch {
        Write-Host " ❌ FAIL" -ForegroundColor Red
        $failCount++
        $testResults += @{Name="API Endpoint"; Status="FAIL"; Message=$_.Exception.Message}
    }
    
    # ============================================================
    # TEST 7: Input Sanitization (XSS)
    # ============================================================
    
    Write-Host "Testing: Input Sanitization (XSS protection)..." -NoNewline
    
    try {
        $body = @{message="<script>alert('xss')</script>Hello World"} | ConvertTo-Json
        $response = Invoke-RestMethod -Uri http://localhost:5000/api/chat `
            -Method POST `
            -ContentType "application/json" `
            -Body $body `
            -TimeoutSec 10 `
            -ErrorAction Stop
        
        # Check if script tag was removed
        if ($response.answer -notmatch "<script>" -and $response.answer -match "Hello") {
            Write-Host " ✅ PASS" -ForegroundColor Green
            $passCount++
            $testResults += @{Name="XSS Protection"; Status="PASS"; Message="Script tags removed"}
        } else {
            Write-Host " ❌ FAIL" -ForegroundColor Red
            $failCount++
            $testResults += @{Name="XSS Protection"; Status="FAIL"; Message="Script tags not removed"}
        }
    } catch {
        Write-Host " ❌ FAIL" -ForegroundColor Red
        $failCount++
        $testResults += @{Name="XSS Protection"; Status="FAIL"; Message=$_.Exception.Message}
    }
    
    # ============================================================
    # TEST 8: Analytics Tracking (real request)
    # ============================================================
    
    Write-Host "Testing: Analytics Tracking (event logging)..." -NoNewline
    
    try {
        # Count events before
        $beforeCount = 0
        if (Test-Path data/analytics.json) {
            $events = Get-Content data/analytics.json | ConvertFrom-Json
            $beforeCount = $events.Count
        }
        
        # Send request
        $body = @{message="analytics test"} | ConvertTo-Json
        Invoke-RestMethod -Uri http://localhost:5000/api/chat `
            -Method POST `
            -ContentType "application/json" `
            -Body $body `
            -TimeoutSec 10 `
            -ErrorAction Stop | Out-Null
        
        # Wait for file write
        Start-Sleep -Seconds 2
        
        # Count events after
        if (Test-Path data/analytics.json) {
            $events = Get-Content data/analytics.json | ConvertFrom-Json
            $afterCount = $events.Count
            
            if ($afterCount -gt $beforeCount) {
                Write-Host " ✅ PASS" -ForegroundColor Green
                $passCount++
                $testResults += @{Name="Analytics Tracking"; Status="PASS"; Message="Events logged (+$($afterCount - $beforeCount))"}
            } else {
                Write-Host " ❌ FAIL" -ForegroundColor Red
                $failCount++
                $testResults += @{Name="Analytics Tracking"; Status="FAIL"; Message="No new events"}
            }
        } else {
            Write-Host " ❌ FAIL" -ForegroundColor Red
            $failCount++
            $testResults += @{Name="Analytics Tracking"; Status="FAIL"; Message="Analytics file not found"}
        }
    } catch {
        Write-Host " ❌ FAIL" -ForegroundColor Red
        $failCount++
        $testResults += @{Name="Analytics Tracking"; Status="FAIL"; Message=$_.Exception.Message}
    }
}

# ============================================================
# Cleanup: Stop server
# ============================================================

if ($serverJob) {
    Write-Host "`nCleaning up..." -NoNewline
    Stop-Job $serverJob -ErrorAction SilentlyContinue
    Remove-Job $serverJob -ErrorAction SilentlyContinue
    Write-Host " Done" -ForegroundColor Gray
}

# ============================================================
# TEST SUMMARY
# ============================================================

Write-Host "`n" -NoNewline
Write-Host "╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                     TEST SUMMARY                         ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$totalTests = $passCount + $failCount
$passRate = if ($totalTests -gt 0) { [math]::Round(($passCount / $totalTests) * 100, 1) } else { 0 }

Write-Host "Total Tests:  $totalTests" -ForegroundColor White
Write-Host "Passed:       " -NoNewline
Write-Host "$passCount" -ForegroundColor Green
Write-Host "Failed:       " -NoNewline
Write-Host "$failCount" -ForegroundColor Red
Write-Host "Pass Rate:    " -NoNewline
if ($passRate -ge 80) {
    Write-Host "$passRate%" -ForegroundColor Green
} elseif ($passRate -ge 50) {
    Write-Host "$passRate%" -ForegroundColor Yellow
} else {
    Write-Host "$passRate%" -ForegroundColor Red
}

Write-Host "`n📋 Detailed Results:`n" -ForegroundColor Cyan

foreach ($result in $testResults) {
    $status = if ($result.Status -eq "PASS") { "✅" } else { "❌" }
    $color = if ($result.Status -eq "PASS") { "Green" } else { "Red" }
    
    Write-Host "  $status " -NoNewline -ForegroundColor $color
    Write-Host "$($result.Name)" -NoNewline
    Write-Host " - $($result.Message)" -ForegroundColor Gray
}

# ============================================================
# RECOMMENDATIONS
# ============================================================

Write-Host "`n📝 Recommendations:`n" -ForegroundColor Cyan

if ($failCount -eq 0) {
    Write-Host "  🎉 All tests passed! Chatbot improvements are working correctly." -ForegroundColor Green
    Write-Host "  ➡️  Next steps:" -ForegroundColor Yellow
    Write-Host "     1. Commit changes to Git"
    Write-Host "     2. Deploy to staging environment"
    Write-Host "     3. Test with real users (5-10 people)"
    Write-Host "     4. Monitor analytics for 24h"
    Write-Host "     5. Proceed to Phase 2 (Caching + Auto-rescraping)"
} else {
    Write-Host "  ⚠️  Some tests failed. Please review errors above." -ForegroundColor Yellow
    Write-Host "  ➡️  Common fixes:" -ForegroundColor Yellow
    
    # Check failed tests
    $failedTests = $testResults | Where-Object { $_.Status -eq "FAIL" }
    
    foreach ($failed in $failedTests) {
        if ($failed.Name -match "Dependencies") {
            Write-Host "     - Install missing packages: pip install flask-limiter bleach sentry-sdk[flask]"
        }
        if ($failed.Name -match "Server") {
            Write-Host "     - Check if port 5000 is available: netstat -ano | findstr :5000"
            Write-Host "     - Review Flask logs for errors"
        }
        if ($failed.Name -match "Analytics") {
            Write-Host "     - Ensure data/ directory exists: New-Item -ItemType Directory -Path data"
            Write-Host "     - Check file permissions"
        }
    }
}

# ============================================================
# EXIT CODE
# ============================================================

Write-Host ""

if ($failCount -eq 0) {
    Write-Host "✅ TEST SUITE PASSED" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ TEST SUITE FAILED" -ForegroundColor Red
    exit 1
}
