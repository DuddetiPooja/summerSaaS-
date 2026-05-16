import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDashboardKPIs, buildBusinessContext } from "@/services/analytics/aggregator";
import { prisma } from "@/lib/prisma";
import { KPIGrid } from "@/components/dashboard/kpi-grid";
import { HealthMeter } from "@/components/dashboard/health-meter";
import { RefreshAIButton } from "@/components/dashboard/refresh-ai-button";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { ExpenseChart } from "@/components/charts/expense-chart";
import { ProfitChart } from "@/components/charts/profit-chart";
import { CustomerChart } from "@/components/charts/customer-chart";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const orgId = session.user.organizationId;
  const [kpis, ctx, health, insights] = await Promise.all([
    getDashboardKPIs(orgId),
    buildBusinessContext(orgId),
    prisma.businessHealth.findFirst({
      where: { organizationId: orgId },
      orderBy: { computedAt: "desc" },
    }),
    prisma.aIInsight.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const customerSegments = [
    { name: "Active", value: ctx.activeCustomers },
    { name: "Inactive", value: Math.max(0, ctx.inactiveCustomers) },
  ].filter((s) => s.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted">Welcome back, {session.user.businessName}</p>
        </div>
        <RefreshAIButton />
      </div>

      <KPIGrid kpis={kpis} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="mb-4 font-semibold">Revenue Trend</h3>
          <RevenueChart data={ctx.monthlyRevenue.map((m) => ({ month: m.month, revenue: m.revenue }))} />
        </div>
        <HealthMeter
          score={health?.score ?? kpis.healthScore}
          status={health?.status ?? kpis.healthStatus}
          recommendations={health?.recommendations}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h3 className="mb-4 font-semibold">Profit vs Expenses</h3>
          <ProfitChart data={ctx.monthlyRevenue} />
        </div>
        <div className="glass-card p-6">
          <h3 className="mb-4 font-semibold">Expenses by Category</h3>
          <ExpenseChart data={ctx.expenseByCategory.slice(0, 6)} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h3 className="mb-4 font-semibold">Customer Activity</h3>
          <CustomerChart data={customerSegments.length ? customerSegments : [{ name: "No data", value: 1 }]} />
        </div>
        <div className="glass-card p-6">
          <h3 className="mb-4 font-semibold">Latest AI Insights</h3>
          <div className="space-y-3">
            {insights.length === 0 ? (
              <p className="text-sm text-muted">No insights yet. Click Refresh AI Insights.</p>
            ) : (
              insights.map((ins) => (
                <div key={ins.id} className="rounded-xl border border-card-border p-3">
                  <p className="font-medium text-sm">{ins.title}</p>
                  <p className="mt-1 text-xs text-muted line-clamp-2">{ins.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
