@echo off
echo ============================================================
echo  ACPPOS - Deploy to Vercel (Free Hosting)
echo ============================================================
echo.

cd /d "C:\Users\rajpr\Downloads\Crime_Prediction_Project\backend\crime-dashboard"

echo [1/4] Building production bundle...
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Build failed! Check for compilation errors above.
    pause
    exit /b 1
)
echo    Build successful.
echo.

echo [2/4] Checking Vercel CLI...
where vercel >nul 2>&1
if %errorlevel% neq 0 (
    echo    Installing Vercel CLI globally...
    call npm install -g vercel
)
echo    Vercel CLI ready.
echo.

echo [3/4] Deploying to Vercel...
echo    Follow the prompts:
echo    - Login with GitHub/email if asked
echo    - Set up project: YES
echo    - Which scope: your username
echo    - Link to existing project: NO
echo    - Project name: acppos-dashboard
echo    - Directory: ./  (just press Enter)
echo.
vercel --prod

echo.
echo ============================================================
echo  Deployment complete!
echo  Your app is live at the URL shown above.
echo ============================================================
pause
