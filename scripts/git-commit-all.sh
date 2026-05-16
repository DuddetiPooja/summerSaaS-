#!/bin/bash
set -e
cd "$(dirname "$0")/.."

GIT="git -c user.name=Sahithya-Gandhe -c user.email=Sahithya-Gandhe@users.noreply.github.com"

commit_msg() {
  local f="$1"
  case "$f" in
    README.md) echo "docs: add summerSaaS project README with setup and demo credentials" ;;
    .gitignore) echo "chore: update gitignore for env files and Prisma generated client" ;;
    package.json) echo "chore: configure BizPulse AI dependencies and npm scripts" ;;
    package-lock.json) echo "chore: lock dependency versions for reproducible installs" ;;
    prisma.config.ts) echo "chore: add Prisma 7 config with dotenv and Neon datasource" ;;
    prisma/schema.prisma) echo "feat(db): add full Prisma schema for MSME business platform" ;;
    prisma/seed.ts) echo "feat(db): add seed script with 90-day demo transactional data" ;;
    .env.example) echo "chore: add environment variable template for local setup" ;;
    next.config.ts) echo "chore: add Next.js application configuration" ;;
    tsconfig.json) echo "chore: configure TypeScript compiler options" ;;
    postcss.config.mjs) echo "chore: configure PostCSS for Tailwind CSS v4" ;;
    eslint.config.mjs) echo "chore: configure ESLint for Next.js project" ;;
    src/auth.config.ts) echo "feat(auth): add edge-safe NextAuth config for middleware" ;;
    src/middleware.ts) echo "feat(auth): add route protection and RBAC middleware" ;;
    src/lib/prisma.ts) echo "feat(db): add Prisma client with PostgreSQL adapter for Neon" ;;
    src/lib/auth.ts) echo "feat(auth): implement credentials provider with JWT sessions" ;;
    src/lib/gemini.ts) echo "feat(ai): add Google Gemini client for JSON and text generation" ;;
    src/lib/utils.ts) echo "feat(ui): add shared utilities for currency and class names" ;;
    src/types/index.ts) echo "feat(types): add shared TypeScript types for business context" ;;
    src/types/next-auth.d.ts) echo "feat(auth): extend NextAuth session and JWT types" ;;
    src/store/ui-store.ts) echo "feat(ui): add Zustand store for sidebar and AI assistant" ;;
    src/data/industry-benchmarks.json) echo "feat(analytics): add MSME industry benchmark dataset" ;;
    src/actions/auth.ts) echo "feat(auth): add register, login, and forgot-password server actions" ;;
    src/actions/sales.ts) echo "feat(sales): add CRUD server actions for sales management" ;;
    src/actions/expenses.ts) echo "feat(expenses): add CRUD server actions for expense tracking" ;;
    src/actions/customers.ts) echo "feat(crm): add customer CRUD server actions" ;;
    src/actions/leads.ts) echo "feat(crm): add lead management and Kanban stage actions" ;;
    src/actions/ai.ts) echo "feat(ai): add refresh-all-AI pipeline server action" ;;
    src/actions/alerts.ts) echo "feat(alerts): add mark-alert-read server action" ;;
    src/actions/simulation.ts) echo "feat(ai): add business simulation server action" ;;
    src/validations/auth.ts) echo "feat(auth): add Zod schemas for authentication forms" ;;
    src/validations/sale.ts) echo "feat(sales): add Zod validation schema for sales" ;;
    src/validations/expense.ts) echo "feat(expenses): add Zod validation schema for expenses" ;;
    src/validations/customer.ts) echo "feat(crm): add Zod validation schema for customers" ;;
    src/validations/lead.ts) echo "feat(crm): add Zod validation schema for leads" ;;
    src/services/analytics/aggregator.ts) echo "feat(analytics): add business context aggregator for KPIs" ;;
    src/services/analytics/health-score.ts) echo "feat(analytics): implement business health score algorithm" ;;
    src/services/analytics/benchmarking.ts) echo "feat(analytics): add industry benchmarking comparisons" ;;
    src/services/forecast/engine.ts) echo "feat(forecast): add moving average and trend forecasting engine" ;;
    src/services/alerts/detector.ts) echo "feat(alerts): add rule-based smart alert detection" ;;
    src/services/ai/insight-engine.ts) echo "feat(ai): add Gemini-powered insight generation engine" ;;
    src/services/ai/decision-engine.ts) echo "feat(ai): add AI decision engine with impact scores" ;;
    src/services/ai/simulation.ts) echo "feat(ai): add what-if business simulation service" ;;
    src/services/ai/churn.ts) echo "feat(ai): add customer churn prediction heuristics" ;;
    src/app/layout.tsx) echo "feat(ui): configure root layout with theme and session providers" ;;
    src/app/globals.css) echo "feat(ui): add glassmorphism and neon design tokens" ;;
    src/app/page.tsx) echo "feat(marketing): add BizPulse AI landing page with pricing" ;;
    src/app/(auth)/layout.tsx) echo "feat(auth): add glassmorphism auth layout" ;;
    src/app/(auth)/login/page.tsx) echo "feat(auth): add login page route" ;;
    src/app/(auth)/register/page.tsx) echo "feat(auth): add registration page route" ;;
    src/app/(auth)/forgot-password/page.tsx) echo "feat(auth): add forgot password page route" ;;
    src/components/auth/login-form.tsx) echo "feat(auth): add login form with credentials sign-in" ;;
    src/components/auth/register-form.tsx) echo "feat(auth): add registration form component" ;;
    src/components/auth/forgot-form.tsx) echo "feat(auth): add forgot password form component" ;;
    src/app/(dashboard)/layout.tsx) echo "feat(dashboard): add protected dashboard shell layout" ;;
    src/app/(dashboard)/loading.tsx) echo "feat(ui): add dashboard loading skeleton state" ;;
    src/app/(dashboard)/error.tsx) echo "feat(ui): add dashboard error boundary" ;;
    src/app/(dashboard)/dashboard/page.tsx) echo "feat(dashboard): add main dashboard with KPIs and charts" ;;
    src/app/(dashboard)/dashboard/sales/page.tsx) echo "feat(sales): add sales management page" ;;
    src/app/(dashboard)/dashboard/sales/sales-client.tsx) echo "feat(sales): add sales table and CRUD client UI" ;;
    src/app/(dashboard)/dashboard/expenses/page.tsx) echo "feat(expenses): add expenses management page" ;;
    src/app/(dashboard)/dashboard/expenses/expenses-client.tsx) echo "feat(expenses): add expenses table and CRUD client UI" ;;
    src/app/(dashboard)/dashboard/customers/page.tsx) echo "feat(crm): add customers management page" ;;
    src/app/(dashboard)/dashboard/customers/customers-client.tsx) echo "feat(crm): add customers list and form client UI" ;;
    src/app/(dashboard)/dashboard/leads/page.tsx) echo "feat(crm): add leads Kanban page" ;;
    src/app/(dashboard)/dashboard/ai-insights/page.tsx) echo "feat(ai): add AI insights display page" ;;
    src/app/(dashboard)/dashboard/decisions/page.tsx) echo "feat(ai): add AI decisions page" ;;
    src/app/(dashboard)/dashboard/alerts/page.tsx) echo "feat(alerts): add smart alerts page" ;;
    src/app/(dashboard)/dashboard/alerts/mark-read-button.tsx) echo "feat(alerts): add mark-as-read button component" ;;
    src/app/(dashboard)/dashboard/benchmarking/page.tsx) echo "feat(analytics): add competitor benchmarking page" ;;
    src/app/(dashboard)/dashboard/simulations/page.tsx) echo "feat(ai): add business simulations page" ;;
    src/app/(dashboard)/dashboard/simulations/simulations-client.tsx) echo "feat(ai): add simulation form and results client UI" ;;
    src/app/(dashboard)/dashboard/forecasting/page.tsx) echo "feat(forecast): add revenue forecasting page" ;;
    src/app/(dashboard)/dashboard/reports/page.tsx) echo "feat(analytics): add business reports page" ;;
    src/app/(dashboard)/dashboard/settings/page.tsx) echo "feat(settings): add settings page with feature stubs" ;;
    src/app/api/auth/[...nextauth]/route.ts) echo "feat(auth): add NextAuth API route handlers" ;;
    src/app/api/alerts/route.ts) echo "feat(api): add alerts API for unread notification count" ;;
    src/app/api/ai/refresh/route.ts) echo "feat(api): add AI refresh endpoint with rate limiting" ;;
    src/app/api/ai/copilot/route.ts) echo "feat(api): add AI copilot chat endpoint" ;;
    src/components/layout/sidebar.tsx) echo "feat(ui): add collapsible dashboard sidebar navigation" ;;
    src/components/layout/top-nav.tsx) echo "feat(ui): add top navbar with search, alerts, and theme toggle" ;;
    src/components/providers/theme-provider.tsx) echo "feat(ui): add next-themes dark/light provider" ;;
    src/components/providers/session-provider.tsx) echo "feat(auth): add NextAuth session provider wrapper" ;;
    src/components/ui/button.tsx) echo "feat(ui): add Button component with gradient variants" ;;
    src/components/ui/input.tsx) echo "feat(ui): add Input component" ;;
    src/components/ui/label.tsx) echo "feat(ui): add Label component" ;;
    src/components/ui/card.tsx) echo "feat(ui): add GlassCard component with Framer Motion" ;;
    src/components/ui/badge.tsx) echo "feat(ui): add Badge component with severity variants" ;;
    src/components/ui/dialog.tsx) echo "feat(ui): add Dialog modal component" ;;
    src/components/ui/select.tsx) echo "feat(ui): add Select dropdown component" ;;
    src/components/ui/skeleton.tsx) echo "feat(ui): add Skeleton loading component" ;;
    src/components/ui/progress.tsx) echo "feat(ui): add Progress bar component for health meter" ;;
    src/components/charts/chart-wrapper.tsx) echo "feat(charts): add Recharts responsive container wrapper" ;;
    src/components/charts/revenue-chart.tsx) echo "feat(charts): add revenue area chart component" ;;
    src/components/charts/expense-chart.tsx) echo "feat(charts): add expense bar chart component" ;;
    src/components/charts/profit-chart.tsx) echo "feat(charts): add profit line chart component" ;;
    src/components/charts/customer-chart.tsx) echo "feat(charts): add customer growth pie chart" ;;
    src/components/charts/forecast-chart.tsx) echo "feat(charts): add forecast projection area chart" ;;
    src/components/dashboard/kpi-grid.tsx) echo "feat(dashboard): add animated KPI bento grid" ;;
    src/components/dashboard/health-meter.tsx) echo "feat(dashboard): add business health score meter" ;;
    src/components/dashboard/refresh-ai-button.tsx) echo "feat(dashboard): add refresh AI insights button" ;;
    src/components/crm/lead-kanban.tsx) echo "feat(crm): add drag-and-drop lead Kanban board" ;;
    src/components/ai/ai-assistant.tsx) echo "feat(ai): add slide-over AI copilot chat assistant" ;;
    *)
      local dir=$(dirname "$f")
      local base=$(basename "$f")
      echo "chore: add ${base} in ${dir}"
      ;;
  esac
}

# Collect files: modified tracked + untracked
files=()
while IFS= read -r f; do [ -n "$f" ] && files+=("$f"); done < <(git diff --name-only)
while IFS= read -r f; do [ -n "$f" ] && files+=("$f"); done < <(git ls-files --others --exclude-standard)
[ -f .env.example ] && files+=(".env.example")

# Sort and dedupe
IFS=$'\n' sorted=($(printf '%s\n' "${files[@]}" | sort -u))

for f in "${sorted[@]}"; do
  [ -f "$f" ] || continue
  msg=$(commit_msg "$f")
  $GIT add "$f"
  $GIT commit -m "$msg"
  echo "✓ $f"
done

echo "Done: $(git rev-list --count HEAD) commits on $(git branch --show-current)"
