#!/bin/bash
# Test Script for Admin Console Error Fixes
# Date: November 9, 2025

echo "================================================"
echo "🧪 Testing Admin Console Error Fixes"
echo "================================================"
echo ""

# Test 1: Dashboard API
echo "📊 Test 1: Dashboard API (500 Error Fix)"
echo "Request: GET /api/admin/reports/dashboard"
response1=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/admin/reports/dashboard)
if [ "$response1" = "200" ]; then
  echo "✅ PASS - Dashboard API returns 200 OK"
else
  echo "❌ FAIL - Dashboard API returns $response1 (Expected: 200)"
fi
echo ""

# Test 2: Majors API with high limit
echo "📚 Test 2: Majors API with limit=1000 (400 Error Fix)"
echo "Request: GET /api/majors?limit=1000"
response2=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/api/majors?limit=1000")
if [ "$response2" = "200" ]; then
  echo "✅ PASS - Majors API accepts limit=1000 and returns 200 OK"
else
  echo "❌ FAIL - Majors API returns $response2 (Expected: 200)"
fi
echo ""

# Test 3: Logo file exists
echo "🖼️  Test 3: Logo File Existence (404 Error Fix)"
if [ -f "frontend/public/assets/images/logo.png.svg" ]; then
  echo "✅ PASS - Logo file exists at frontend/public/assets/images/logo.png.svg"
else
  echo "❌ FAIL - Logo file not found"
fi
echo ""

# Test 4: Default avatar exists
echo "👤 Test 4: Default Avatar File Existence"
if [ -f "frontend/public/assets/images/default-avatar.svg" ]; then
  echo "✅ PASS - Default avatar exists at frontend/public/assets/images/default-avatar.svg"
else
  echo "❌ FAIL - Default avatar file not found"
fi
echo ""

# Test 5: Check for faculty_name in reports controller (should be replaced with 'name')
echo "🔍 Test 5: Database Column Name Fix (faculty_name → name)"
count=$(grep -c "faculty_name" backend/src/controllers/admin/reports.controller.js || echo "0")
if [ "$count" -eq "0" ]; then
  echo "✅ PASS - No references to 'faculty_name' in reports controller"
else
  echo "⚠️  WARNING - Found $count references to 'faculty_name' (check if intentional in response mapping)"
fi
echo ""

# Summary
echo "================================================"
echo "📊 Test Summary"
echo "================================================"
echo ""
echo "Dashboard API:           $([ "$response1" = "200" ] && echo "✅ PASS" || echo "❌ FAIL")"
echo "Majors API (limit=1000): $([ "$response2" = "200" ] && echo "✅ PASS" || echo "❌ FAIL")"
echo "Logo File:               $([ -f "frontend/public/assets/images/logo.png.svg" ] && echo "✅ PASS" || echo "❌ FAIL")"
echo "Default Avatar:          $([ -f "frontend/public/assets/images/default-avatar.svg" ] && echo "✅ PASS" || echo "❌ FAIL")"
echo "Column Name Fix:         $([ "$count" -eq "0" ] && echo "✅ PASS" || echo "⚠️  CHECK")"
echo ""
echo "================================================"

# Overall result
total_tests=5
passed_tests=0
[ "$response1" = "200" ] && passed_tests=$((passed_tests + 1))
[ "$response2" = "200" ] && passed_tests=$((passed_tests + 1))
[ -f "frontend/public/assets/images/logo.png.svg" ] && passed_tests=$((passed_tests + 1))
[ -f "frontend/public/assets/images/default-avatar.svg" ] && passed_tests=$((passed_tests + 1))
[ "$count" -eq "0" ] && passed_tests=$((passed_tests + 1))

echo "Tests Passed: $passed_tests/$total_tests"
if [ $passed_tests -eq $total_tests ]; then
  echo "Status: 🟢 ALL TESTS PASSED"
  exit 0
else
  echo "Status: 🔴 SOME TESTS FAILED"
  exit 1
fi
