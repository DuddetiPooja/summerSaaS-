import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { RefreshAIButton } from "@/components/dashboard/refresh-ai-button";

export default async function DecisionsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const decisions = await prisma.aIDecision.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">AI Decisions</h1>
          <p className="text-muted">Prioritized recommendations for growth</p>
        </div>
        <RefreshAIButton />
      </div>
      <div className="space-y-4">
        {decisions.map((d) => {
          const actions = Array.isArray(d.actions) ? (d.actions as string[]) : [];
          return (
            <article key={d.id} className="glass-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{d.priority}</Badge>
                <span className="text-xs text-muted">Confidence: {(d.confidence * 100).toFixed(0)}%</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold">{d.title}</h3>
              <p className="mt-1 text-sm text-muted">{d.description}</p>
              <p className="mt-2 text-sm"><strong>Impact:</strong> {d.impact}</p>
              {actions.length > 0 && (
                <ul className="mt-3 list-inside list-disc text-sm text-muted">
                  {actions.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              )}
            </article>
          );
        })}
      </div>
      {decisions.length === 0 && <p className="text-muted">No decisions generated yet.</p>}
    </div>
  );
}
