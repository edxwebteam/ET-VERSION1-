# Script to create a new GitHub repository and push all project files
# Run this script after logging in to GitHub with: gh auth login

param(
    [Parameter(Mandatory=$false)]
    [string]$RepoName = "klaproos-interieur-website",
    
    [Parameter(Mandatory=$false)]
    [string]$Description = "Klaproos Interieur - Professional Interior Design Website (Multilingual: NL/EN/FA)"
)

Write-Host "🚀 Starting GitHub repository setup..." -ForegroundColor Cyan
Write-Host ""

# Check if gh CLI is installed
Write-Host "Checking GitHub CLI installation..." -ForegroundColor Yellow
try {
    $ghVersion = gh --version
    Write-Host "✓ GitHub CLI is installed: $($ghVersion[0])" -ForegroundColor Green
} catch {
    Write-Host "✗ GitHub CLI is not installed!" -ForegroundColor Red
    Write-Host "Please install it from: https://cli.github.com/" -ForegroundColor Yellow
    exit 1
}

# Check authentication
Write-Host ""
Write-Host "Checking GitHub authentication..." -ForegroundColor Yellow
try {
    $authStatus = gh auth status 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Not authenticated with GitHub!" -ForegroundColor Red
        Write-Host "Please run: gh auth login" -ForegroundColor Yellow
        Write-Host "Make sure to login with account: edxwebteam@gmail.com" -ForegroundColor Cyan
        exit 1
    }
    Write-Host "✓ Authenticated with GitHub" -ForegroundColor Green
} catch {
    Write-Host "✗ Authentication check failed!" -ForegroundColor Red
    exit 1
}

# Get current directory
$ProjectDir = Get-Location

# Initialize git if not already initialized
Write-Host ""
Write-Host "Checking Git repository status..." -ForegroundColor Yellow
if (-not (Test-Path ".git")) {
    Write-Host "Initializing new Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Git repository initialized" -ForegroundColor Green
} else {
    Write-Host "✓ Git repository already exists" -ForegroundColor Green
}

# Create .gitignore if it doesn't exist or update it
Write-Host ""
Write-Host "Updating .gitignore..." -ForegroundColor Yellow
$gitignoreContent = @"
# Dependencies
node_modules/
package-lock.json

# Environment variables
.env
.env.local
.env.production

# Build outputs
dist/
build/
.cache/

# Logs
*.log
npm-debug.log*
server.log
server.err

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db
desktop.ini

# Temporary files
tmp/
temp/
*.tmp

# Backups
backups/
*.backup
*.bak

# Cloudflare
.wrangler/

# Vercel
.vercel/

# Agent files (optional - remove if you want to include them)
.agents/
.claude/
.kilo/
.kiro/
.trae/
.trae-html-share-packages/

# Screenshots
.screenshots/

# CMS
cms-desktop/

# Large archives
*.zip
*.rar
*.7z

# Skills lock
skills-lock.json
"@

Set-Content -Path ".gitignore" -Value $gitignoreContent -Encoding UTF8
Write-Host "✓ .gitignore updated" -ForegroundColor Green

# Create README.md with proper content
Write-Host ""
Write-Host "Checking README.md..." -ForegroundColor Yellow
if (Test-Path "README.md") {
    Write-Host "✓ README.md exists" -ForegroundColor Green
} else {
    Write-Host "Creating README.md..." -ForegroundColor Yellow
    $readmeContent = @"
# Klaproos Interieur

Professional Interior Design Website - Multilingual (Dutch, English, Persian)

## 🌐 Live Website
Visit: [Klaproos Interieur](https://klaproosinterieur.nl)

## 📋 Features

- 🌍 Multilingual support (NL, EN, FA)
- 📱 Fully responsive design
- 🎨 Modern and elegant UI
- 🖼️ Interactive image galleries
- 📧 Contact forms with email integration
- 🚀 Optimized for performance

## 🛠️ Technologies

- HTML5, CSS3, JavaScript
- Bootstrap 5
- Font Awesome icons
- Swiper.js for carousals
- EmailJS for contact forms
- Cloudflare Workers / Vercel for deployment

## 📂 Project Structure

\`\`\`
/
├── index.html          # Main homepage (Dutch)
├── about.html          # About page (Dutch)
├── service.html        # Services page (Dutch)
├── en/                 # English version
│   ├── index.html
│   ├── about.html
│   └── service.html
├── fa/                 # Persian/Farsi version
│   ├── index.html
│   ├── about.html
│   └── service.html
├── css/                # Stylesheets
├── js/                 # JavaScript files
├── img/                # Images
└── gallery service/    # Gallery images
\`\`\`

## 🚀 Getting Started

1. Clone the repository:
\`\`\`bash
git clone https://github.com/edxwebteam/klaproos-interieur-website.git
cd klaproos-interieur-website
\`\`\`

2. Install dependencies (if any):
\`\`\`bash
npm install
\`\`\`

3. Open index.html in your browser or use a local server:
\`\`\`bash
npx http-server
\`\`\`

## 📝 License

© 2024 Klaproos Interieur. All rights reserved.

## 📧 Contact

For inquiries: info@klaproosinterieur.nl
"@
    Set-Content -Path "README.md" -Value $readmeContent -Encoding UTF8
    Write-Host "✓ README.md created" -ForegroundColor Green
}

# Stage all files
Write-Host ""
Write-Host "Staging all project files..." -ForegroundColor Yellow
git add -A

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "✓ Files staged for commit" -ForegroundColor Green
    
    # Commit
    Write-Host ""
    Write-Host "Creating initial commit..." -ForegroundColor Yellow
    git commit -m "Initial commit: Klaproos Interieur multilingual website (NL/EN/FA)"
    Write-Host "✓ Initial commit created" -ForegroundColor Green
} else {
    Write-Host "⚠ No changes to commit" -ForegroundColor Yellow
}

# Create GitHub repository
Write-Host ""
Write-Host "Creating GitHub repository: $RepoName" -ForegroundColor Yellow
Write-Host "Description: $Description" -ForegroundColor Cyan
Write-Host ""

$createResult = gh repo create $RepoName --public --description $Description --source=. --remote=origin --push 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Repository created and pushed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 SUCCESS!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Repository URL:" -ForegroundColor Cyan
    $repoUrl = gh repo view --json url --jq .url
    Write-Host $repoUrl -ForegroundColor White
    Write-Host ""
    Write-Host "✓ Repository is PUBLIC" -ForegroundColor Green
    Write-Host "✓ All files have been deployed" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "✗ Failed to create repository!" -ForegroundColor Red
    Write-Host "Error: $createResult" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Make sure you're logged in: gh auth login" -ForegroundColor White
    Write-Host "2. Check if repository already exists: gh repo view edxwebteam/$RepoName" -ForegroundColor White
    Write-Host "3. Try with a different repository name" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Visit your repository at: $repoUrl" -ForegroundColor White
Write-Host "2. Enable GitHub Pages if you want to host it on GitHub" -ForegroundColor White
Write-Host "3. Configure any additional settings in repository settings" -ForegroundColor White
Write-Host ""
