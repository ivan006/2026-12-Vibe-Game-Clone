@echo off
setlocal
pushd "%~dp0.."

node redux.mjs pause
if errorlevel 1 (
  echo Failed to pause Redux. Is Redux open with Start-Redux-Scene-Probe.cmd?
  popd
  pause
  exit /b 1
)

if "%~1"=="" (
  node "antigravities files\capture-scene.mjs" Live-surface --allow-nudge
) else (
  node "antigravities files\capture-scene.mjs" %*
)

set "RC=%ERRORLEVEL%"
popd
echo.
if not "%RC%"=="0" (
  echo Capture failed with exit code %RC%.
) else (
  echo Done. Redux is open and paused.
)
pause
exit /b %RC%
