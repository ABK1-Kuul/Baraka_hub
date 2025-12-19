# Environment Variables Setup Guide

## Overview

This project requires environment variables to be configured in multiple locations:

1. **Root `.env`** - For Docker Compose
2. **`apps/backend/.env`** - For backend development
3. **`apps/frontend/.env.local`** - For frontend development

## Quick Setup

### 1. Backend Environment

Copy the example file and update with your values:

```bash
cp apps/backend/.env.example apps/backend/.env
```

**Required variables:**
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Minimum 32 characters
- `JWT_REFRESH_SECRET` - Minimum 32 characters

**Optional but recommended:**
- Payment provider keys (Telebirr, Cappa, Stripe)
- S3 storage credentials
- SMTP credentials for email

### 2. Frontend Environment

Copy the example file:

```bash
cp apps/frontend/.env.example apps/frontend/.env.local
```

**Required variables:**
- `NEXT_PUBLIC_API_URL` - Backend API URL

### 3. Docker Compose Environment

For Docker deployment, update the root `.env` file:

```bash
cp .env.example .env
```

## Environment Variables Reference

### Database
```
DATABASE_URL="mysql://user:password@host:port/database"
```

### JWT Secrets
Generate strong secrets (minimum 32 characters):
```bash
# Generate random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Payment Providers

#### Telebirr
- Get credentials from Telebirr developer portal
- Configure `TELEBIRR_APP_ID`, `TELEBIRR_APP_KEY`, `TELEBIRR_PUBLIC_KEY`

#### CBE Cappa
- Get credentials from Commercial Bank of Ethiopia
- Configure `CAPPA_MERCHANT_ID`, `CAPPA_SECRET_KEY`

#### Stripe
- Get credentials from Stripe dashboard
- Use test keys for development: `sk_test_...` and `pk_test_...`
- Configure webhook secret from Stripe dashboard

### S3 Storage
- Configure endpoint (DigitalOcean Spaces, AWS S3, etc.)
- Set access key ID and secret access key
- Specify bucket name and region

### Email (SMTP)
- Gmail: `smtp.gmail.com:587`
- SendGrid: `smtp.sendgrid.net:587`
- AWS SES: Configure based on region

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env` files to version control
- Use strong, unique secrets in production
- Rotate secrets regularly
- Use different secrets for development and production
- Store production secrets securely (e.g., AWS Secrets Manager, HashiCorp Vault)

## Production Checklist

Before deploying to production:

- [ ] Generate new JWT secrets (32+ characters)
- [ ] Update database connection string
- [ ] Configure all payment provider keys
- [ ] Set up S3 storage
- [ ] Configure SMTP for email
- [ ] Update CORS origins
- [ ] Set `NODE_ENV=production`
- [ ] Review all environment variables

## Testing Environment Variables

To verify your environment variables are loaded correctly:

**Backend:**
```bash
cd apps/backend
node -e "require('dotenv').config(); console.log(process.env.DATABASE_URL)"
```

**Frontend:**
```bash
cd apps/frontend
node -e "console.log(process.env.NEXT_PUBLIC_API_URL)"
```

