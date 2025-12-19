# Baraka Hub - Setup Guide

## Project Structure

```
Baraka_hub/
├── apps/
│   ├── backend/          # NestJS API server
│   └── frontend/         # Next.js 14 frontend
├── packages/
│   ├── shared/           # Shared TypeScript types
│   ├── ui/               # Shared UI components
│   └── config/           # Shared configuration
├── prisma/               # Prisma schema and migrations
└── turbo.json            # Turborepo configuration
```

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MySQL 8.0+
- Redis (for caching and real-time features)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

**Quick Setup (PowerShell):**
```powershell
.\scripts\setup-env.ps1
```

**Or manually:**

1. Copy environment files:
```bash
# Backend
cp apps/backend/.env.example apps/backend/.env

# Frontend
cp apps/frontend/.env.example apps/frontend/.env.local

# Docker Compose
cp .env.example .env
```

2. Update environment variables:
   - **Backend** (`apps/backend/.env`): Set `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`
   - **Frontend** (`apps/frontend/.env.local`): Set `NEXT_PUBLIC_API_URL`
   - **Root** (`.env`): For Docker Compose configuration

See `ENV_SETUP.md` for detailed environment variable documentation.

### 3. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE baraka_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Update `apps/backend/.env` with your database credentials:
```
DATABASE_URL="mysql://user:password@localhost:3306/baraka_hub"
```

4. Generate Prisma Client, sync database schema, and seed:
```bash
npm run db:generate
npm run db:push      # For development (syncs schema without migrations)
# OR
npm run db:migrate   # For production (creates migration files)
npm run db:seed
```

**Note:** Use `db:push` for development (quick schema sync) or `db:migrate` for production (creates migration files).

### 4. Backend Setup

1. Navigate to backend:
```bash
cd apps/backend
```

2. Install dependencies (if not done at root):
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Backend will run on `http://localhost:4000`

### 5. Frontend Setup

1. Navigate to frontend:
```bash
cd apps/frontend
```

2. Copy environment file:
```bash
cp .env.example .env.local
```

3. Update `.env.local` with API URL:
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

4. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

### 6. Development Commands

From root directory:

- `npm run dev` - Start all apps in development mode
- `npm run build` - Build all apps
- `npm run lint` - Lint all apps
- `npm run typecheck` - Type check all apps
- `npm run db:generate` - Generate Prisma Client
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with initial data

## Environment Variables

See `ENV_SETUP.md` for comprehensive environment variable documentation.

### Quick Reference

**Backend** (`apps/backend/.env`):
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Secret for JWT tokens (min 32 chars)
- `JWT_REFRESH_SECRET` - Secret for refresh tokens (min 32 chars)
- `REDIS_HOST` - Redis host
- `S3_*` - S3 storage credentials
- Payment provider keys (Telebirr, Cappa, Stripe)

**Frontend** (`apps/frontend/.env.local`):
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key

**Docker** (`.env`):
- MySQL credentials
- All backend environment variables

## Database Schema

The Prisma schema includes:

- **Users & Auth**: Users, Roles, RefreshTokens
- **Subscriptions**: Subscription tiers (FREE, STANDARD, PREMIUM, LIFETIME)
- **Payments**: Payment records with multiple providers
- **Regional Hierarchy**: City → Subcity → Zone → Wereda
- **Mosques**: Mosque assignments for subadmins
- **Forms**: Dynamic form builder system
- **Community**: Posts, Comments, Reports
- **Events & News**: Event and news management
- **Audit Logs**: System audit trail

## Next Steps

1. **Phase 2**: Implement payment integrations (Telebirr, CBE Cappa, Stripe)
2. **Phase 3**: Build form builder UI and subadmin PWA
3. **Phase 4**: Complete admin dashboard
4. **Phase 5**: Community board and events
5. **Phase 6**: Production deployment

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Check DATABASE_URL format
- Verify user permissions

### Port Conflicts
- Backend default: 4000 (change in `.env`)
- Frontend default: 3000 (change in `package.json`)

### Prisma Issues
- Run `npm run db:generate` after schema changes
- Run `npm run db:migrate` to apply migrations

## Support

For issues or questions, refer to the project documentation or create an issue.

