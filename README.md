# Baraka Hub

A comprehensive digital Islamic community hub for Ethiopian youth, featuring membership subscriptions, form builder, admin hierarchy, and community features.

## 🚀 Features

### Public Features
- Beautiful Islamic-themed landing page
- Events & news pages
- Community board (forum + comments + reporting)
- About / Contact pages
- Multi-language support (English, Arabic, Amharic, Afaan Oromoo, Somali)

### Membership & Subscription
- Signup + login + email verification
- Mandatory membership subscription
- Payment integrations:
  - Telebirr
  - CBE Cappa (Commercial Bank of Ethiopia)
  - Stripe (for international users)
- Subscription tiers: Free, Standard, Premium, Lifetime

### Admin / Subadmin System
- Hierarchical subadmin creation (City → Subcity → Zone → Wereda → Mosque)
- Permission management
- Form assignments

### Form Builder
- Drag & drop form builder
- Multiple field types (text, textarea, number, select, radio, checkbox, file upload, image, signature, date, GPS, repeatable sections)
- Conditional logic
- Validation rules
- Templates & versioning
- CSV/Excel export

### Subadmin / Data Collector Panel
- Fill assigned forms
- Offline form submission with sync
- Image & document uploads
- Mosque assignments view
- Submission history

### Admin Dashboard
- User/member management
- Subscription/payment management
- Events & news management
- Community board moderation
- Analytics dashboard
- System settings

## 🛠️ Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- shadcn/ui
- framer-motion
- i18next

### Backend
- NestJS
- TypeScript
- JWT auth with refresh tokens
- RBAC (Role-Based Access Control)
- Zod validation

### Database
- MySQL with Prisma ORM

### Storage
- S3-compatible storage

### Caching / Realtime
- Redis
- WebSockets

## 📁 Project Structure

```
Baraka_hub/
├── apps/
│   ├── backend/          # NestJS API
│   └── frontend/         # Next.js 14 app
├── packages/
│   ├── shared/           # Shared types
│   ├── ui/               # Shared UI components
│   └── config/           # Shared config
└── prisma/               # Database schema
```

## 🚦 Getting Started

See [SETUP.md](./SETUP.md) for detailed setup instructions.

Quick start:

```bash
# Install dependencies
npm install

# Setup database
npm run db:generate
npm run db:migrate
npm run db:seed

# Start development servers
npm run dev
```

## 📝 Development Phases

- ✅ Phase 1: Scaffolding (Monorepo, Database, Auth)
- ⏳ Phase 2: Membership + Payments
- ⏳ Phase 3: Form Builder
- ⏳ Phase 4: Admin Panel
- ⏳ Phase 5: Community Board + Events
- ⏳ Phase 6: Final QA + Deployment

## 📄 License

Private - All Rights Reserved

## 👥 Contributors

Baraka Hub Development Team
