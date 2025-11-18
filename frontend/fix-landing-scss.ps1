# Fix undefined SCSS variables in landing-page.component.scss

$filePath = "src\app\features\public\landing-page\landing-page.component.scss"

Write-Host "Đang fix các biến SCSS không tồn tại..." -ForegroundColor Yellow

# Đọc nội dung file
$content = Get-Content $filePath -Raw

# Thay thế các biến
$content = $content -replace '\$spacing-xs', '$spacing-2'
$content = $content -replace '\$font-md', '$font-base'
$content = $content -replace '\$radius-pill', '$radius-full'
$content = $content -replace 'all \$transition-normal', 'all $transition-medium ease'
$content = $content -replace 'transform \$transition-normal', 'transform $transition-medium ease'

# Ghi lại file
$content | Set-Content $filePath -NoNewline

Write-Host "✓ Đã fix xong các biến SCSS!" -ForegroundColor Green
Write-Host ""
Write-Host "Các biến đã được thay thế:" -ForegroundColor Cyan
Write-Host "  $spacing-xs       → $spacing-2" -ForegroundColor White
Write-Host "  $font-md          → $font-base" -ForegroundColor White
Write-Host "  $radius-pill      → $radius-full" -ForegroundColor White
Write-Host "  $transition-normal → $transition-medium ease" -ForegroundColor White
