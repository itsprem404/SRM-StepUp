@echo off
title SRM-StepUp - Exam Prep Studio
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found in PATH. Please install Node.js 18+ and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Installing root runner dependencies...
  call npm install
)

if not exist "backend\node_modules" (
  echo [2/3] Installing backend dependencies...
  call npm --prefix backend install
)

if not exist "frontend\node_modules" (
  echo [3/3] Installing frontend dependencies...
  call npm --prefix frontend install
)

echo Starting SRM-StepUp (Backend :4000 + Frontend :5173)...
start "" /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5173"
call npm run dev
pause
