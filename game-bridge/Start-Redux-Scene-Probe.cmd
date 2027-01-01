@echo off
setlocal
node "%~dp0launchers\launch-scene-probe.mjs" %*
if errorlevel 1 (
  if /i not "%~1"=="--check" pause
  exit /b 1
)
