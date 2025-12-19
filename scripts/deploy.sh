#!/bin/bash

# Deployment script

set -e

echo "🚀 Deploying Baraka Hub..."

# Check if .env.production exists
if [ ! -f .env.production ]; then
  echo "❌ .env.production file not found!"
  exit 1
fi

# Build Docker images
echo "🐳 Building Docker images..."
docker-compose -f docker-compose.prod.yml build

# Start services
echo "🚀 Starting services..."
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Run migrations
echo "🗄️ Running database migrations..."
docker-compose -f docker-compose.prod.yml exec -T backend npm run db:migrate

echo "✅ Deployment completed successfully!"

