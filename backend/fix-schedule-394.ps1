# Fix Schedule 394 - Set academic_year

Write-Host "=== Checking Schedule 394 ===" -ForegroundColor Cyan

# Query current state
$query = @"
SELECT id, course_id, semester, academic_year, instructor_id
FROM schedules
WHERE id = 394;
"@

Write-Host "`nCurrent state:"
mysql -h localhost -u root -p123456 ntt_student_support -e $query

Write-Host "`n=== Fix Options ===" -ForegroundColor Yellow
Write-Host "1. Set academic_year = 2024 (if this is for 2024)"
Write-Host "2. Set academic_year = 2025 (if this is for 2025)"
Write-Host "3. Delete this schedule (if it's duplicate/invalid)"

Write-Host "`n=== Recommended Action ===" -ForegroundColor Green
Write-Host "Based on SV2024003 having 10 sessions in 2024 and 3 in 2025,"
Write-Host "Schedule 394 should be for 2025."
Write-Host "`nSQL to fix:"
Write-Host "UPDATE schedules SET academic_year = 2025 WHERE id = 394;" -ForegroundColor White

Write-Host "`n=== OR Delete if Duplicate ===" -ForegroundColor Magenta
Write-Host "If Schedule 394 is a duplicate of 380, delete it:"
Write-Host "DELETE FROM schedules WHERE id = 394;" -ForegroundColor White
