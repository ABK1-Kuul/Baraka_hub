# Database Connection Setup Guide

## Issue
The database connection is not working. Here's how to fix it:

## Solution 1: Start MySQL Service (Recommended)

### Step 1: Start MySQL Service
You need to start MySQL with administrator privileges:

**Option A: Using Services (GUI)**
1. Press `Win + R`, type `services.msc`, press Enter
2. Find "MySQL80" service
3. Right-click → Start

**Option B: Using PowerShell (Run as Administrator)**
```powershell
# Open PowerShell as Administrator, then run:
Start-Service MySQL80
```

**Option C: Using Command Prompt (Run as Administrator)**
```cmd
net start MySQL80
```

### Step 2: Fix Database URL
Update `apps/backend/.env` file:

**Current (incorrect):**
```
DATABASE_URL="mysql://root:@localhost:3306/berekahub"
```

**Should be:**
```
DATABASE_URL="mysql://root:@localhost:3306/baraka_hub"
```

Or if you have a MySQL password:
```
DATABASE_URL="mysql://root:yourpassword@localhost:3306/baraka_hub"
```

### Step 3: Create Database
Connect to MySQL and create the database:

```sql
CREATE DATABASE baraka_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 4: Run Prisma Setup
```bash
# Generate Prisma Client
cd apps/backend
npm run db:generate

# Push schema to database (creates tables)
npm run db:push

# Seed database with initial data
npm run db:seed
```

## Solution 2: Use Docker Compose (Alternative)

If you prefer using Docker:

### Step 1: Start Docker Services
```bash
docker-compose up -d mysql
```

This will:
- Start MySQL container
- Create database `baraka_hub`
- Set up user `baraka_user` with password `baraka_password`

### Step 2: Update .env for Docker
Update `apps/backend/.env`:
```
DATABASE_URL="mysql://baraka_user:baraka_password@localhost:3306/baraka_hub"
```

### Step 3: Run Prisma Setup
```bash
cd apps/backend
npm run db:generate
npm run db:push
npm run db:seed
```

## Verify Connection

Test the connection:
```bash
cd apps/backend
node -e "require('dotenv').config(); const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.\$connect().then(() => { console.log('✅ Database connected!'); process.exit(0); }).catch((e) => { console.error('❌ Connection failed:', e.message); process.exit(1); });"
```

## Troubleshooting

### MySQL Service Won't Start
- Check if MySQL is installed correctly
- Check Windows Event Viewer for MySQL errors
- Try restarting your computer
- Reinstall MySQL if necessary

### Connection Refused
- Verify MySQL is running: `Get-Service MySQL80`
- Check if port 3306 is available: `netstat -an | findstr 3306`
- Verify MySQL credentials in `.env`

### Access Denied
- Check MySQL root password
- Try resetting MySQL root password
- Use MySQL Workbench to verify credentials

### Database Doesn't Exist
- Create it manually: `CREATE DATABASE baraka_hub;`
- Or let Prisma create it: `npm run db:push`

## Default Credentials (After Seeding)

- **Email:** admin@barakahub.com
- **Password:** admin123456

⚠️ **Change these in production!**

