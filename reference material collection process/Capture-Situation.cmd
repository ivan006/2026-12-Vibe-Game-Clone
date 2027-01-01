@echo off
setlocal
pushd "%~dp0"

node launchers/redux.mjs pause
if errorlevel 1 (
  echo Failed to pause Redux. Is Redux open with Start-Redux-Situation-Probe.cmd?
  popd
  pause
  exit /b 1
)

if "%~1"=="" (
  node "launchers\capture-situation.mjs" Live-situation
) else (
  node "launchers\capture-situation.mjs" %*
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
