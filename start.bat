@echo off
REM Quick start script for vulnerable app (Windows)

echo.
echo 🚀 Starting Vulnerable Shopping App...
echo.
echo Prerequisites:
echo ✓ MySQL server running on localhost
echo ✓ Database 'vulnapp' created
echo ✓ Dependencies installed (npm install)
echo.
echo Starting server on http://localhost:3000
echo.

node server.js
pause
