@echo off
setlocal
pushd "%~dp0"
node launchers\record-map-corners.mjs
set "RC=%ERRORLEVEL%"
popd
echo.
pause
exit /b %RC%
