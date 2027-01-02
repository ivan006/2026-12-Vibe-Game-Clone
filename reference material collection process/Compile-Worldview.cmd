@echo off
setlocal
pushd "%~dp0"
set "N=%~1"
if "%N%"=="" set /p "N=How many of the most recent situations do you want to compile? "
node 05-worldview\compile.mjs "%N%"
set "RC=%ERRORLEVEL%"
popd
echo.
pause
exit /b %RC%
