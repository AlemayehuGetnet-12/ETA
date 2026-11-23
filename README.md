# Ethiopian Technology Authority (ETA) — Enterprise Platform

**የኢትዮጵያ ቴክኖሎጂ ባለስልጣን — Enterprise Management Platform**

A modern, bilingual (English / Amharic), full-stack JavaScript enterprise platform for the Ethiopian Technology Authority built as a clean monorepo.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js (ES Modules), JWT, RBAC, Zod |
| ORM / DB | Prisma ORM + PostgreSQL |
| API Docs | Swagger / OpenAPI 3.0 |
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS v3 + Shadcn UI primitives |
| Animation | Framer Motion |
| Org Chart | @xyflow/react (React Flow v12) |
| i18n | react-i18next (EN / Amharic instant switching) |
| Icons | Lucide React |

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- PostgreSQL running locally (or update `DATABASE_URL`)

### 1. Clone & install

```bash
# From the workspace root
npm install          # installs both workspaces
```

### 2. Configure environment

```bash
# Copy and edit the backend .env
cp .env.example backend/.env
# Edit DATABASE_URL, JWT_SECRET
```

### 3. Set up the database

```bash
cd backend
npx prisma migrate dev --name init
node prisma/seed.js
```

### 4. Run dev servers

**Terminal 1 — Backend (port 4000)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (port 5173)**
```bash
cd frontend
npm run dev
```

Then open **http://localhost:5173**

---

## API Documentation

Swagger UI is available at: **http://localhost:4000/api/docs**

---

## Demo Accounts

All passwords: `Admin@1234`

| Role | Email |
|------|-------|
| ADMIN | admin@eta.gov.et |
| DIRECTOR_GENERAL | dg@eta.gov.et |
| DEPUTY_DG (Tech) | ddg.tech@eta.gov.et |
| DEPUTY_DG (Inspect) | ddg.inspect@eta.gov.et |
| DEPUTY_DG (Admin) | ddg.admin@eta.gov.et |
| DIRECTORATE_HEAD | audit@eta.gov.et |
| DEPARTMENT_HEAD | industrial@eta.gov.et |
| REGIONAL_OFFICER | regional@eta.gov.et |

Or use the **one-click demo role switcher** on the `/login` page.

---

## Application Routes

| Route | Description |
|-------|-------------|
| `/` | Home dashboard with stats and quick links |
| `/login` | Auth page with demo role switcher |
| `/org-chart` | Interactive React Flow org canvas (zoomable, pannable) |
| `/directory` | Bento grid directory of all 35+ org units |
| `/units/:slug` | Unit Workspace (KPIs, Kanban tasks, staff, reports) |
| `/regional-branches` | All 8 regional branch offices |
| `/regional-branches/:slug` | Individual branch detail workspace |

---

## Organizational Hierarchy (7 Tiers)

```
Tier 1  Board of Directors
Tier 2    Director General
Tier 3      Internal Audit │ Legal Affairs │ Public Relations │ Planning & M&E
Tier 4      DDG Technical Regulation
              ├─ Industrial Technology Regulation
              ├─ Radiation & Nuclear Technology Regulation
              ├─ Chemical Technology Regulation
              └─ Materials Science & Emerging Technology
            DDG Inspection & Compliance
              ├─ Electronics & Electrical Inspection
              ├─ Product Safety & Quality Compliance
              └─ Technology Risk & Impact Assessment
            DDG Admin & Support Services
              ├─ Human Resources & Administration
              ├─ Finance & Procurement
              └─ ICT & Digital Services
Tier 5      Work-Process Units (2–3 per department, dynamic)
Tier 6      Cross-Cutting Directorates (8 units)
Tier 7      Regional Branches (8 offices across Ethiopia)
```

---

## Features

- ✅ **Bilingual EN / አማ** — instant toggle, persisted in localStorage, all UI + DB-driven names switch live
- ✅ **ETALogo SVG** — orbital atom mark, clicking navigates home
- ✅ **React Flow Org Chart** — zoomable, pannable, filterable by domain, every node is a clickable `<Link>`
- ✅ **Bento Directory Grid** — grouped by tier, filterable by domain, bilingual KPI counters
- ✅ **Collapsible Sidebar Tree** — persistent left nav with full hierarchy
- ✅ **Command Palette (⌘K / Ctrl+K)** — searches both English and Amharic simultaneously
- ✅ **Unit Workspace** — breadcrumb, hero, sub-unit strip, 4 tabs (Overview/KPIs, Kanban, Staff, Reports)
- ✅ **Kanban Task Board** — PENDING → IN_PROGRESS → REVIEW → APPROVED columns
- ✅ **RBAC** — 7 roles, JWT auth, role-restricted API endpoints
- ✅ **Demo Role Switcher** — instant sign-in as any role from `/login`
- ✅ **Semantic Color System** — 7 domain colors matching the org chart
- ✅ **Admin Logo Upload** — POST /api/settings/logo to override ETALogo
- ✅ **Idempotent seed** — 35+ bilingual units, 20 work-process units, 8 regional offices, sample tasks/reports
