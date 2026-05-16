import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { buildBusinessContext } from "@/services/analytics/aggregator";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const ctx = await buildBusinessContext(session.user.organizationId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted">Executive summary for {session.user.businessName}</p>
      </div>
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">90-Day Business Summary</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><p className="text-xs text-muted">Revenue</p><p className="text-xl font-bold">{formatCurrency(ctx.totalRevenue)}</p></div>
          <div><p className="text-xs text-muted">Expenses</p><p className="text-xl font-bold">{formatCurrency(ctx.totalExpenses)}</p></div>
          <div><p className="text-xs text-muted">Net Profit</p><p className="text-xl font-bold">{formatCurrency(ctx.netProfit)}</p></div>
          <div><p className="text-xs text-muted">Revenue Growth</p><p className="text-xl font-bold">{formatPercent(ctx.revenueGrowth)}</p></div>
        </div>
        {ctx.anomalies.length > 0 && (
          <div>
            <h3 className="font-medium mb-2">Anomalies Detected</h3>
            <ul className="list-disc list-inside text-sm text-muted space-y-1">
              {ctx.anomalies.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        )}
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" /> Export PDF (coming soon)
        </Button>
      </div>
    </div>
  );
}
