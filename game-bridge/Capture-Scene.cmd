@echo off
setlocal
pushd "%~dp0"

node launchers/redux.mjs pause
if errorlevel 1 (
  echo Failed to pause Redux. Is Redux open with Start-Redux-Scene-Probe.cmd?
  popd
  pause
  exit /b 1
)

if "%~1"=="" (
  node "launchers\capture-scene.mjs" Live-scene
) else (
  node "launchers\capture-scene.mjs" %*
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
