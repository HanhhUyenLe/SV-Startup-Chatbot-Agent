# Debug Admin Login - Comprehensive Test Script
# Kiểm tra toàn bộ flow đăng nhập admin và tìm nguyên nhân lỗi 401

$BaseUrl = "http://localhost:3000"
$AdminEmail = "admin@ntt.edu.vn"
$AdminPassword = "admin123"

Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   DEBUG ADMIN LOGIN - NTT Student Support Platform   " -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan

# Step 1: Check server health
Write-Host "`n[STEP 1] Checking Backend Server Status..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BaseUrl/health" -ErrorAction Stop
    Write-Host "✅ Server is running" -ForegroundColor Green
    Write-Host "   Environment: $($health.environment)" -ForegroundColor Gray
    Write-Host "   Timestamp: $($health.timestamp)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Server not running on $BaseUrl" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "`n💡 Solution: Run 'npm run dev' in backend folder" -ForegroundColor Cyan
    exit 1
}

# Step 2: Check backend environment variables
Write-Host "`n[STEP 2] Checking Backend Environment Configuration..." -ForegroundColor Yellow
Write-Host "   Expected JWT_SECRET in backend/.env" -ForegroundColor Gray

$envFile = "e:\DATT\chatbot_ui\backend\.env"
if (Test-Path $envFile) {
    Write-Host "✅ .env file found" -ForegroundColor Green
    
    $envContent = Get-Content $envFile
    $jwtSecret = $envContent | Where-Object { $_ -match "^JWT_SECRET=" }
    $jwtExpires = $envContent | Where-Object { $_ -match "^JWT_EXPIRES_IN=" }
    
    if ($jwtSecret) {
        $secretValue = $jwtSecret -replace "JWT_SECRET=", ""
        Write-Host "✅ JWT_SECRET is set: $($secretValue.Substring(0, [Math]::Min(20, $secretValue.Length)))..." -ForegroundColor Green
    } else {
        Write-Host "❌ JWT_SECRET not found in .env" -ForegroundColor Red
        Write-Host "   This is likely the root cause!" -ForegroundColor Yellow
    }
    
    if ($jwtExpires) {
        Write-Host "✅ JWT_EXPIRES_IN is set: $($jwtExpires -replace 'JWT_EXPIRES_IN=', '')" -ForegroundColor Green
    } else {
        Write-Host "⚠️  JWT_EXPIRES_IN not set (will default to 7d)" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ .env file not found at: $envFile" -ForegroundColor Red
    Write-Host "   Copy from .env.example and configure!" -ForegroundColor Yellow
    exit 1
}

# Step 3: Attempt login with admin credentials
Write-Host "`n[STEP 3] Testing Admin Login..." -ForegroundColor Yellow

$loginBody = @{
    email = $AdminEmail
    password = $AdminPassword
} | ConvertTo-Json

Write-Host "   Credentials:" -ForegroundColor Gray
Write-Host "   Email: $AdminEmail" -ForegroundColor Gray
Write-Host "   Password: $AdminPassword" -ForegroundColor Gray

$token = $null
$loginSuccess = $false

try {
    $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody `
        -ErrorAction Stop

    Write-Host "✅ Login successful!" -ForegroundColor Green
    $loginSuccess = $true
    
    # Verify response structure
    Write-Host "`n   Response structure:" -ForegroundColor Gray
    Write-Host "   - success: $($loginResponse.success)" -ForegroundColor Gray
    Write-Host "   - message: $($loginResponse.message)" -ForegroundColor Gray
    
    if ($loginResponse.data) {
        Write-Host "   - data.user exists: $($null -ne $loginResponse.data.user)" -ForegroundColor Gray
        Write-Host "   - data.token exists: $($null -ne $loginResponse.data.token)" -ForegroundColor Gray
        
        if ($loginResponse.data.user) {
            Write-Host "     - user.id: $($loginResponse.data.user.id)" -ForegroundColor Gray
            Write-Host "     - user.email: $($loginResponse.data.user.email)" -ForegroundColor Gray
            Write-Host "     - user.role: $($loginResponse.data.user.role)" -ForegroundColor Gray
            Write-Host "     - user.status: $($loginResponse.data.user.status)" -ForegroundColor Gray
        }
        
        if ($loginResponse.data.token) {
            $token = $loginResponse.data.token
            Write-Host "     - token (first 20 chars): $($token.Substring(0, [Math]::Min(20, $token.Length)))..." -ForegroundColor Gray
            Write-Host "     - token length: $($token.Length) characters" -ForegroundColor Gray
        } else {
            Write-Host "❌ CRITICAL: Token is missing in response!" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ CRITICAL: data object is missing in response!" -ForegroundColor Red
    }
    
} catch {
    Write-Host "❌ Login failed" -ForegroundColor Red
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "   HTTP Status: $statusCode" -ForegroundColor Yellow
    
    if ($_.ErrorDetails.Message) {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "   Error Code: $($errorResponse.error.code)" -ForegroundColor Yellow
        Write-Host "   Error Message: $($errorResponse.error.message)" -ForegroundColor Yellow
        
        # Diagnose common errors
        if ($statusCode -eq 401) {
            Write-Host "`n💡 401 Unauthorized - Possible causes:" -ForegroundColor Cyan
            Write-Host "   1. Wrong email or password" -ForegroundColor Gray
            Write-Host "   2. Admin account doesn't exist in database" -ForegroundColor Gray
            Write-Host "   3. Password hash mismatch" -ForegroundColor Gray
            Write-Host "`n💡 Solution: Run 'node backend/scripts/create-admin.js'" -ForegroundColor Cyan
        } elseif ($statusCode -eq 403) {
            Write-Host "`n💡 403 Forbidden - Account is inactive" -ForegroundColor Cyan
            Write-Host "   Check user.status in database" -ForegroundColor Gray
        }
    }
    
    exit 1
}

# Step 4: Verify token structure (JWT decode without verification)
if ($token) {
    Write-Host "`n[STEP 4] Analyzing JWT Token..." -ForegroundColor Yellow
    
    try {
        # JWT has 3 parts: header.payload.signature
        $parts = $token.Split('.')
        
        if ($parts.Count -eq 3) {
            Write-Host "✅ Token has correct JWT structure (3 parts)" -ForegroundColor Green
            
            # Decode payload (base64url decode)
            $payload = $parts[1]
            # Add padding if needed
            while ($payload.Length % 4 -ne 0) {
                $payload += "="
            }
            # Replace URL-safe characters
            $payload = $payload.Replace('-', '+').Replace('_', '/')
            
            try {
                $decodedBytes = [System.Convert]::FromBase64String($payload)
                $decodedJson = [System.Text.Encoding]::UTF8.GetString($decodedBytes)
                $tokenData = $decodedJson | ConvertFrom-Json
                
                Write-Host "   Token payload:" -ForegroundColor Gray
                Write-Host "   - id: $($tokenData.id)" -ForegroundColor Gray
                Write-Host "   - email: $($tokenData.email)" -ForegroundColor Gray
                Write-Host "   - role: $($tokenData.role)" -ForegroundColor Gray
                Write-Host "   - iat (issued at): $($tokenData.iat) ($(Get-Date -UnixTimeSeconds $tokenData.iat))" -ForegroundColor Gray
                Write-Host "   - exp (expires): $($tokenData.exp) ($(Get-Date -UnixTimeSeconds $tokenData.exp))" -ForegroundColor Gray
                
                # Check if token is expired
                $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
                if ($tokenData.exp -lt $now) {
                    Write-Host "❌ Token is EXPIRED!" -ForegroundColor Red
                } else {
                    $remainingSeconds = $tokenData.exp - $now
                    $remainingDays = [Math]::Floor($remainingSeconds / 86400)
                    Write-Host "✅ Token is valid for $remainingDays days" -ForegroundColor Green
                }
            } catch {
                Write-Host "⚠️  Could not decode token payload" -ForegroundColor Yellow
            }
        } else {
            Write-Host "❌ Invalid JWT structure (expected 3 parts, got $($parts.Count))" -ForegroundColor Red
        }
    } catch {
        Write-Host "⚠️  Error analyzing token: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# Step 5: Test protected endpoint with token
if ($token) {
    Write-Host "`n[STEP 5] Testing Protected Endpoint (GET /api/auth/me)..." -ForegroundColor Yellow
    
    try {
        $meResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/me" `
            -Method Get `
            -Headers @{
                "Authorization" = "Bearer $token"
            } `
            -ErrorAction Stop
        
        Write-Host "✅ Protected endpoint accessible!" -ForegroundColor Green
        Write-Host "   User data retrieved:" -ForegroundColor Gray
        Write-Host "   - ID: $($meResponse.data.id)" -ForegroundColor Gray
        Write-Host "   - Email: $($meResponse.data.email)" -ForegroundColor Gray
        Write-Host "   - Role: $($meResponse.data.role)" -ForegroundColor Gray
        Write-Host "   - Status: $($meResponse.data.status)" -ForegroundColor Gray
        
    } catch {
        Write-Host "❌ Protected endpoint failed" -ForegroundColor Red
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "   HTTP Status: $statusCode" -ForegroundColor Yellow
        
        if ($_.ErrorDetails.Message) {
            $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
            Write-Host "   Error Code: $($errorResponse.error.code)" -ForegroundColor Yellow
            Write-Host "   Error Message: $($errorResponse.error.message)" -ForegroundColor Yellow
        }
        
        if ($statusCode -eq 401) {
            Write-Host "`n💡 Token verification failed - Possible causes:" -ForegroundColor Cyan
            Write-Host "   1. JWT_SECRET mismatch between sign and verify" -ForegroundColor Gray
            Write-Host "   2. Token format is incorrect" -ForegroundColor Gray
            Write-Host "   3. Token signature is invalid" -ForegroundColor Gray
        }
        
        exit 1
    }
}

# Step 6: Test admin-only endpoint
if ($token) {
    Write-Host "`n[STEP 6] Testing Admin-Only Endpoint (GET /api/admin/dashboard)..." -ForegroundColor Yellow
    
    try {
        $dashboardResponse = Invoke-RestMethod -Uri "$BaseUrl/api/admin/dashboard" `
            -Method Get `
            -Headers @{
                "Authorization" = "Bearer $token"
            } `
            -ErrorAction Stop
        
        Write-Host "✅ Admin dashboard accessible!" -ForegroundColor Green
        Write-Host "   Dashboard stats:" -ForegroundColor Gray
        Write-Host "   - Total Students: $($dashboardResponse.data.overview.total_students)" -ForegroundColor Gray
        Write-Host "   - Total News: $($dashboardResponse.data.overview.total_news)" -ForegroundColor Gray
        Write-Host "   - Total Users: $($dashboardResponse.data.overview.total_users)" -ForegroundColor Gray
        
    } catch {
        Write-Host "❌ Admin endpoint failed" -ForegroundColor Red
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "   HTTP Status: $statusCode" -ForegroundColor Yellow
        
        if ($_.ErrorDetails.Message) {
            $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
            Write-Host "   Error Code: $($errorResponse.error.code)" -ForegroundColor Yellow
            Write-Host "   Error Message: $($errorResponse.error.message)" -ForegroundColor Yellow
        }
        
        if ($statusCode -eq 403) {
            Write-Host "`n💡 403 Forbidden - User is not admin" -ForegroundColor Cyan
            Write-Host "   Check user.role in database" -ForegroundColor Gray
        }
        
        exit 1
    }
}

# Step 7: Summary and localStorage simulation
Write-Host "`n[STEP 7] Frontend Integration Check..." -ForegroundColor Yellow

if ($token) {
    Write-Host "✅ Backend authentication is working correctly!" -ForegroundColor Green
    Write-Host "`nFrontend should:" -ForegroundColor Cyan
    Write-Host "   1. Store token in localStorage['ntt_auth_token']" -ForegroundColor Gray
    Write-Host "      Value: $($token.Substring(0, [Math]::Min(30, $token.Length)))..." -ForegroundColor Gray
    Write-Host "   2. Store user in localStorage['current_user']" -ForegroundColor Gray
    Write-Host "   3. Calculate expiry and store in localStorage['ntt_token_expiry']" -ForegroundColor Gray
    Write-Host "   4. authInterceptor should attach: Authorization: Bearer <token>" -ForegroundColor Gray
    
    Write-Host "`n📋 To test in browser console:" -ForegroundColor Yellow
    Write-Host "localStorage.getItem('ntt_auth_token')" -ForegroundColor Gray
    Write-Host "localStorage.getItem('current_user')" -ForegroundColor Gray
    Write-Host "localStorage.getItem('ntt_token_expiry')" -ForegroundColor Gray
}

# Final Summary
Write-Host "`n═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                  DIAGNOSTIC SUMMARY                    " -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan

if ($loginSuccess -and $token) {
    Write-Host "`n✅ BACKEND AUTHENTICATION IS WORKING" -ForegroundColor Green
    Write-Host "`nIf frontend still shows 401:" -ForegroundColor Yellow
    Write-Host "   1. Check browser console for errors" -ForegroundColor Gray
    Write-Host "   2. Check Network tab -> Request Headers for 'Authorization'" -ForegroundColor Gray
    Write-Host "   3. Verify localStorage contains 'ntt_auth_token'" -ForegroundColor Gray
    Write-Host "   4. Check authInterceptor is registered in app.config.ts" -ForegroundColor Gray
    Write-Host "   5. Verify frontend apiUrl = 'http://localhost:3000/api'" -ForegroundColor Gray
} else {
    Write-Host "`n❌ BACKEND AUTHENTICATION FAILED" -ForegroundColor Red
    Write-Host "`nRecommended fixes:" -ForegroundColor Yellow
    Write-Host "   1. Run: node backend/scripts/create-admin.js" -ForegroundColor Gray
    Write-Host "   2. Verify JWT_SECRET in backend/.env" -ForegroundColor Gray
    Write-Host "   3. Check MySQL is running and accessible" -ForegroundColor Gray
    Write-Host "   4. Restart backend server after fixing" -ForegroundColor Gray
}

Write-Host ""
