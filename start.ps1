#!/usr/bin/env pwsh
# ETA Platform — Quick Start Script
# Launches both backend and frontend from C:\eta (where packages are installed)

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Ethiopian Technology Authority (ETA) Platform" -ForegroundColor Cyan
Write-Host "  የኢትዮጵያ ቴክኖሎጂ ባለስልጣን" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Check if C:\eta exists
if (-not (Test-Path "C:\eta\backend\src\server.js")) {
    Write-Host "ERROR: C:\eta not found. Please run the setup first:" -ForegroundColor Red
    Write-Host "  1. Copy project to C:\eta" -ForegroundColor Yellow
    Write-Host "  2. cd C:\eta\backend && npm install && node prisma/seed.js" -ForegroundColor Yellow
    Write-Host "  3. cd C:\eta\frontend && npm install" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Backend  → http://localhost:4000" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location C:\eta\backend; Write-Host 'ETA Backend Starting...' -ForegroundColor Cyan; & 'C:\Program Files\nodejs\node.exe' src/server.js"

Start-Sleep -Seconds 2

Write-Host "Starting Frontend → http://localhost:5173" -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location C:\eta\frontend; Write-Host 'ETA Frontend Starting...' -ForegroundColor Cyan; & 'C:\Program Files\nodejs\npx.cmd' vite --host"

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Frontend : http://localhost:5173" -ForegroundColor White
Write-Host "  Backend  : http://localhost:4000" -ForegroundColor White
Write-Host "  API Docs : http://localhost:4000/api/docs" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Demo Login (password: Admin@1234):" -ForegroundColor Yellow
Write-Host "  ADMIN            : admin@eta.gov.et" -ForegroundColor Gray
Write-Host "  DIRECTOR_GENERAL : dg@eta.gov.et" -ForegroundColor Gray
Write-Host "  DEPUTY_DG        : ddg.tech@eta.gov.et" -ForegroundColor Gray
Write-Host ""
Write-Host "Or use the one-click role switcher on /login" -ForegroundColor Gray
Write-Host ""
