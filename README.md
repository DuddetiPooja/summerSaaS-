# BizPulse AI

AI-powered MSME Business Intelligence Platform — CRM, analytics, forecasting, and Gemini-driven insights in one premium SaaS dashboard.

## 🔗 Live Demo

**[View the live app →](https://summersaas-3cvr.onrender.com)**

Log in with the demo credentials below to explore the dashboard.

> Hosted on Render (free tier). The first load may take 30–60 seconds if the app has been idle.

## Demo Credentials

| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| Admin | admin@bizpulse.demo   | demo1234  |
| Staff | staff@bizpulse.demo   | demo1234  |

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts
- **Backend:** Next.js Server Actions & API Routes, Prisma 7, Neon PostgreSQL
- **Auth:** NextAuth.js v5 (Credentials + JWT)
- **AI:** Google Gemini API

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
# Local only (match your dev URL). On Render you can OMIT AUTH_URL / NEXTAUTH_URL — see below.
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

## Scripts

| Command             | Description                 |
|---------------------|-----------------------------|
| `npm run dev`       | Start dev server            |
| `npm run build`     | Production build            |
| `npm run db:seed`   | Seed demo data              |
| `npm run db:push`   | Push schema to database     |
| `npm run db:studio` | Open Prisma Studio          |

## Deploy on Render (Web Service)

### Minimum (like local — only the database)

| Variable           | Required                           |
|--------------------|------------------------------------|
| **`DATABASE_URL`** | **Yes** — your Neon PostgreSQL URL |

The app will:

- Derive a stable session secret from `DATABASE_URL` if you do not set `AUTH_SECRET`
- Use Render's automatic **`RENDER_EXTERNAL_URL`** for login redirects (do **not** set `AUTH_URL` to `your-service.onrender.com`)

### Optional on Render

| Variable          | When                                                   |
|-------------------|--------------------------------------------------------|
| `AUTH_SECRET`     | Custom session signing key (`openssl rand -base64 32`) |
| `NEXTAUTH_SECRET` | Same as `AUTH_SECRET` if you want                      |
| `GEMINI_API_KEY`  | Live Gemini AI                                         |

### Do NOT set on Render (unless you know the exact value)

| Variable       | Why                                                                                |
|----------------|------------------------------------------------------------------------------------|
| `AUTH_URL`     | If wrong (e.g. `your-service.onrender.com`), every page shows **Not Found**        |
| `NEXTAUTH_URL` | Same problem                                                                       |

**Remove** `AUTH_URL` / `NEXTAUTH_URL` from Render if they contain a placeholder. After deploy, open `/login` — the redirect should stay on **your** `*.onrender.com` URL.

**Build command:** `npm install && npm run build`
**Start command:** `npm run start`

## Deploy on Vercel

1. Import repository to Vercel
2. Set environment variables (at minimum **AUTH_SECRET**). You can omit **AUTH_URL** on a single-host deploy so the app uses the request host.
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
