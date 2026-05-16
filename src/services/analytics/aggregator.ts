import { prisma } from "@/lib/prisma";
import { subDays, startOfMonth, format, eachMonthOfInterval } from "date-fns";
import type { BusinessContext } from "@/types";

export async function buildBusinessContext(organizationId: string): Promise<BusinessContext> {
  const now = new Date();
  const days90 = subDays(now, 90);
  const days30 = subDays(now, 30);
  const days60 = subDays(now, 60);

  const [sales, expenses, customers, leads] = await Promise.all([
    prisma.sale.findMany({
      where: { organizationId, date: { gte: days90 } },
      orderBy: { date: "asc" },
    }),
    prisma.expense.findMany({
      where: { organizationId, date: { gte: days90 } },
    }),
    prisma.customer.findMany({ where: { organizationId } }),
    prisma.lead.findMany({ where: { organizationId } }),
  ]);

  const totalRevenue = sales.reduce((s, x) => s + x.amount, 0);
  const totalExpenses = expenses.reduce((s, x) => s + x.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const sales30 = sales.filter((s) => s.date >= days30);
  const salesPrev30 = sales.filter((s) => s.date >= days60 && s.date < days30);
  const rev30 = sales30.reduce((s, x) => s + x.amount, 0);
  const revPrev30 = salesPrev30.reduce((s, x) => s + x.amount, 0);
  const revenueGrowth = revPrev30 > 0 ? ((rev30 - revPrev30) / revPrev30) * 100 : 0;

  const exp30 = expenses.filter((e) => e.date >= days30).reduce((s, x) => s + x.amount, 0);
  const expPrev30 = expenses
    .filter((e) => e.date >= days60 && e.date < days30)
    .reduce((s, x) => s + x.amount, 0);
  const expenseGrowth = expPrev30 > 0 ? ((exp30 - expPrev30) / expPrev30) * 100 : 0;

  const activeCustomers = customers.filter(
    (c) => c.lastPurchaseDate && c.lastPurchaseDate >= days30
  ).length;
  const retentionRate =
    customers.length > 0 ? (activeCustomers / customers.length) * 100 : 0;

  const wonLeads = leads.filter((l) => l.stage === "WON").length;
  const closedLeads = leads.filter((l) => l.stage === "WON" || l.stage === "LOST").length;
  const leadConversion = closedLeads > 0 ? (wonLeads / closedLeads) * 100 : 0;

  const productMap = new Map<string, { revenue: number; count: number }>();
  for (const s of sales) {
    const cur = productMap.get(s.productName) || { revenue: 0, count: 0 };
    cur.revenue += s.amount;
    cur.count += s.quantity;
    productMap.set(s.productName, cur);
  }
  const topProducts = [...productMap.entries()]
    .map(([name, d]) => ({ name, ...d }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const catMap = new Map<string, number>();
  for (const e of expenses) {
    catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
  }
  const topCategories = [...catMap.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const months = eachMonthOfInterval({ start: days90, end: now });
  const monthlyRevenue = months.map((m) => {
    const start = startOfMonth(m);
    const end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    const rev = sales
      .filter((s) => s.date >= start && s.date <= end)
      .reduce((sum, s) => sum + s.amount, 0);
    const exp = expenses
      .filter((e) => e.date >= start && e.date <= end)
      .reduce((sum, e) => sum + e.amount, 0);
    return { month: format(m, "MMM yyyy"), revenue: rev, expenses: exp };
  });

  const expenseByCategory = [...catMap.entries()].map(([category, amount]) => ({
    category,
    amount,
  }));

  const leadsByStage: Record<string, number> = {};
  for (const l of leads) {
    leadsByStage[l.stage] = (leadsByStage[l.stage] || 0) + 1;
  }

  const inactiveCustomers = customers.filter(
    (c) => !c.lastPurchaseDate || c.lastPurchaseDate < subDays(now, 14)
  ).length;

  const anomalies: string[] = [];
  if (revenueGrowth < -10) anomalies.push(`Revenue declined ${Math.abs(revenueGrowth).toFixed(1)}% vs prior 30 days`);
  if (expenseGrowth > 20 && revenueGrowth < 5)
    anomalies.push(`Expenses up ${expenseGrowth.toFixed(1)}% without matching revenue growth`);
  if (inactiveCustomers > customers.length * 0.3)
    anomalies.push(`${inactiveCustomers} customers inactive for 14+ days`);

  // Tuesday dip detection
  const byDay = [0, 0, 0, 0, 0, 0, 0];
  const byDayCount = [0, 0, 0, 0, 0, 0, 0];
  for (const s of sales) {
    const d = s.date.getDay();
    byDay[d] += s.amount;
    byDayCount[d]++;
  }
  const avgByDay = byDay.map((t, i) => (byDayCount[i] > 0 ? t / byDayCount[i] : 0));
  const overallAvg = avgByDay.reduce((a, b) => a + b, 0) / 7;
  if (avgByDay[2] < overallAvg * 0.7 && byDayCount[2] > 2) {
    anomalies.push("Revenue consistently lower on Tuesdays");
  }

  return {
    period: "90 days",
    totalRevenue,
    totalExpenses,
    netProfit,
    revenueGrowth,
    expenseGrowth,
    activeCustomers,
    retentionRate,
    leadConversion,
    topProducts,
    topCategories,
    monthlyRevenue,
    expenseByCategory,
    leadsByStage,
    inactiveCustomers,
    anomalies,
  };
}

export async function getDashboardKPIs(organizationId: string) {
  const ctx = await buildBusinessContext(organizationId);
  const health = await prisma.businessHealth.findFirst({
    where: { organizationId },
    orderBy: { computedAt: "desc" },
  });

  const customerCount = await prisma.customer.count({ where: { organizationId } });

  return {
    totalRevenue: ctx.totalRevenue,
    netProfit: ctx.netProfit,
    monthlyExpenses: ctx.monthlyRevenue.at(-1)?.expenses ?? 0,
    activeCustomers: ctx.activeCustomers,
    totalCustomers: customerCount,
    conversionRate: ctx.leadConversion,
    healthScore: health?.score ?? 0,
    healthStatus: health?.status ?? "RISKY",
    revenueGrowth: ctx.revenueGrowth,
  };
}
