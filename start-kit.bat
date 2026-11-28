@echo off
setlocal EnableExtensions
title SRM-StepUp - Exam Prep Studio
cd /d "%~dp0"

set PATH=%ProgramFiles%\nodejs;%LocalAppData%\Programs\nodejs;%LocalAppData%\Microsoft\WinGet\Links;C:\mingw64\bin;C:\msys64\mingw64\bin;%PATH%

set "NEED_SETUP=0"
where node >nul 2>nul
if errorlevel 1 set "NEED_SETUP=1"
if not exist "node_modules" set "NEED_SETUP=1"
if not exist "backend\node_modules" set "NEED_SETUP=1"
if not exist "frontend\node_modules" set "NEED_SETUP=1"

if "%NEED_SETUP%"=="0" goto :check_ports

echo Missing Node.js or dependencies detected. Running first-time setup...
call "%~dp0setup-prerequisites.bat" --from-start
if errorlevel 1 goto :setup_failed
set PATH=%ProgramFiles%\nodejs;%LocalAppData%\Programs\nodejs;%LocalAppData%\Microsoft\WinGet\Links;C:\mingw64\bin;C:\msys64\mingw64\bin;%PATH%

:check_ports
netstat -ano -p TCP | findstr /R /C:":4000 .*LISTENING" >nul 2>nul
set "API_UP=%ERRORLEVEL%"
netstat -ano -p TCP | findstr /R /C:":5173 .*LISTENING" >nul 2>nul
set "WEB_UP=%ERRORLEVEL%"
if "%API_UP%"=="0" if "%WEB_UP%"=="0" (
    echo SRM-StepUp is already running on :4000 and :5173. Opening browser...
    if not "%SRM_NO_BROWSER%"=="1" start "" "http://localhost:5173"
    exit /b 0
)

:start_app
echo Starting SRM-StepUp - Backend :4000 and Frontend :5173...
if not "%SRM_NO_BROWSER%"=="1" start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i=0; $i -lt 40; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:5173' -TimeoutSec 1; if ($r.StatusCode -eq 200) { Start-Process 'http://localhost:5173'; break } } catch {}; Start-Sleep -Milliseconds 500 }"
call npm.cmd run dev
if errorlevel 1 (
    echo.
    echo [ERROR] SRM-StepUp exited with an error. Check if ports 4000 or 5173 are free.
    pause
    exit /b 1
)
exit /b 0

:setup_failed
echo Startup aborted because prerequisites failed to install.
pause
exit /b 1
