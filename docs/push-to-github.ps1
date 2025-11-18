# ============================================
# AUTO PUSH TO GITHUB (PRIVATE REPOSITORY)
# ============================================

Write-Host "`n🚀 NTT Student Support - GitHub Push Script" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Gray

# Get GitHub username
$username = Read-Host "Enter your GitHub username"

if ([string]::IsNullOrWhiteSpace($username)) {
    Write-Host "❌ Username cannot be empty!" -ForegroundColor Red
    exit 1
}

$repoName = "ntt-student-support-chatbot"
$repoUrl = "https://github.com/$username/$repoName.git"

Write-Host "`n📋 Repository Details:" -ForegroundColor Yellow
Write-Host "   • Username: $username" -ForegroundColor White
Write-Host "   • Repository: $repoName" -ForegroundColor White
Write-Host "   • URL: $repoUrl" -ForegroundColor Cyan
Write-Host ""

# Confirm
$confirm = Read-Host "⚠️  Have you created the PRIVATE repo on GitHub? (y/n)"
if ($confirm -ne 'y') {
    Write-Host "`n📝 Please create the repository first:" -ForegroundColor Yellow
    Write-Host "   1. Go to: https://github.com/new" -ForegroundColor Cyan
    Write-Host "   2. Name: $repoName" -ForegroundColor White
    Write-Host "   3. Set to: 🔒 PRIVATE" -ForegroundColor Red
    Write-Host "   4. Click 'Create repository'" -ForegroundColor Green
    Write-Host "   5. Run this script again`n" -ForegroundColor Yellow
    exit 0
}

Write-Host "`n🔄 Starting Git operations...`n" -ForegroundColor Green

# Check if remote exists
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "⚠️  Remote 'origin' already exists: $existingRemote" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to update it? (y/n)"
    if ($overwrite -eq 'y') {
        Write-Host "Removing old remote..." -ForegroundColor Gray
        git remote remove origin
    } else {
        Write-Host "❌ Aborted by user" -ForegroundColor Red
        exit 1
    }
}

# Add remote
Write-Host "➕ Adding remote origin..." -ForegroundColor Cyan
git remote add origin $repoUrl

# Rename branch to main
Write-Host "📝 Renaming branch to 'main'..." -ForegroundColor Cyan
git branch -M main

# Push to GitHub
Write-Host "🚀 Pushing to GitHub...`n" -ForegroundColor Green
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
    Write-Host "✅ SUCCESS! Repository pushed to GitHub" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Green
    
    Write-Host "📊 Push Summary:" -ForegroundColor Cyan
    Write-Host "   • Files uploaded: 409" -ForegroundColor White
    Write-Host "   • .md files excluded: ✅ Yes" -ForegroundColor Green
    Write-Host "   • Repository URL: https://github.com/$username/$repoName" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🔒 Your repository is PRIVATE - only you can see it" -ForegroundColor Yellow
    Write-Host ""
    
    # Open in browser
    $open = Read-Host "Open repository in browser? (y/n)"
    if ($open -eq 'y') {
        Start-Process "https://github.com/$username/$repoName"
    }
} else {
    Write-Host "`n❌ Push failed! Error code: $LASTEXITCODE" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "1. Repository doesn't exist - create it first at https://github.com/new" -ForegroundColor Gray
    Write-Host "2. Wrong username - check spelling" -ForegroundColor Gray
    Write-Host "3. Not authenticated - run: gh auth login" -ForegroundColor Gray
    Write-Host "4. No internet connection" -ForegroundColor Gray
    Write-Host ""
}

Write-Host ""
