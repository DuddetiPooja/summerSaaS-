import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";
import { buildBusinessContext } from "@/services/analytics/aggregator";
import type { AlertSeverity } from "@/generated/prisma";

type AlertInput = {
  title: string;
  message: string;
  severity: AlertSeverity;
  sourceType: string;
  aiExplanation?: string;
};

export async function detectAlerts(organizationId: string) {
  const ctx = await buildBusinessContext(organizationId);
  const alerts: AlertInput[] = [];
  const now = new Date();
  const days7 = subDays(now, 7);
  const days14 = subDays(now, 14);

  if (ctx.revenueGrowth < -15) {
    alerts.push({
      title: "Significant Revenue Drop",
      message: `Revenue declined ${Math.abs(ctx.revenueGrowth).toFixed(1)}% in the last 30 days.`,
      severity: "CRITICAL",
      sourceType: "revenue",
    });
  } else if (ctx.revenueGrowth < -5) {
    alerts.push({
      title: "Revenue Decline Detected",
      message: `Revenue is down ${Math.abs(ctx.revenueGrowth).toFixed(1)}% compared to prior period.`,
      severity: "HIGH",
      sourceType: "revenue",
    });
  }

  if (ctx.expenseGrowth > 25 && ctx.revenueGrowth < 5) {
    alerts.push({
      title: "Expense Spike Without Revenue Growth",
      message: `Expenses increased ${ctx.expenseGrowth.toFixed(1)}% while revenue grew only ${ctx.revenueGrowth.toFixed(1)}%.`,
      severity: "HIGH",
      sourceType: "expense",
    });
  }

  if (ctx.inactiveCustomers > 5) {
    alerts.push({
      title: "Customer Inactivity Alert",
      message: `${ctx.inactiveCustomers} customers have been inactive for 14+ days.`,
      severity: "MEDIUM",
      sourceType: "customer",
    });
  }

  const stagnantLeads = await prisma.lead.count({
    where: {
      organizationId,
      stage: { in: ["NEW", "CONTACTED"] },
      updatedAt: { lt: days14 },
    },
  });
  if (stagnantLeads > 3) {
    alerts.push({
      title: "Stagnant Leads",
      message: `${stagnantLeads} leads have had no activity for 14+ days.`,
      severity: "MEDIUM",
      sourceType: "lead",
    });
  }

  const inventories = await prisma.inventory.findMany({
    where: { organizationId },
    include: { product: true },
  });
  for (const inv of inventories) {
    if (inv.stock <= inv.reorderLevel) {
      alerts.push({
        title: "Low Stock Alert",
        message: `${inv.product.name} stock (${inv.stock}) is at or below reorder level (${inv.reorderLevel}).`,
        severity: "HIGH",
        sourceType: "inventory",
      });
    }
  }

  const recentSales = await prisma.sale.aggregate({
    where: { organizationId, date: { gte: days7 } },
    _sum: { amount: true },
  });
  const prevSales = await prisma.sale.aggregate({
    where: {
      organizationId,
      date: { gte: subDays(days7, 7), lt: days7 },
    },
    _sum: { amount: true },
  });
  const recent = recentSales._sum.amount || 0;
  const prev = prevSales._sum.amount || 0;
  if (prev > 0 && recent < prev * 0.7) {
    alerts.push({
      title: "Weekly Sales Drop",
      message: `This week's sales are ${(((prev - recent) / prev) * 100).toFixed(0)}% lower than last week.`,
      severity: "HIGH",
      sourceType: "sales",
    });
  }

  for (const anomaly of ctx.anomalies) {
    alerts.push({
      title: "Pattern Anomaly",
      message: anomaly,
      severity: "MEDIUM",
      sourceType: "anomaly",
    });
  }

  // Clear old unread duplicates and create new
  for (const alert of alerts) {
    const existing = await prisma.alert.findFirst({
      where: {
        organizationId,
        title: alert.title,
        readAt: null,
        createdAt: { gte: subDays(now, 1) },
      },
    });
    if (!existing) {
      await prisma.alert.create({
        data: { ...alert, organizationId },
      });
    }
  }

  return alerts.length;
}

export async function getUnreadAlerts(organizationId: string, limit = 10) {
  return prisma.alert.findMany({
    where: { organizationId, readAt: null },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
