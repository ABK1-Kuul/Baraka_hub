# Multi-stage build for production

# Stage 1: Build backend
FROM node:18-alpine AS backend-builder
WORKDIR /app
COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/
COPY packages/shared/package*.json ./packages/shared/
COPY prisma ./prisma/
RUN npm ci
COPY apps/backend ./apps/backend
COPY packages/shared ./packages/shared
RUN npm run build --workspace=apps/backend

# Stage 2: Build frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
COPY apps/frontend/package*.json ./apps/frontend/
RUN npm ci
COPY apps/frontend ./apps/frontend
COPY packages/shared ./packages/shared
RUN npm run build --workspace=apps/frontend

# Stage 3: Production backend
FROM node:18-alpine AS backend
WORKDIR /app
COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/
COPY packages/shared/package*.json ./packages/shared/
COPY prisma ./prisma/
RUN npm ci --production
COPY --from=backend-builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=backend-builder /app/packages/shared/dist ./packages/shared/dist
WORKDIR /app/apps/backend
EXPOSE 4000
CMD ["node", "dist/main.js"]

# Stage 4: Production frontend
FROM node:18-alpine AS frontend
WORKDIR /app
COPY --from=frontend-builder /app/apps/frontend/.next ./apps/frontend/.next
COPY --from=frontend-builder /app/apps/frontend/public ./apps/frontend/public
COPY --from=frontend-builder /app/apps/frontend/package.json ./apps/frontend/
RUN npm ci --production --workspace=apps/frontend
WORKDIR /app/apps/frontend
EXPOSE 3000
CMD ["npm", "start"]

