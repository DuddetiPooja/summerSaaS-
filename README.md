# summerSaaS-

# BizPulse AI

AI-powered MSME Business Intelligence Platform — CRM, analytics, forecasting, and Gemini-driven insights in one premium SaaS dashboard.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts
- **Backend:** Next.js Server Actions & API Routes, Prisma 7, Neon PostgreSQL
- **Auth:** NextAuth.js v5 (Credentials + JWT)
- **AI:** Google Gemini API

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```env
DATABASE_URL="postgresql://..."   # Neon connection string
AUTH_SECRET="..."                 # openssl rand -base64 32
AUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."             # same as AUTH_SECRET
NEXTAUTH_URL="http://localhost:3000"
GEMINI_API_KEY="..."              # optional; deterministic AI works without it
```

### 3. Database setup

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Credentials

| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| Admin | admin@bizpulse.demo   | demo1234  |
| Staff | staff@bizpulse.demo   | demo1234  |

## Features

- **Dashboard** — KPI bento grid, revenue/expense/profit charts, business health score
- **Sales / Expenses / Customers** — Full CRUD with search and pagination
- **Leads** — Kanban pipeline with drag-and-drop (dnd-kit)
- **AI Insights** — Gemini + deterministic pattern detection
- **Decision Engine** — Actionable recommendations with confidence scores
- **Forecasting** — Moving average + linear regression projections
- **Smart Alerts** — Revenue drops, expense spikes, churn risks
- **Benchmarking** — Compare vs MSME industry averages
- **Simulations** — What-if business scenarios
- **AI Copilot** — Chat assistant in the navbar

## Scripts

| Command           | Description                    |
|-------------------|--------------------------------|
| `npm run dev`     | Start dev server               |
| `npm run build`   | Production build               |
| `npm run db:seed` | Seed demo data                 |
| `npm run db:push` | Push schema to database        |
| `npm run db:studio` | Open Prisma Studio           |

## Deploy on Render (Web Service)

Auth and dashboard **will not work** until these are set in **Render → Environment**:

| Variable | Required | Example |
|----------|----------|---------|
| `AUTH_SECRET` | **Yes** | Output of `openssl rand -base64 32` |
| `AUTH_URL` | **Yes** | `https://your-service-name.onrender.com` (your live URL, no trailing slash) |
| `DATABASE_URL` | **Yes** | Neon PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Optional | Same value as `AUTH_SECRET` if you prefer the old name |
| `NEXTAUTH_URL` | Optional | Same as `AUTH_URL` |
| `GEMINI_API_KEY` | Optional | For live AI; app works without it |

**Why you saw `MissingSecret`:** Auth.js needs `AUTH_SECRET` (or `NEXTAUTH_SECRET`) to sign JWTs. If it is missing, middleware and `/api/auth/*` fail, so **Log in**, **Register**, and **Dashboard** break while the marketing `/` page can still load.

**After adding variables:** trigger a **manual redeploy** so the new env is picked up.

**Build command:** `npm install && npm run build`  
**Start command:** `npm run start`

## Deploy on Vercel

1. Import repository to Vercel
2. Set environment variables (same as `.env.local`, including **AUTH_SECRET** and **AUTH_URL**)
3. Build command: `npm run build` (runs `prisma generate` via postinstall)
4. Run `npx prisma db push` against production Neon DB once before first deploy

## Project Structure

```
src/
├── app/              # Routes (auth, dashboard, API)
├── components/       # UI, charts, forms, layout
├── services/         # Analytics, AI, forecast, alerts
├── actions/          # Server actions
├── lib/              # Prisma, auth, Gemini
└── generated/prisma/ # Prisma client (auto-generated)
```

## Bonus Features (Stubbed)

- OCR bill scanner — `/dashboard/settings`
- Voice sales entry — Web Speech API placeholder
- PDF export — API stub
- WhatsApp alerts — Twilio env stub
- Multilingual — English default

## License

Private — hackathon project.
