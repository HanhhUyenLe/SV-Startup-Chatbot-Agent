# Quick Test - News API Debug
$BaseUrl = "http://localhost:3000"

Write-Host "=== Testing News API ===" -ForegroundColor Cyan

# Test Get All News (Public - should work even if empty)
Write-Host "`n1. Testing GET /api/news (public)" -ForegroundColor Yellow
try {
    $news = Invoke-RestMethod -Uri "$BaseUrl/api/news" -Method Get
    Write-Host "✅ Success: Found $($news.meta.pagination.total) news" -ForegroundColor Green
    $news | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

# Test with admin token (need to get token first)
Write-Host "`n2. Getting admin token..." -ForegroundColor Yellow

$adminBody = @{
    email = "admin@ntt.edu.vn"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $adminBody

    $token = $loginResponse.data.token
    Write-Host "✅ Token received: $($token.Substring(0, 30))..." -ForegroundColor Green

    $headers = @{
        "Authorization" = "Bearer $token"
    }

    # Test Create News
    Write-Host "`n3. Testing POST /api/news (create)" -ForegroundColor Yellow
    $newsBody = @{
        title = "Test News - Quick Test"
        content = "This is test content for debugging"
        category = "other"
        status = "draft"
    } | ConvertTo-Json

    $newNews = Invoke-RestMethod -Uri "$BaseUrl/api/news" `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $newsBody

    Write-Host "✅ News created: ID = $($newNews.data.id), Slug = $($newNews.data.slug)" -ForegroundColor Green

    # Test Get News by ID
    Write-Host "`n4. Testing GET /api/news/:id" -ForegroundColor Yellow
    $newsDetail = Invoke-RestMethod -Uri "$BaseUrl/api/news/$($newNews.data.id)" -Method Get
    Write-Host "✅ News retrieved: $($newsDetail.data.title)" -ForegroundColor Green

    # Test Update News
    Write-Host "`n5. Testing PUT /api/news/:id" -ForegroundColor Yellow
    $updateBody = @{
        status = "published"
    } | ConvertTo-Json

    $updated = Invoke-RestMethod -Uri "$BaseUrl/api/news/$($newNews.data.id)" `
        -Method Put `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $updateBody

    Write-Host "✅ News updated: Status = $($updated.data.status)" -ForegroundColor Green

    # Test Delete News
    Write-Host "`n6. Testing DELETE /api/news/:id" -ForegroundColor Yellow
    Invoke-RestMethod -Uri "$BaseUrl/api/news/$($newNews.data.id)" `
        -Method Delete `
        -Headers $headers

    Write-Host "✅ News deleted successfully" -ForegroundColor Green

} catch {
    Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan
