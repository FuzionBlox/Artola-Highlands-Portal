# Artola Highlands HOA Portal

## Overview

Full-stack HOA management system for Artola Highlands. Consists of a REST API backend (Express 5 + PostgreSQL + JWT) and a React + Vite frontend web app.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (jsonwebtoken + bcryptjs) + Zustand (frontend state)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec → React Query hooks)
- **Frontend**: React + Vite, shadcn/ui, Tailwind CSS, wouter routing
- **Build**: esbuild (API), Vite (frontend)
- **File uploads**: multer (local disk storage under `uploads/`)

## Artifacts

- `artifacts/api-server` — Express REST API, port via `PORT` env var (default 8080)
- `artifacts/hoa-portal` — React + Vite frontend, served at root `/`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/hoa-portal run dev` — run frontend locally

## Demo Credentials

- **Admin**: `admin@artola.com` / `admin123!`
- **Owner**: `maria@artola.com` / `admin123!`

## API Endpoints

All routes are served under `/api`. Base URL: `/api`

### Authentication
- `POST /auth/register` — Create owner account (admin only)
- `POST /auth/login` — Authenticate owner, get JWT

### Owners & Lots
- `GET /owners/me` — Logged-in owner profile + lots
- `GET /owners/:id` — Get any owner (admin only)
- `POST /owners/:id/lots` — Assign lot to owner (admin only)

### Fees & Billing
- `GET /fees` — Current fee schedule
- `POST /fees` — Create/update fee schedule (admin only)

### Invoices
- `POST /invoices/generate` — Generate invoices for all owners (admin only)
- `GET /invoices` — List invoices for logged-in owner
- `GET /invoices/:id` — Invoice details
- `POST /invoices/:id/pay` — Record payment

### Payments
- `GET /payments` — List payments for logged-in owner
- `POST /payments/quickbooks/webhook` — QuickBooks sync webhook

### Documents
- `GET /documents` — List all HOA documents
- `POST /documents` — Upload document (admin only, multipart/form-data)

### Projects
- `GET /projects` — List HOA projects
- `POST /projects` — Create/update project (admin only)

### Delinquency
- `GET /delinquency` — Owner's own delinquency status
- `GET /admin/delinquency` — All delinquent owners (admin only)

### Integrations (stub)
- `POST /hacienda/invoice/send` — Send invoice to Hacienda FE API (admin only)
- `POST /quickbooks/invoice/create` — Push invoice to QuickBooks
- `POST /quickbooks/payment/create` — Push payment to QuickBooks

### Health
- `GET /healthz` — Uptime check

## Database Schema

Tables: `owners`, `lots`, `fee_schedules`, `extraordinary_fees`, `invoices`, `payments`, `documents`, `projects`

## Auth

JWT bearer tokens. Admin flag (`is_admin`) stored on owner record. Register endpoint is admin-only; seed the first admin directly in the DB. Frontend uses Zustand store (`useAuth`) to persist token in localStorage, and injects it via `setAuthTokenGetter` from the API client.

## Frontend Pages

- `/login` — JWT login form
- `/dashboard` — Owner overview: lots, delinquency status, unpaid invoices, recent payments
- `/invoices` — Invoice table with payment modal (bank transfer, SINPE Móvil, credit card, cash)
- `/payments` — Payment history
- `/documents` — HOA document repository with download links
- `/projects` — Community projects with budget progress bars and update timeline
- `/delinquency` — Delinquency status, total due, interest breakdown
- `/admin` — Admin panel (owners, fee schedule, invoice generation, project creation)

## Error Format

```json
{ "error": true, "message": "...", "code": "ERROR_CODE" }
```

## File Uploads

Documents are stored to `uploads/` directory at server CWD. Served at `/api/uploads/<filename>`.

## Business Logic

- IVA rate: 13% applied to invoice amounts
- Delinquency interest: 2.5% of total unpaid balance
- Hacienda and QuickBooks integrations are stubs (return fake IDs/claves) pending real API credentials
