@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0uruchom_projekt.ps1"
if errorlevel 1 (
  echo.
  pause
)
