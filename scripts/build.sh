#!/bin/bash

# Production build script

set -e

echo "🔨 Building Baraka Hub..."

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Generate Prisma Client
echo "🗄️ Generating Prisma Client..."
npm run db:generate

# Build backend
echo "🔧 Building backend..."
npm run build --workspace=apps/backend

# Build frontend
echo "🎨 Building frontend..."
npm run build --workspace=apps/frontend

echo "✅ Build completed successfully!"

