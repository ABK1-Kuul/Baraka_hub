# 🚀 Quick Start Guide

## Prerequisites

- Node.js >= 18.0.0
- MySQL 8.0+ running locally
- Redis (optional, for caching)

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```powershell
# PowerShell
.\scripts\setup-env.ps1
```

Or manually:
```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
cp .env.example .env
```

### 3. Configure Database

Update `apps/backend/.env`:
```
DATABASE_URL="mysql://root:yourpassword@localhost:3306/baraka_hub"
```

Create the database:
```sql
CREATE DATABASE baraka_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Setup Database

```bash
# Generate Prisma Client
npm run db:generate

# Sync database schema (development)
npm run db:push

# Seed database with initial data
npm run db:seed
```

### 5. Start Development

```bash
npm run dev
```

- Backend: http://localhost:4000
- Frontend: http://localhost:3000

## Default Credentials

After seeding:
- **Email:** admin@barakahub.com // +251911234567
- **Password:** admin123456

⚠️ **Change these in production!**

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Check DATABASE_URL format
- Verify user has CREATE DATABASE permission

### Port Conflicts
- Backend: Change `PORT` in `apps/backend/.env`
- Frontend: Change port in `apps/frontend/package.json`

### Prisma Issues
- Run `npm run db:generate` after schema changes
- Use `npm run db:push` for development
- Use `npm run db:migrate` for production migrations

## Next Steps

1. Update JWT secrets in `apps/backend/.env`
2. Configure payment provider keys (when available)
3. Set up S3 storage (if using file uploads)
4. Configure SMTP for email verification

See `SETUP.md` for detailed instructions.

