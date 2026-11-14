@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to run the local preview.
  echo Install Node.js from https://nodejs.org then run this file again.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:4173 in your browser.
echo Keep this window open while previewing. Press Ctrl+C to stop.
node tools\serve.cjs
pause
