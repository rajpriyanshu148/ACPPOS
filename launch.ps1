$ErrorActionPreference = "Stop"
$ProjectRoot = "C:\Users\rajpr\Downloads\Crime_Prediction_Project"
$FrontendDir = "$ProjectRoot\backend\crime-dashboard"
$BackendDir  = "$ProjectRoot\backend"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " ACPPOS - AI Crime Intelligence Dashboard" -ForegroundColor Cyan
Write-Host " Auto-Launch Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 1: Install frontend deps ────────────────────────────────────────────
Write-Host "[1/3] Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location $FrontendDir
$installResult = npm install --legacy-peer-deps 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "npm install failed. Retrying with --force..." -ForegroundColor Red
    npm install --force 2>&1
}
Write-Host "    Frontend dependencies installed." -ForegroundColor Green

# ── Step 2: Start backend in a new window ────────────────────────────────────
Write-Host "[2/3] Starting FastAPI backend on port 8000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$BackendDir'; python -m uvicorn main:app --reload --port 8000" -WindowStyle Normal
Start-Sleep -Seconds 3
Write-Host "    Backend started in new window." -ForegroundColor Green

# ── Step 3: Start frontend ────────────────────────────────────────────────────
Write-Host "[3/3] Starting React frontend on port 3000..." -ForegroundColor Yellow
Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host " Dashboard will open at: http://localhost:3000" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location $FrontendDir
$env:BROWSER = "chrome"
npm start
