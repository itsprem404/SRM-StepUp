@echo off
setlocal EnableExtensions
title SRM-StepUp - Prerequisites Setup
cd /d "%~dp0"

set "FROM_START=0"
if /i "%~1"=="--from-start" set "FROM_START=1"

echo ========================================================
echo   SRM-StepUp Prerequisites Installer
echo ========================================================
echo.

rem Ensure common install paths are visible in this session
set "PATH=%ProgramFiles%\nodejs;%LocalAppData%\Programs\nodejs;%LocalAppData%\Microsoft\WinGet\Links;C:\mingw64\bin;C:\msys64\mingw64\bin;%PATH%"

rem --------------------------------------------------------
rem 1. Check / Install Node.js 18+
rem --------------------------------------------------------
echo [1/4] Checking Node.js...
where node >nul 2>nul
if not errorlevel 1 goto :node_ready

echo   Node.js not found. Attempting automatic installation...
where winget >nul 2>nul
if not errorlevel 1 goto :install_node_winget

echo   winget not found. Downloading official Node.js LTS installer...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; $releases = Invoke-RestMethod 'https://nodejs.org/dist/index.json'; $lts = $releases | Where-Object { $_.lts -ne $false } | Select-Object -First 1; $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') {'arm64'} else {'x64'}; $ver = $lts.version; $url = \"https://nodejs.org/dist/$ver/node-$ver-$arch.msi\"; $out = Join-Path $env:TEMP 'nodejs-lts.msi'; Invoke-WebRequest -Uri $url -OutFile $out; Start-Process msiexec.exe -Wait -ArgumentList ('/i \"' + $out + '\" /qn /norestart'); Remove-Item $out -Force -ErrorAction SilentlyContinue"
goto :verify_node

:install_node_winget
echo   Installing Node.js LTS via winget...
winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements

:verify_node
set "PATH=%ProgramFiles%\nodejs;%LocalAppData%\Programs\nodejs;%LocalAppData%\Microsoft\WinGet\Links;%PATH%"
where node >nul 2>nul
if errorlevel 1 goto :node_fail

:node_ready
for /f "delims=" %%v in ('node -v') do echo   OK - Node.js %%v found.

rem --------------------------------------------------------
rem 2. Install Project npm Dependencies
rem --------------------------------------------------------
echo.
echo [2/4] Checking project dependencies...
if exist "node_modules" goto :check_backend_deps
echo   Installing root runner dependencies...
call npm install
if errorlevel 1 goto :npm_err

:check_backend_deps
if exist "backend\node_modules" goto :check_frontend_deps
echo   Installing backend dependencies...
call npm --prefix backend install
if errorlevel 1 goto :npm_err

:check_frontend_deps
if exist "frontend\node_modules" goto :deps_ready
echo   Installing frontend dependencies...
call npm --prefix frontend install
if errorlevel 1 goto :npm_err

:deps_ready
echo   OK - All npm dependencies are installed.

rem --------------------------------------------------------
rem 3. Check / Install GCC (Optional for offline C Playground)
rem --------------------------------------------------------
echo.
echo [3/4] Checking GCC C Compiler...
set "HAS_GCC=0"
where gcc >nul 2>nul
if not errorlevel 1 set "HAS_GCC=1"
if exist "C:\mingw64\bin\gcc.exe" set "HAS_GCC=1"
if exist "C:\msys64\mingw64\bin\gcc.exe" set "HAS_GCC=1"

if "%HAS_GCC%"=="1" goto :gcc_ready

if "%FROM_START%"=="1" goto :gcc_skip_from_start

echo   GCC not found locally. Installing WinLibs MinGW-w64 GCC via winget...
where winget >nul 2>nul
if errorlevel 1 goto :gcc_no_winget
winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT --accept-package-agreements --accept-source-agreements
set "PATH=C:\mingw64\bin;%LocalAppData%\Microsoft\WinGet\Links;%PATH%"
goto :step4_summary

:gcc_no_winget
echo   winget unavailable - skipping local GCC. Online Wandbox GCC compiler will be used automatically.
goto :step4_summary

:gcc_skip_from_start
echo   GCC not installed locally. C Playground will automatically use Wandbox Online GCC.
echo   Tip: Run setup-prerequisites.bat anytime to install local MinGW GCC for offline use.
goto :step4_summary

:gcc_ready
echo   OK - Local GCC compiler found.

rem --------------------------------------------------------
rem 4. Verify Environment Ready
rem --------------------------------------------------------
:step4_summary
echo.
echo [4/4] Verification Summary:
for /f "delims=" %%v in ('node -v') do echo   Node.js : %%v
for /f "delims=" %%v in ('call npm -v') do echo   npm     : %%v
where gcc >nul 2>nul
if not errorlevel 1 goto :print_gcc_path
if exist "C:\mingw64\bin\gcc.exe" goto :print_gcc_mingw
echo   GCC     : Not installed - Try Yourself uses Wandbox Online GCC fallback
goto :done_ok

:print_gcc_path
echo   GCC     : Available locally
goto :done_ok

:print_gcc_mingw
echo   GCC     : Available at C:\mingw64\bin\gcc.exe

:done_ok
echo.
echo Setup complete! Double-click start-kit.bat anytime to launch SRM-StepUp.
if "%FROM_START%"=="0" pause
exit /b 0

:node_fail
echo.
echo [ERROR] Node.js installation failed or requires a terminal restart.
echo Please install Node.js 18+ manually from https://nodejs.org/ and re-run this script.
if "%FROM_START%"=="0" pause
exit /b 1

:npm_err
echo.
echo [ERROR] npm dependency installation failed. Check internet connection and try again.
if "%FROM_START%"=="0" pause
exit /b 1
