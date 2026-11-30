#!/usr/bin/env pwsh
# Script for pushing Persian structure fixes to GitHub

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  Klaproos Interieur - GitHub Push" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to project directory
Set-Location "c:\Users\Alibexar\Downloads\klaproos-interieur"

Write-Host "Step 1: Checking current branch..." -ForegroundColor Yellow
git branch --show-current

Write-Host ""
Write-Host "Step 2: GitHub Authentication..." -ForegroundColor Yellow
Write-Host "Opening GitHub login in your browser..." -ForegroundColor Green
Write-Host ""

# Login to GitHub CLI
gh auth login

Write-Host ""
Write-Host "Step 3: Pushing to GitHub..." -ForegroundColor Yellow

# Push the branch
git push -u origin fix/persian-structure-optimization

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "  ✅ Push Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Create Pull Request on GitHub" -ForegroundColor White
Write-Host "2. Merge to main branch" -ForegroundColor White
Write-Host "3. Deploy to server" -ForegroundColor White
Write-Host ""

# Optional: Open GitHub repo in browser
Write-Host "Open GitHub repo in browser? (Y/N): " -ForegroundColor Yellow -NoNewline
$response = Read-Host
if ($response -eq 'Y' -or $response -eq 'y') {
    Start-Process "https://github.com/klaproosinterieur-ux/Klaproos-Interieur-org-v16"
}
