@echo off
cd /d "%~dp0"
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8088') do taskkill /f /pid %%a >nul 2>&1
echo Starting server on http://localhost:8088 ...
start "" "http://localhost:8088/index.html"
python -m http.server 8088
