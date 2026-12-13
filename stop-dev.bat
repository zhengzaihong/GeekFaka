@echo off
cd /d "%~dp0"
REM 可传端口: stop-dev.bat 3001
if "%~1"=="" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-dev.ps1"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-dev.ps1" -Port %~1
)
pause
