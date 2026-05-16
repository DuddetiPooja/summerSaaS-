import { prisma } from "@/lib/prisma";
import { buildBusinessContext } from "./aggregator";
import type { HealthFactors } from "@/types";
import type { HealthStatus } from "@/generated/prisma";

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

function getStatus(score: number): HealthStatus {
  if (score >= 85) return "EXCELLENT";
  if (score >= 70) return "HEALTHY";
  if (score >= 50) return "RISKY";
  return "CRITICAL";
}

export function computeHealthScore(factors: HealthFactors): number {
  const rg = clamp(factors.revenueGrowth + 50, 0, 100);
  const cr = clamp(factors.retentionRate, 0, 100);
  const er = clamp(100 - factors.expenseRatio, 0, 100);
  const lc = clamp(factors.leadConversion * 3, 0, 100);
  const pt = clamp(factors.profitTrend + 50, 0, 100);

  const score = rg * 0.25 + cr * 0.25 + er * 0.2 + lc * 0.15 + pt * 0.15;
  return Math.round(clamp(score));
}

export async function updateBusinessHealth(organizationId: string) {
  const ctx = await buildBusinessContext(organizationId);
  const expenseRatio =
    ctx.totalRevenue > 0 ? (ctx.totalExpenses / ctx.totalRevenue) * 100 : 100;
  const profitTrend =
    ctx.totalRevenue > 0 ? (ctx.netProfit / ctx.totalRevenue) * 100 : 0;

  const factors: HealthFactors = {
    revenueGrowth: ctx.revenueGrowth,
    retentionRate: ctx.retentionRate,
    expenseRatio,
    leadConversion: ctx.leadConversion,
    profitTrend,
  };

  const score = computeHealthScore(factors);
  const status = getStatus(score);

  const recommendations = generateRecommendations(factors, score);

  return prisma.businessHealth.create({
    data: {
      organizationId,
      score,
      status,
      factors: factors as object,
      recommendations,
    },
  });
}

function generateRecommendations(factors: HealthFactors, score: number): string {
  const tips: string[] = [];
  if (factors.revenueGrowth < 0) tips.push("Focus on sales campaigns to reverse revenue decline.");
  if (factors.retentionRate < 50) tips.push("Launch customer retention program for inactive buyers.");
  if (factors.expenseRatio > 80) tips.push("Review and cut non-essential expenses.");
  if (factors.leadConversion < 15) tips.push("Improve lead follow-up and proposal quality.");
  if (score >= 85) tips.push("Business is performing excellently. Consider expansion opportunities.");
  return tips.join(" ") || "Monitor key metrics weekly.";
}

export async function getLatestHealth(organizationId: string) {
  return prisma.businessHealth.findFirst({
    where: { organizationId },
    orderBy: { computedAt: "desc" },
  });
}
