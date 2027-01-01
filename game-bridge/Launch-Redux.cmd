@echo off
setlocal
node "%~dp0launchers\launch.mjs" %*
if errorlevel 1 (
  echo Check agents\reference-material-01-run-world.md and game-bridge\local.json.
  exit /b 1
)
