# SISPEJE — Sistem Pengolahan Data SPJ

## Overview

**SISPEJE** (Sistem Pengolahan Data SPJ) — Budget & Archive Management System for Bidang Pengembangan Aparatur at BKPSDM Pamekasan, Indonesia.

The project contains two separate applications:
1. **SISPEJE** — The primary production app (CodeIgniter 4 + PHP + Bootstrap 5), located in `artifacts/sispeje/`
2. **Si-APARAT** — Legacy app (Express.js + React), superseded by SISPEJE

## Primary App: SISPEJE (CI4)

### Stack
- **Framework**: CodeIgniter 4.7.2
- **PHP**: 8.4 (Replit dev) / 8.3+ (production)
- **Database**: SQLite (dev auto-detected) / MySQL 8.x (production)
- **UI**: Bootstrap 5 + server-rendered PHP views
- **Excel Export**: PhpSpreadsheet
- **Session**: CI4 native session (file-based)
- **Auth**: Custom session-based with role filter (admin/operator)

### Artifact Location
- **Directory**: `artifacts/sispeje/`
- **Port**: 8099 (Replit dev)
- **Workflow**: `artifacts/sispeje: SISPEJE PHP`
- **Start command**: `bash artifacts/sispeje/start.sh`

### Default Credentials
| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin |
| operator | operator123 | Operator |

### Key Directories
```
artifacts/sispeje/
├── app/
│   ├── Config/          — Database, Routes, Filters config
│   ├── Controllers/     — AuthController, DashboardController, TransactionController, etc.
│   ├── Filters/         — AuthFilter, AdminFilter
│   ├── Models/          — UserModel, SubKegiatanModel, TransactionModel, etc.
│   ├── Database/
│   │   ├── Migrations/  — 6 migration files (users, fiscal_years, sub_kegiatan, etc.)
│   │   └── Seeds/       — InitialSeeder.php
│   └── Views/
│       ├── layouts/     — main.php (Bootstrap 5 sidebar layout)
│       ├── auth/        — login.php
│       ├── dashboard/   — index.php
│       ├── transaksi/   — index.php, create.php, edit.php
│       ├── sub_kegiatan/ — index.php (with Rincian Anggaran modal)
│       ├── laporan/     — index.php (Excel export)
│       └── admin/       — fiscal_years, jenis_belanja, pengguna views
├── public/              — Document root (index.php entry point)
├── .env                 — Environment config
├── start.sh             — Dynamic startup with baseURL injection
└── composer.json        — PHP dependencies
```

### Database Schema
- `users` — user accounts (username, password_hash, full_name, role, active)
- `fiscal_years` — tahun anggaran (e.g., TA 2025)
- `sub_kegiatan` — sub-activities with pagu (auto-calculated from budgets)
- `predefined_items` — jenis belanja (ATK, honorarium, etc.)
- `sub_kegiatan_budgets` — budget line items per sub kegiatan (many-to-many)
- `transactions` — SPJ transactions with optional archive upload (LONGBLOB)

### Features
- **Dashboard**: Stat cards, serapan (budget utilization) progress bars, recent transactions
- **Sub Kegiatan**: List/CRUD, per-item Rincian Anggaran modal with budget lines
- **Transaksi (SPJ)**: Full CRUD, archive file upload (PDF/image, max 1MB)
- **Laporan**: Realisasi anggaran + daftar transaksi, Excel export via PhpSpreadsheet
- **Admin Tahun Anggaran**: Manage fiscal years, set active year
- **Admin Jenis Belanja**: Manage predefined spending types
- **Admin Pengguna**: User management (admin only)

### Deployment on Personal Server (MySQL)
1. Copy `artifacts/sispeje/` to your server web root (e.g., `/var/www/html/sispeje/`)
2. Run `composer install` in the directory
3. Edit `.env`:
   - Set `app.baseURL = 'http://YOUR_DOMAIN/sispeje/'`
   - Set `database.default.DBDriver = MySQLi`
   - Set `database.default.hostname`, `database.default.database`, `database.default.username`, `database.default.password`
   - Set `app.appEnv = production`
4. Run migrations: `php spark migrate`
5. Run seeder: `php spark db:seed InitialSeeder`
6. Point your web server (Apache/Nginx) document root to `public/` subdirectory
7. For Apache: ensure `mod_rewrite` is enabled; `.htaccess` is already configured

### CI4 Commands
```bash
cd artifacts/sispeje/
php spark migrate          # Run all migrations
php spark db:seed InitialSeeder   # Seed default users
php spark migrate:rollback # Roll back last migration
php spark make:controller  # Generate new controller
```

## Legacy App: Si-APARAT (Express + React)
- **API**: `artifacts/api-server/` on port 8080
- **Frontend**: `artifacts/si-aparat/` React + Vite
- **Database**: PostgreSQL + Drizzle ORM
- Status: Superseded by SISPEJE. Kept for reference only.
