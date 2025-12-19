# Troubleshooting Guide

## Common Issues

### Port Already in Use (EADDRINUSE)

**Error:** `Error: listen EADDRINUSE: address already in use :::4000`

**Solution:**

**Windows (PowerShell):**
```powershell
# Find process using port 4000
netstat -ano | findstr :4000

# Kill the process (replace PID with the process ID from above)
taskkill /PID <PID> /F
```

**Alternative - Change Port:**
Update `apps/backend/.env`:
```
PORT=4001
```

### Frontend 404 Errors

**Issue:** Getting 404 on homepage

**Solution:**
- Ensure `apps/frontend/src/app/page.tsx` exists
- Restart the dev server: `npm run dev`

### Missing Icon Files

**Issue:** 404 errors for `/icon-192.png` and `/icon-512.png`

**Solution:**
1. Create icon files in `apps/frontend/public/`
2. Or temporarily update `manifest.json` to remove icon references
3. Use an online icon generator to create proper PWA icons

### Next.js Config Warnings

**Issue:** `Invalid literal value, expected false at "i18n.localeDetection"`

**Solution:**
- Set `localeDetection: false` in `next.config.js`
- Or remove i18n config if using App Router with middleware-based i18n

### Database Connection Issues

**Error:** `Can't reach database server`

**Solution:**
1. Ensure MySQL is running
2. Check `DATABASE_URL` in `apps/backend/.env`
3. Verify database exists: `CREATE DATABASE baraka_hub;`

### Prisma Client Not Generated

**Error:** `@prisma/client did not initialize yet`

**Solution:**
```bash
npm run db:generate
```

### TypeScript Errors

**Solution:**
1. Run type checking: `npm run typecheck`
2. Fix reported errors
3. Ensure all dependencies are installed: `npm install`

## Development Tips

### Clear Cache

**Next.js:**
```bash
cd apps/frontend
rm -rf .next
npm run dev
```

**NestJS:**
```bash
cd apps/backend
rm -rf dist
npm run dev
```

### Reset Database

```bash
npm run db:push
npm run db:seed
```

### Check Logs

- Backend logs appear in terminal
- Frontend logs in browser console
- Check `apps/backend/.env` for configuration issues

## Getting Help

1. Check error messages carefully
2. Verify environment variables are set
3. Ensure all dependencies are installed
4. Check that required services (MySQL, Redis) are running

