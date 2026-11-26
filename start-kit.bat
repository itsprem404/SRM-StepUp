@echo off
title SRM-StepUp - Exam Prep Studio
cd /d "%~dp0"

set "PATH=%ProgramFiles%\nodejs;%LocalAppData%\Programs\nodejs;%LocalAppData%\Microsoft\WinGet\Links;C:\mingw64\bin;C:\msys64\mingw64\bin;%PATH%"

set "NEED_SETUP=0"
where node >nul 2>nul
if errorlevel 1 set "NEED_SETUP=1"
if not exist "node_modules" set "NEED_SETUP=1"
if not exist "backend\node_modules" set "NEED_SETUP=1"
if not exist "frontend\node_modules" set "NEED_SETUP=1"

if "%NEED_SETUP%"=="0" goto :start_app

echo Missing Node.js or dependencies detected. Running first-time setup...
call "%~dp0setup-prerequisites.bat" --from-start
if errorlevel 1 goto :setup_failed
set "PATH=%ProgramFiles%\nodejs;%LocalAppData%\Programs\nodejs;%LocalAppData%\Microsoft\WinGet\Links;C:\mingw64\bin;C:\msys64\mingw64\bin;%PATH%"

:start_app
echo Starting SRM-StepUp - Backend :4000 and Frontend :5173...
start "" /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5173"
call npm run dev
pause
exit /b 0

:setup_failed
echo Startup aborted because prerequisites failed to install.
pause
exit /b 1
