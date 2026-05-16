import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { RefreshAIButton } from "@/components/dashboard/refresh-ai-button";
import type { InsightSeverity } from "@/generated/prisma";

const severityVariant: Record<InsightSeverity, "low" | "medium" | "high" | "critical"> = {
  LOW: "low", MEDIUM: "medium", HIGH: "high", CRITICAL: "critical",
};

export default async function AIInsightsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const insights = await prisma.aIInsight.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">AI Insights</h1>
          <p className="text-muted">Gemini-powered analysis of your business data</p>
        </div>
        <RefreshAIButton />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {insights.map((ins) => (
          <article key={ins.id} className="glass-card p-5">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{ins.type}</Badge>
              <Badge variant={severityVariant[ins.severity]}>{ins.severity}</Badge>
            </div>
            <h3 className="mt-3 font-semibold">{ins.title}</h3>
            <p className="mt-2 text-sm text-muted">{ins.body}</p>
            {ins.recommendation && (
              <p className="mt-3 rounded-lg bg-primary/10 p-3 text-sm">{ins.recommendation}</p>
            )}
          </article>
        ))}
      </div>
      {insights.length === 0 && (
        <p className="text-center text-muted glass-card p-8">No insights yet. Run AI refresh from the dashboard.</p>
      )}
    </div>
  );
}
