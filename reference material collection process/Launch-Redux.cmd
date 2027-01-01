@echo off
setlocal
node "%~dp0launchers\launch.mjs" %*
if errorlevel 1 (
  echo Check agents\reference-material-01-run-world.md and reference material collection process\local.json.
  exit /b 1
)
