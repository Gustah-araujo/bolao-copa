# AGENTS.md — Bolão Copa 2026

FIFA World Cup 2026 betting pool app. Laravel 13 + React 18 + Inertia 2.0 + TypeScript + Tailwind CSS 3 + MariaDB.

## Stack & entrypoints

- **Backend entry:** `routes/web.php` (Inertia pages) + `routes/auth.php` (Breeze auth)
- **Frontend entry:** `resources/js/app.tsx` (Inertia bootstrap); Vite input is that file
- **CSS:** Tailwind 3 via PostCSS (`tailwind.config.js` + `postcss.config.js`)
- **DB:** MariaDB 11 in Docker; SQLite `:memory:` for PHPUnit tests
- **Auth:** Laravel Breeze (Inertia+React stack), email verification enabled

## Current state (June 2026)

This is a **fresh Laravel Breeze scaffold**. No custom business models, migrations, or controllers exist yet beyond auth. The sidebar in `AuthenticatedLayout` references "Accounts, Transactions, Categories" — these are **placeholder items** from the finance-tracker template and are not real features. They need to be replaced with bolão-specific navigation.

## Commands

| Task | Command |
|------|---------|
| Full setup | `composer setup` |
| Dev server (all services) | `composer dev` |
| JS dev only | `npm run dev` |
| JS build | `npm run build` |
| PHP tests | `composer test` |
| Single PHP test | `php artisan test --filter=ClassName` |
| JS tests | `npm test` |
| Lint (PHP) | `./vendor/bin/pint` |
| Typecheck | `npx tsc --noEmit` |

`composer dev` runs 4 processes concurrently: artisan serve, queue listener, pail (logs), and vite dev. Use this as the primary development workflow.

## Docker

Start the full stack: `docker compose up -d`
- nginx → :80
- phpmyadmin → :8080
- mailpit → :8025 (web), :1025 (SMTP)
- mariadb → :3306

`.env` must have `DB_HOST=mysql` (Docker service name, not `localhost`) and `DB_DATABASE=bolao`.

## Directory conventions

| Path | Purpose |
|------|---------|
| `app/Models/` | Eloquent models |
| `app/Http/Controllers/` | Laravel controllers |
| `app/Http/Requests/` | Form request validation |
| `database/migrations/` | DB migrations |
| `routes/web.php` | Web routes (Inertia pages) |
| `routes/auth.php` | Auth routes (login/register/password reset) |
| `resources/js/Pages/` | Inertia page components (one file per route) |
| `resources/js/Components/ui/` | Custom UI kit (Button, Alert, Modal, Table, Inputs, etc.) |
| `resources/js/Components/layout/` | App shell, sidebar, header, breadcrumbs |
| `resources/js/lib/` | Utilities (icons.ts, toast.ts) |
| `resources/js/types/` | TypeScript type definitions |
| `tests/Unit/` | PHPUnit unit tests |
| `tests/Feature/` | PHPUnit feature/integration tests |
| Resources JS tests | Co-located `__tests__/` dirs next to components (Vitest) |

## Inertia conventions

- Pages directly return `Inertia::render('PageName', [...])` in routes — no Blade views except the root app shell
- The `@/` alias in TypeScript resolves to `resources/js/`
- The `route()` function (Ziggy) is available globally in JS for generating named Laravel routes
- Auth pages live in `resources/js/Pages/Auth/`; authenticated pages go in `resources/js/Pages/` root

## Custom UI components

A full UI kit exists under `resources/js/Components/ui/`:
- **Button:** `variant` (primary/secondary/danger/ghost/link), `size` (sm/md/lg), loading spinner
- **Alert:** `variant` (info/success/warning/error), dismissible
- **Modal:** 4 sizes, `ConfirmDialog` (danger/primary), `FormModal`
- **Table:** Server-driven with axios, pagination, sorting, skeleton loading
- **Inputs:** TextInput, Textarea, Checkbox (indeterminate), RadioGroup, MoneyInput (BRL cents), DateInput, Select (TomSelect — single/multi/remote)
- **Layout:** AppShell, Sidebar, Header, Breadcrumbs, PageTitle

Utilities: `toast(msg, 'success'|'error'|'warning'|'info')` and `confirm(options)` from `@/lib/toast` (SweetAlert2).

## Testing

- PHPUnit config: `phpunit.xml` — SQLite `:memory:`, `APP_ENV=testing`
- Vitest config: `vitest.config.ts` — jsdom environment, setup file at `resources/js/test/setup.ts`
- The setup file imports `@testing-library/jest-dom/vitest` matchers and enables auto-cleanup
- Pass `passWithNoTests: true` in vitest config — tests are optional by default

## Environment

- PHP 8.3+
- Node (for Vite/frontend build)
- Docker + Docker Compose v2
- No CI workflows configured
