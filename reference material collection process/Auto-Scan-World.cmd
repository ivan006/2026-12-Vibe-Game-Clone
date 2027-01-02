@echo off
setlocal
pushd "%~dp0"
node launchers\auto-scan-world.mjs %*
set "RC=%ERRORLEVEL%"
popd
echo.
pause
exit /b %RC%
