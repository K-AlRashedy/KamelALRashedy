@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  echo Open http://127.0.0.1:4173 in your browser.
  echo Keep this window open while previewing. Press Ctrl+C to stop.
  node tools\serve.cjs
  pause
  exit /b 0
)
where python >nul 2>nul
if not errorlevel 1 (
  echo Open http://127.0.0.1:4173 in your browser.
  echo Keep this window open while previewing. Press Ctrl+C to stop.
  python tools\serve.py
  pause
  exit /b 0
)
echo Node.js or Python is required to run the local preview.
pause
exit /b 1
