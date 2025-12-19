#!/bin/bash

# Environment setup script for Baraka Hub

set -e

echo "🔧 Setting up environment files..."

# Backend .env
if [ ! -f "apps/backend/.env" ]; then
  echo "📝 Creating apps/backend/.env from .env.example..."
  cp apps/backend/.env.example apps/backend/.env
  echo "✅ Backend .env created"
else
  echo "⚠️  apps/backend/.env already exists, skipping..."
fi

# Frontend .env.local
if [ ! -f "apps/frontend/.env.local" ]; then
  echo "📝 Creating apps/frontend/.env.local from .env.example..."
  cp apps/frontend/.env.example apps/frontend/.env.local
  echo "✅ Frontend .env.local created"
else
  echo "⚠️  apps/frontend/.env.local already exists, skipping..."
fi

# Root .env for Docker
if [ ! -f ".env" ]; then
  echo "📝 Creating .env from .env.example..."
  cp .env.example .env
  echo "✅ Root .env created"
else
  echo "⚠️  .env already exists, skipping..."
fi

echo ""
echo "✅ Environment files setup complete!"
echo ""
echo "⚠️  IMPORTANT: Update the following in your .env files:"
echo "   1. DATABASE_URL with your MySQL credentials"
echo "   2. JWT_SECRET and JWT_REFRESH_SECRET (generate strong secrets)"
echo "   3. Payment provider keys (Telebirr, Cappa, Stripe)"
echo "   4. S3 storage credentials (if using)"
echo "   5. SMTP credentials (if using email)"
echo ""
echo "📖 See ENV_SETUP.md for detailed instructions"

