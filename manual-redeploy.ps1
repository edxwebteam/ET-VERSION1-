#!/usr/bin/env pwsh
# Manual Redeploy Script for Cloudflare Pages

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Klaproos Interieur - Manual Redeploy" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "⚠️  Note: Cloudflare Pages usually auto-deploys" -ForegroundColor Yellow
Write-Host "   when you push to main branch." -ForegroundColor Yellow
Write-Host ""
Write-Host "Use this script only if auto-deployment fails." -ForegroundColor Yellow
Write-Host ""

# Check if wrangler is installed
Write-Host "Checking for Wrangler CLI..." -ForegroundColor Cyan
$wranglerInstalled = Get-Command wrangler -ErrorAction SilentlyContinue

if (-not $wranglerInstalled) {
    Write-Host "❌ Wrangler CLI not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Install Wrangler:" -ForegroundColor Yellow
    Write-Host "  npm install -g wrangler" -ForegroundColor White
    Write-Host ""
    Write-Host "Or use Cloudflare Dashboard:" -ForegroundColor Yellow
    Write-Host "  1. Go to: https://dash.cloudflare.com" -ForegroundColor White
    Write-Host "  2. Navigate to: Workers & Pages" -ForegroundColor White
    Write-Host "  3. Select: Klaproos Interieur" -ForegroundColor White
    Write-Host "  4. Click: 'View build'" -ForegroundColor White
    Write-Host "  5. Click: 'Retry deployment'" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✅ Wrangler CLI found!" -ForegroundColor Green
Write-Host ""

# Navigate to project directory
Set-Location "c:\Users\Alibexar\Downloads\klaproos-interieur"

Write-Host "Current directory: $(Get-Location)" -ForegroundColor White
Write-Host ""

# Check authentication
Write-Host "Checking Cloudflare authentication..." -ForegroundColor Cyan
$authCheck = wrangler whoami 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Not logged in to Cloudflare!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Login to Cloudflare:" -ForegroundColor Yellow
    Write-Host "  wrangler login" -ForegroundColor White
    Write-Host ""
    
    $response = Read-Host "Do you want to login now? (Y/N)"
    if ($response -eq 'Y' -or $response -eq 'y') {
        wrangler login
    } else {
        exit 1
    }
}

Write-Host "✅ Authenticated!" -ForegroundColor Green
Write-Host ""

# Deploy to Cloudflare Pages
Write-Host "Starting deployment to Cloudflare Pages..." -ForegroundColor Cyan
Write-Host ""

# Note: Adjust project name if different
wrangler pages deploy . --project-name=klaproos-interieur --branch=main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  ✅ Deployment Successful!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your site should be live at:" -ForegroundColor Cyan
    Write-Host "  https://klaproosinterieur.nl" -ForegroundColor White
    Write-Host ""
    Write-Host "Persian pages:" -ForegroundColor Cyan
    Write-Host "  https://klaproosinterieur.nl/fa/" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Check the error message above." -ForegroundColor Yellow
    Write-Host "You can also deploy from Cloudflare Dashboard." -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
