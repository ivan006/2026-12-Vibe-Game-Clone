@echo off
setlocal
node "%~dp0launchers\launch.mjs" %*
if errorlevel 1 (
  echo Check README.md and local.json in the bridge folder.
  exit /b 1
)
