import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ForecastChart } from "@/components/charts/forecast-chart";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { RefreshAIButton } from "@/components/dashboard/refresh-ai-button";

export default async function ForecastingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const forecasts = await prisma.forecast.findMany({
    where: { organizationId: session.user.organizationId, metric: "REVENUE" },
    orderBy: { period: "asc" },
    take: 12,
  });

  const chartData = forecasts.map((f) => ({
    period: format(f.period, "MMM yyyy"),
    predictedValue: f.predictedValue,
    confidence: f.confidence,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Forecasting</h1>
          <p className="text-muted">6-month revenue projections</p>
        </div>
        <RefreshAIButton />
      </div>
      <div className="glass-card p-6">
        <ForecastChart data={chartData.length ? chartData : [{ period: "N/A", predictedValue: 0, confidence: 0 }]} />
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {forecasts.map((f) => (
          <div key={f.id} className="glass-card p-4">
            <p className="text-sm text-muted">{format(f.period, "MMMM yyyy")}</p>
            <p className="text-xl font-bold">{formatCurrency(f.predictedValue)}</p>
            <p className="text-xs text-muted">{(f.confidence * 100).toFixed(0)}% confidence</p>
          </div>
        ))}
      </div>
    </div>
  );
}
