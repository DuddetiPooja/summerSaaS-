import { prisma } from "@/lib/prisma";
import { addMonths, startOfMonth } from "date-fns";
import type { ForecastMetric } from "@/generated/prisma";

export function movingAverage(values: number[], window = 3): number {
  if (values.length === 0) return 0;
  const slice = values.slice(-window);
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

export function linearRegression(values: number[]): { slope: number; intercept: number } {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] || 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumX2 += i * i;
  }
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX) || 0;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export function forecastSeries(values: number[], periods = 6): number[] {
  const { slope, intercept } = linearRegression(values);
  const n = values.length;
  const forecasts: number[] = [];
  for (let i = 0; i < periods; i++) {
    const pred = intercept + slope * (n + i);
    const ma = movingAverage([...values, ...forecasts]);
    forecasts.push(Math.max(0, (pred + ma) / 2));
  }
  return forecasts;
}

export async function generateForecasts(organizationId: string) {
  const sales = await prisma.sale.groupBy({
    by: ["date"],
    where: { organizationId },
    _sum: { amount: true },
  });

  const monthlyRev = aggregateMonthly(
    sales.map((s) => ({ date: s.date, value: s._sum.amount || 0 }))
  );

  const expenses = await prisma.expense.groupBy({
    by: ["date"],
    where: { organizationId },
    _sum: { amount: true },
  });

  const monthlyExp = aggregateMonthly(
    expenses.map((e) => ({ date: e.date, value: e._sum.amount || 0 }))
  );

  const customerGrowth = await getCustomerGrowthSeries(organizationId);

  const revValues = monthlyRev.map((m) => m.value);
  const expValues = monthlyExp.map((m) => m.value);

  const revForecast = forecastSeries(revValues, 6);
  const expForecast = forecastSeries(expValues, 6);
  const custForecast = forecastSeries(customerGrowth, 6);

  await prisma.forecast.deleteMany({ where: { organizationId } });

  const now = startOfMonth(new Date());
  const records = [];

  for (let i = 0; i < 6; i++) {
    const period = addMonths(now, i + 1);
    records.push(
      { metric: "REVENUE" as ForecastMetric, period, predictedValue: revForecast[i], confidence: 0.75 },
      { metric: "EXPENSE" as ForecastMetric, period, predictedValue: expForecast[i], confidence: 0.7 },
      { metric: "CUSTOMERS" as ForecastMetric, period, predictedValue: custForecast[i], confidence: 0.65 }
    );
  }

  await prisma.forecast.createMany({
    data: records.map((r) => ({ ...r, organizationId })),
  });

  return records;
}

function aggregateMonthly(data: { date: Date; value: number }[]) {
  const map = new Map<string, number>();
  for (const d of data) {
    const key = `${d.date.getFullYear()}-${d.date.getMonth()}`;
    map.set(key, (map.get(key) || 0) + d.value);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => ({ value }));
}

async function getCustomerGrowthSeries(organizationId: string): Promise<number[]> {
  const customers = await prisma.customer.findMany({
    where: { organizationId },
    select: { createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  const map = new Map<string, number>();
  for (const c of customers) {
    const key = `${c.createdAt.getFullYear()}-${c.createdAt.getMonth()}`;
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.values()];
}

export async function getForecastChartData(organizationId: string) {
  const forecasts = await prisma.forecast.findMany({
    where: { organizationId },
    orderBy: { period: "asc" },
  });

  const revenue = forecasts.filter((f) => f.metric === "REVENUE");
  const expense = forecasts.filter((f) => f.metric === "EXPENSE");

  return {
    revenue: revenue.map((f) => ({
      period: f.period.toISOString().slice(0, 7),
      value: f.predictedValue,
      confidence: f.confidence,
    })),
    expense: expense.map((f) => ({
      period: f.period.toISOString().slice(0, 7),
      value: f.predictedValue,
      confidence: f.confidence,
    })),
  };
}
