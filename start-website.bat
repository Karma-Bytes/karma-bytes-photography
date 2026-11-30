@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is required. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)
echo Leave this window open while you use the website.
echo Drop new pictures into an album folder, then refresh the browser.
echo.
node server.js
if errorlevel 1 pause
