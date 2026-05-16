import benchmarks from "@/data/industry-benchmarks.json";
import { buildBusinessContext } from "./aggregator";
import type { BenchmarkComparison } from "@/types";

type BenchmarkData = Record<string, {
  revenueGrowth: number;
  retentionRate: number;
  expenseRatio: number;
  leadConversion: number;
  profitMargin: number;
}>;

export async function getBenchmarkComparisons(
  organizationId: string,
  industry = "retail"
): Promise<BenchmarkComparison[]> {
  const ctx = await buildBusinessContext(organizationId);
  const data = (benchmarks as BenchmarkData)[industry] || (benchmarks as BenchmarkData).default;

  const expenseRatio =
    ctx.totalRevenue > 0 ? (ctx.totalExpenses / ctx.totalRevenue) * 100 : 100;
  const profitMargin =
    ctx.totalRevenue > 0 ? (ctx.netProfit / ctx.totalRevenue) * 100 : 0;

  const metrics: BenchmarkComparison[] = [
    {
      metric: "Revenue Growth",
      yourValue: ctx.revenueGrowth,
      industryAvg: data.revenueGrowth,
      unit: "%",
      status: compare(ctx.revenueGrowth, data.revenueGrowth),
    },
    {
      metric: "Customer Retention",
      yourValue: ctx.retentionRate,
      industryAvg: data.retentionRate,
      unit: "%",
      status: compare(ctx.retentionRate, data.retentionRate),
    },
    {
      metric: "Expense Ratio",
      yourValue: expenseRatio,
      industryAvg: data.expenseRatio,
      unit: "%",
      status: compare(data.expenseRatio, expenseRatio), // lower is better
    },
    {
      metric: "Lead Conversion",
      yourValue: ctx.leadConversion,
      industryAvg: data.leadConversion,
      unit: "%",
      status: compare(ctx.leadConversion, data.leadConversion),
    },
    {
      metric: "Profit Margin",
      yourValue: profitMargin,
      industryAvg: data.profitMargin,
      unit: "%",
      status: compare(profitMargin, data.profitMargin),
    },
  ];

  return metrics;
}

function compare(yours: number, benchmark: number): "above" | "below" | "equal" {
  const diff = yours - benchmark;
  if (Math.abs(diff) < 1) return "equal";
  return diff > 0 ? "above" : "below";
}
