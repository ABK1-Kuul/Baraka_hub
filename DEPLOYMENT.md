# Deployment Guide

## Production Deployment

### Prerequisites

- Docker and Docker Compose installed
- MySQL 8.0+ (or use Docker)
- Redis (or use Docker)
- S3-compatible storage configured
- Payment provider API keys

### Environment Variables

Create `.env.production` file with all required variables (see `apps/backend/.env.example`).

### Using Docker Compose

1. **Build and start services:**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

2. **Run database migrations:**
   ```bash
   docker-compose -f docker-compose.prod.yml exec backend npm run db:migrate
   ```

3. **Seed database (optional):**
   ```bash
   docker-compose -f docker-compose.prod.yml exec backend npm run db:seed
   ```

4. **Check logs:**
   ```bash
   docker-compose -f docker-compose.prod.yml logs -f
   ```

### Manual Deployment

1. **Backend:**
   ```bash
   cd apps/backend
   npm install
   npm run build
   npm run db:migrate
   npm start
   ```

2. **Frontend:**
   ```bash
   cd apps/frontend
   npm install
   npm run build
   npm start
   ```

### CI/CD

The project includes GitHub Actions workflow for:
- Linting and type checking
- Building applications
- Running tests
- Building and pushing Docker images

Configure secrets in GitHub:
- `DOCKER_USERNAME`
- `DOCKER_PASSWORD`
- `NEXT_PUBLIC_API_URL`

### Health Checks

- Backend: `http://localhost:4000/health`
- Frontend: `http://localhost:3000`

### Monitoring

- Set up logging aggregation (e.g., ELK stack)
- Configure error tracking (e.g., Sentry)
- Set up uptime monitoring
- Configure backup strategy for MySQL

### Scaling

For production scaling:
- Use load balancer (nginx/traefik)
- Scale backend horizontally
- Use Redis for session storage
- Configure CDN for frontend assets
- Set up database read replicas

