@echo off
setlocal
call "%~dp0..\reference material collection process\Launch-Redux.cmd" quick %*
if errorlevel 1 (
  if /i not "%~1"=="--check" pause
  exit /b 1
)

