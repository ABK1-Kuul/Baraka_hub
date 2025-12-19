# PowerShell script to setup environment files for Baraka Hub

Write-Host "🔧 Setting up environment files..." -ForegroundColor Cyan

# Backend .env
if (-not (Test-Path "apps\backend\.env")) {
    Write-Host "📝 Creating apps/backend/.env from .env.example..." -ForegroundColor Yellow
    Copy-Item "apps\backend\.env.example" "apps\backend\.env"
    Write-Host "✅ Backend .env created" -ForegroundColor Green
} else {
    Write-Host "⚠️  apps/backend/.env already exists, skipping..." -ForegroundColor Yellow
}

# Frontend .env.local
if (-not (Test-Path "apps\frontend\.env.local")) {
    Write-Host "📝 Creating apps/frontend/.env.local from .env.example..." -ForegroundColor Yellow
    Copy-Item "apps\frontend\.env.example" "apps\frontend\.env.local"
    Write-Host "✅ Frontend .env.local created" -ForegroundColor Green
} else {
    Write-Host "⚠️  apps/frontend/.env.local already exists, skipping..." -ForegroundColor Yellow
}

# Root .env for Docker
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creating .env from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Root .env created" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env already exists, skipping..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Environment files setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  IMPORTANT: Update the following in your .env files:" -ForegroundColor Yellow
Write-Host "   1. DATABASE_URL with your MySQL credentials"
Write-Host "   2. JWT_SECRET and JWT_REFRESH_SECRET (generate strong secrets)"
Write-Host "   3. Payment provider keys (Telebirr, Cappa, Stripe)"
Write-Host "   4. S3 storage credentials (if using)"
Write-Host "   5. SMTP credentials (if using email)"
Write-Host ""
Write-Host "📖 See ENV_SETUP.md for detailed instructions" -ForegroundColor Cyan

