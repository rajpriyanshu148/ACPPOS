@echo off
echo ============================================================
echo  ACPPOS - AI Crime Intelligence Dashboard
echo  Setup Script
echo ============================================================
echo.

echo [1/3] Installing frontend dependencies...
cd /d "%~dp0backend\crime-dashboard"
call npm install --legacy-peer-deps
if %errorlevel% neq 0 (
    echo ERROR: npm install failed. Make sure Node.js is installed.
    pause
    exit /b 1
)
echo    Frontend dependencies installed successfully.
echo.

echo [2/3] Checking Python backend dependencies...
cd /d "%~dp0"
pip install fastapi uvicorn pandas --quiet
echo    Backend dependencies ready.
echo.

echo [3/3] Setup complete!
echo.
echo ============================================================
echo  HOW TO RUN:
echo.
echo  TERMINAL 1 - Start Backend:
echo    cd backend
echo    uvicorn main:app --reload --port 8000
echo.
echo  TERMINAL 2 - Start Frontend:
echo    cd backend\crime-dashboard
echo    npm start
echo.
echo  Then open: http://localhost:3000
echo ============================================================
pause
