# ETA Platform — Setup Guide
# Ethiopian Technology Authority | የኢትዮጵያ ቴክኖሎጂ ባለስልጣን

## Prerequisites
- Node.js v18+ (you have v24 ✅)
- PostgreSQL running locally
- Two terminal windows

---

## Step 1 — Install Dependencies

Open a terminal in `e:\Ethipian Thecnology Athority\` and run:

```powershell
# Install backend packages
cd "e:\Ethipian Thecnology Athority\backend"
npm install --legacy-peer-deps

# Install frontend packages
cd "e:\Ethipian Thecnology Athority\frontend"
npm install --legacy-peer-deps
```

---

## Step 2 — Configure Database

Edit `backend\.env` — update the `DATABASE_URL`:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/eta_platform"
JWT_SECRET="eta_platform_super_secret_jwt_key_change_in_production_2024"
JWT_EXPIRES_IN="7d"
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

Create the database in PostgreSQL:
```sql
CREATE DATABASE eta_platform;
```

---

## Step 3 — Run Database Migrations & Seed

```powershell
cd "e:\Ethipian Thecnology Athority\backend"

# Generate Prisma client
npx prisma generate

# Run migrations (creates all tables)
npx prisma migrate dev --name init

# Seed all 35+ bilingual org units, demo users, tasks & reports
node prisma/seed.js
```

---

## Step 4 — Start the Servers

**Terminal 1 — Backend (port 4000)**
```powershell
cd "e:\Ethipian Thecnology Athority\backend"
npm run dev
```
→ API: http://localhost:4000/api/health  
→ Swagger Docs: http://localhost:4000/api/docs

**Terminal 2 — Frontend (port 5173)**
```powershell
cd "e:\Ethipian Thecnology Athority\frontend"
npm run dev
```
→ App: http://localhost:5173

---

## Demo Accounts (all passwords: `Admin@1234`)

| Role | Email |
|------|-------|
| ADMIN | admin@eta.gov.et |
| DIRECTOR_GENERAL | dg@eta.gov.et |
| DEPUTY_DG (Technical) | ddg.tech@eta.gov.et |
| DEPUTY_DG (Inspection) | ddg.inspect@eta.gov.et |
| DEPUTY_DG (Admin) | ddg.admin@eta.gov.et |
| DIRECTORATE_HEAD | audit@eta.gov.et |
| DEPARTMENT_HEAD | industrial@eta.gov.et |
| REGIONAL_OFFICER | regional@eta.gov.et |

Or use the **one-click demo role switcher** on the `/login` page — no typing needed.

---

## Application Routes

| URL | Page |
|-----|------|
| http://localhost:5173/ | Home Dashboard |
| http://localhost:5173/login | Login + Demo Role Switcher |
| http://localhost:5173/org-chart | Interactive Org Chart (React Flow) |
| http://localhost:5173/directory | Bento Unit Directory |
| http://localhost:5173/units/director-general | Unit Workspace (example) |
| http://localhost:5173/regional-branches | All 8 Regional Offices |

---

## Language Switching

Click the **`EN | አማ`** pill in the top navbar to toggle English ↔ Amharic instantly.  
Language is persisted in `localStorage` key `eta-lang`.

---

## Troubleshooting

**"Cannot find module" errors**  
→ Make sure you ran `npm install` inside `backend/` AND `frontend/` separately.

**Prisma client errors**  
→ Run `npx prisma generate` inside `backend/` after install.

**Port 4000 in use**  
→ Change `PORT=4001` in `backend/.env` and update `VITE_API_BASE_URL` in frontend or use the Vite proxy (already configured).

**CORS errors**  
→ Check `CORS_ORIGIN=http://localhost:5173` in `backend/.env`.
