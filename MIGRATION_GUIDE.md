# Database Migration Guide

## Quick Development Setup

For development, use `db:push` which is non-interactive and syncs your schema directly:

```bash
npm run db:push
```

This will:
- Sync your Prisma schema to the database
- Generate Prisma Client
- Work in non-interactive environments (CI/CD, scripts, etc.)

## Creating Migrations

If you need to create migration files (for production or version control):

1. **Run interactively** (requires terminal interaction):
```bash
cd apps/backend
npx prisma migrate dev --schema=../../prisma/schema.prisma --name your_migration_name
```

2. **Or use the script**:
```bash
npm run db:migrate:create
```

## Applying Migrations in Production

For production deployments, use:

```bash
npm run db:migrate:deploy
```

This applies all pending migrations without requiring interaction.

## Current Schema Changes

The latest schema update adds:
- `phone` field is now `@unique` (required for phone-based authentication)
- Index added on `phone` field for performance

## Notes

- `db:push` is perfect for development - it's fast and non-interactive
- `migrate dev` is for creating migration files - requires interactive terminal
- `migrate deploy` is for production - applies existing migrations

