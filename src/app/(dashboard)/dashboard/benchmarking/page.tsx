import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getBenchmarkComparisons } from "@/services/analytics/benchmarking";
import { Badge } from "@/components/ui/badge";

export default async function BenchmarkingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const metrics = await getBenchmarkComparisons(session.user.organizationId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Benchmarking</h1>
        <p className="text-muted">Compare your metrics against industry averages</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.metric} className="glass-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{m.metric}</h3>
              <Badge variant={m.status === "above" ? "success" : m.status === "below" ? "warning" : "secondary"}>
                {m.status}
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold neon-text">{m.yourValue.toFixed(1)}{m.unit}</p>
                <p className="text-xs text-muted">You</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{m.industryAvg.toFixed(1)}{m.unit}</p>
                <p className="text-xs text-muted">Industry</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
