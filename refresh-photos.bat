@echo off
node "%~dp0public\scan.js"
if errorlevel 1 (
  echo.
  echo Node.js is required. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)
echo.
echo If the website is already open with start-website.bat, just refresh the browser.
echo This file is only needed before you publish the site.
pause
