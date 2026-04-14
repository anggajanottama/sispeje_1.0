# SISPEJE — Sistem Pengolahan Data SPJ

## Overview

Full-stack pnpm workspace monorepo for **SISPEJE** (formerly Si-APARAT) — a Budget & Archive Management System (Sistem Pengolahan Data SPJ) for Bidang Pengembangan Aparatur at BKPSDM Pamekasan, Indonesia.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (API server)
- **Charts**: Recharts

## Key Artifacts

| Artifact | Port | Path |
|----------|------|------|
| `si-aparat` (React frontend) | 21150 (ext: 3000) | `/` |
| `api-server` (Express API) | 8080 | `/api` |

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/db run seed` — seed database with demo data
- `pnpm --filter @workspace/api-server run dev` — run API server

## Authentication

- Session-based auth (express-session)
- Requires `SESSION_SECRET` env var (already configured as a secret)
- Default users after seeding:
  - **admin** / admin123 (Admin role)
  - **operator1** / operator123 (Operator role)

## Database Schema

- `users` — user accounts with role (admin/operator)
- `fiscal_years` — anggaran years (TA 2025, etc.)
- `sub_kegiatan` — sub-activities with pagu (budget ceiling)
- `predefined_items` — predefined spending types (honorarium, ATK, etc.)
- `transactions` — spending transactions with optional archive file upload

## Features

- **Dashboard**: Summary stats, bar charts, utilization per sub-kegiatan, recent transactions
- **Sub Kegiatan**: List/detail with budget utilization progress bars
- **Transactions**: CRUD with file upload for SPJ/PDF/image archives
- **Arsip Digital**: Archive viewer filtered by sub-kegiatan
- **Laporan**: Charts (bar, pie) for budget utilization and spending breakdown
- **Admin Panel**: Manage fiscal years, sub-kegiatan, predefined items, users
- **Settings**: Profile info, change active fiscal year

## Design System

- Apple-inspired Bento UI
- Primary color: #0066FF (HSL 219 100% 50%)
- Font: Inter
- Rounded corners (12px/16px/24px), glassmorphism cards
- Indonesian UI labels throughout

## API Routes

All routes prefixed with `/api`:
- `POST /auth/login` — session login
- `POST /auth/logout` — session logout
- `GET /auth/me` — current user
- `POST /auth/select-year` — select active fiscal year
- `GET/POST /fiscal-years` — fiscal year CRUD
- `GET/POST /sub-kegiatan` — sub-kegiatan CRUD (with budget calculations)
- `GET/POST /predefined-items` — predefined items CRUD
- `GET/POST /transactions` — transaction CRUD with multer file upload
- `GET /transactions/:id/archive` — stream archive file
- `GET /reports/dashboard` — dashboard summary
- `GET /reports/budget-utilization` — per sub-kegiatan utilization
- `GET /reports/spending-by-item` — per predefined item breakdown
- `GET /reports/recent-transactions` — recent transactions
- `GET/POST/PATCH/DELETE /users` — user management (admin only)
