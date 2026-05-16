#!/usr/bin/env node
import { execSync } from "child_process";
import { existsSync } from "fs";

const GIT = 'git -c user.name="Sahithya-Gandhe" -c user.email="Sahithya-Gandhe@users.noreply.github.com"';

const messages = {
  "README.md": "docs: add summerSaaS project README with setup and demo credentials",
  ".gitignore": "chore: update gitignore for env files and Prisma generated client",
  "package.json": "chore: configure BizPulse AI dependencies and npm scripts",
  "package-lock.json": "chore: lock dependency versions for reproducible installs",
  "prisma.config.ts": "chore: add Prisma 7 config with dotenv and Neon datasource",
  "prisma/schema.prisma": "feat(db): add full Prisma schema for MSME business platform",
  "prisma/seed.ts": "feat(db): add seed script with 90-day demo transactional data",
  ".env.example": "chore: add environment variable template for local setup",
  "next.config.ts": "chore: add Next.js application configuration",
  "tsconfig.json": "chore: configure TypeScript compiler options",
  "postcss.config.mjs": "chore: configure PostCSS for Tailwind CSS v4",
  "eslint.config.mjs": "chore: configure ESLint for Next.js project",
  "src/auth.config.ts": "feat(auth): add edge-safe NextAuth config for middleware",
  "src/middleware.ts": "feat(auth): add route protection and RBAC middleware",
  "src/lib/prisma.ts": "feat(db): add Prisma client with PostgreSQL adapter for Neon",
  "src/lib/auth.ts": "feat(auth): implement credentials provider with JWT sessions",
  "src/lib/gemini.ts": "feat(ai): add Google Gemini client for JSON and text generation",
  "src/lib/utils.ts": "feat(ui): add shared utilities for currency and class names",
  "src/types/index.ts": "feat(types): add shared TypeScript types for business context",
  "src/types/next-auth.d.ts": "feat(auth): extend NextAuth session and JWT types",
  "src/store/ui-store.ts": "feat(ui): add Zustand store for sidebar and AI assistant",
  "src/data/industry-benchmarks.json": "feat(analytics): add MSME industry benchmark dataset",
  "src/actions/auth.ts": "feat(auth): add register, login, and forgot-password server actions",
  "src/actions/sales.ts": "feat(sales): add CRUD server actions for sales management",
  "src/actions/expenses.ts": "feat(expenses): add CRUD server actions for expense tracking",
  "src/actions/customers.ts": "feat(crm): add customer CRUD server actions",
  "src/actions/leads.ts": "feat(crm): add lead management and Kanban stage actions",
  "src/actions/ai.ts": "feat(ai): add refresh-all-AI pipeline server action",
  "src/actions/alerts.ts": "feat(alerts): add mark-alert-read server action",
  "src/actions/simulation.ts": "feat(ai): add business simulation server action",
  "src/validations/auth.ts": "feat(auth): add Zod schemas for authentication forms",
  "src/validations/sale.ts": "feat(sales): add Zod validation schema for sales",
  "src/validations/expense.ts": "feat(expenses): add Zod validation schema for expenses",
  "src/validations/customer.ts": "feat(crm): add Zod validation schema for customers",
  "src/validations/lead.ts": "feat(crm): add Zod validation schema for leads",
  "src/services/analytics/aggregator.ts": "feat(analytics): add business context aggregator for KPIs",
  "src/services/analytics/health-score.ts": "feat(analytics): implement business health score algorithm",
  "src/services/analytics/benchmarking.ts": "feat(analytics): add industry benchmarking comparisons",
  "src/services/forecast/engine.ts": "feat(forecast): add moving average and trend forecasting engine",
  "src/services/alerts/detector.ts": "feat(alerts): add rule-based smart alert detection",
  "src/services/ai/insight-engine.ts": "feat(ai): add Gemini-powered insight generation engine",
  "src/services/ai/decision-engine.ts": "feat(ai): add AI decision engine with impact scores",
  "src/services/ai/simulation.ts": "feat(ai): add what-if business simulation service",
  "src/services/ai/churn.ts": "feat(ai): add customer churn prediction heuristics",
  "src/app/layout.tsx": "feat(ui): configure root layout with theme and session providers",
  "src/app/globals.css": "feat(ui): add glassmorphism and neon design tokens",
  "src/app/page.tsx": "feat(marketing): add BizPulse AI landing page with pricing",
  "src/app/(auth)/layout.tsx": "feat(auth): add glassmorphism auth layout",
  "src/app/(auth)/login/page.tsx": "feat(auth): add login page route",
  "src/app/(auth)/register/page.tsx": "feat(auth): add registration page route",
  "src/app/(auth)/forgot-password/page.tsx": "feat(auth): add forgot password page route",
  "src/components/auth/login-form.tsx": "feat(auth): add login form with credentials sign-in",
  "src/components/auth/register-form.tsx": "feat(auth): add registration form component",
  "src/components/auth/forgot-form.tsx": "feat(auth): add forgot password form component",
  "src/app/(dashboard)/layout.tsx": "feat(dashboard): add protected dashboard shell layout",
  "src/app/(dashboard)/loading.tsx": "feat(ui): add dashboard loading skeleton state",
  "src/app/(dashboard)/error.tsx": "feat(ui): add dashboard error boundary",
  "src/app/(dashboard)/dashboard/page.tsx": "feat(dashboard): add main dashboard with KPIs and charts",
  "src/app/(dashboard)/dashboard/sales/page.tsx": "feat(sales): add sales management page",
  "src/app/(dashboard)/dashboard/sales/sales-client.tsx": "feat(sales): add sales table and CRUD client UI",
  "src/app/(dashboard)/dashboard/expenses/page.tsx": "feat(expenses): add expenses management page",
  "src/app/(dashboard)/dashboard/expenses/expenses-client.tsx": "feat(expenses): add expenses table and CRUD client UI",
  "src/app/(dashboard)/dashboard/customers/page.tsx": "feat(crm): add customers management page",
  "src/app/(dashboard)/dashboard/customers/customers-client.tsx": "feat(crm): add customers list and form client UI",
  "src/app/(dashboard)/dashboard/leads/page.tsx": "feat(crm): add leads Kanban page",
  "src/app/(dashboard)/dashboard/ai-insights/page.tsx": "feat(ai): add AI insights display page",
  "src/app/(dashboard)/dashboard/decisions/page.tsx": "feat(ai): add AI decisions page",
  "src/app/(dashboard)/dashboard/alerts/page.tsx": "feat(alerts): add smart alerts page",
  "src/app/(dashboard)/dashboard/alerts/mark-read-button.tsx": "feat(alerts): add mark-as-read button component",
  "src/app/(dashboard)/dashboard/benchmarking/page.tsx": "feat(analytics): add competitor benchmarking page",
  "src/app/(dashboard)/dashboard/simulations/page.tsx": "feat(ai): add business simulations page",
  "src/app/(dashboard)/dashboard/simulations/simulations-client.tsx": "feat(ai): add simulation form and results client UI",
  "src/app/(dashboard)/dashboard/forecasting/page.tsx": "feat(forecast): add revenue forecasting page",
  "src/app/(dashboard)/dashboard/reports/page.tsx": "feat(analytics): add business reports page",
  "src/app/(dashboard)/dashboard/settings/page.tsx": "feat(settings): add settings page with feature stubs",
  "src/app/api/auth/[...nextauth]/route.ts": "feat(auth): add NextAuth API route handlers",
  "src/app/api/alerts/route.ts": "feat(api): add alerts API for unread notification count",
  "src/app/api/ai/refresh/route.ts": "feat(api): add AI refresh endpoint with rate limiting",
  "src/app/api/ai/copilot/route.ts": "feat(api): add AI copilot chat endpoint",
  "src/components/layout/sidebar.tsx": "feat(ui): add collapsible dashboard sidebar navigation",
  "src/components/layout/top-nav.tsx": "feat(ui): add top navbar with search, alerts, and theme toggle",
  "src/components/providers/theme-provider.tsx": "feat(ui): add next-themes dark/light provider",
  "src/components/providers/session-provider.tsx": "feat(auth): add NextAuth session provider wrapper",
  "src/components/ui/button.tsx": "feat(ui): add Button component with gradient variants",
  "src/components/ui/input.tsx": "feat(ui): add Input component",
  "src/components/ui/label.tsx": "feat(ui): add Label component",
  "src/components/ui/card.tsx": "feat(ui): add GlassCard component with Framer Motion",
  "src/components/ui/badge.tsx": "feat(ui): add Badge component with severity variants",
  "src/components/ui/dialog.tsx": "feat(ui): add Dialog modal component",
  "src/components/ui/select.tsx": "feat(ui): add Select dropdown component",
  "src/components/ui/skeleton.tsx": "feat(ui): add Skeleton loading component",
  "src/components/ui/progress.tsx": "feat(ui): add Progress bar component for health meter",
  "src/components/charts/chart-wrapper.tsx": "feat(charts): add Recharts responsive container wrapper",
  "src/components/charts/revenue-chart.tsx": "feat(charts): add revenue area chart component",
  "src/components/charts/expense-chart.tsx": "feat(charts): add expense bar chart component",
  "src/components/charts/profit-chart.tsx": "feat(charts): add profit line chart component",
  "src/components/charts/customer-chart.tsx": "feat(charts): add customer growth pie chart",
  "src/components/charts/forecast-chart.tsx": "feat(charts): add forecast projection area chart",
  "src/components/dashboard/kpi-grid.tsx": "feat(dashboard): add animated KPI bento grid",
  "src/components/dashboard/health-meter.tsx": "feat(dashboard): add business health score meter",
  "src/components/dashboard/refresh-ai-button.tsx": "feat(dashboard): add refresh AI insights button",
  "src/components/crm/lead-kanban.tsx": "feat(crm): add drag-and-drop lead Kanban board",
  "src/components/ai/ai-assistant.tsx": "feat(ai): add slide-over AI copilot chat assistant",
};

function run(cmd) {
  execSync(cmd, { stdio: "inherit", cwd: new URL("..", import.meta.url).pathname });
}

function getFiles() {
  const modified = execSync("git diff --name-only", { encoding: "utf8" }).trim().split("\n").filter(Boolean);
  const untracked = execSync("git ls-files --others --exclude-standard", { encoding: "utf8" }).trim().split("\n").filter(Boolean);
  const extra = existsSync(".env.example") ? [".env.example"] : [];
  return [...new Set([...modified, ...untracked, ...extra])].sort();
}

const files = getFiles();
let count = 0;

for (const f of files) {
  if (!existsSync(f)) continue;
  const msg = messages[f] || `chore: add ${f.split("/").pop()} (${f})`;
  execSync(`${GIT} add "${f.replace(/"/g, '\\"')}"`, { stdio: "pipe" });
  execSync(`${GIT} commit -m "${msg.replace(/"/g, '\\"')}"`, { stdio: "pipe" });
  console.log(`✓ ${f}`);
  count++;
}

const total = execSync("git rev-list --count HEAD", { encoding: "utf8" }).trim();
console.log(`\nDone: ${count} new commits, ${total} total on main`);
