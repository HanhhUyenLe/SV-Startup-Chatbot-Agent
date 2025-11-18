@echo off
cd /d %~dp0
echo Running API Test Suite...
node test-api.js
pause
