import { prisma } from "@/lib/prisma";
import { buildBusinessContext } from "@/services/analytics/aggregator";
import { generateJSON, isGeminiConfigured } from "@/lib/gemini";
import type { GeminiDecisionResponse } from "@/types";
import type { DecisionPriority } from "@/generated/prisma";

const SYSTEM = `You are BizPulse AI decision engine for MSME businesses.
Generate actionable business decisions with estimated impact and confidence scores.
Respond ONLY with valid JSON.`;

export async function generateAIDecisions(organizationId: string) {
  const ctx = await buildBusinessContext(organizationId);

  if (!isGeminiConfigured()) {
    return createFallbackDecisions(organizationId, ctx);
  }

  const prompt = `Based on this business data, generate 3-5 actionable decisions.

Revenue Growth: ${ctx.revenueGrowth.toFixed(1)}%
Net Profit: ₹${ctx.netProfit.toFixed(0)}
Retention: ${ctx.retentionRate.toFixed(1)}%
Top Products: ${JSON.stringify(ctx.topProducts)}
Lead Conversion: ${ctx.leadConversion.toFixed(1)}%
Anomalies: ${JSON.stringify(ctx.anomalies)}

Return JSON:
{
  "decisions": [{
    "title": "string",
    "description": "string",
    "impact": "e.g. Potential revenue increase: +14%",
    "confidence": 0.87,
    "priority": "LOW|MEDIUM|HIGH|URGENT",
    "actions": ["action1", "action2"]
  }]
}`;

  try {
    const response = await generateJSON<GeminiDecisionResponse>(prompt, SYSTEM);
    await prisma.aIDecision.deleteMany({
      where: { organizationId, createdAt: { lt: new Date(Date.now() - 86400000 * 7) } },
    });

    for (const d of response.decisions || []) {
      await prisma.aIDecision.create({
        data: {
          organizationId,
          title: d.title,
          description: d.description,
          impact: d.impact,
          confidence: d.confidence,
          priority: d.priority as DecisionPriority,
          actions: d.actions,
        },
      });
    }
    return response.decisions?.length || 0;
  } catch {
    return createFallbackDecisions(organizationId, ctx);
  }
}

async function createFallbackDecisions(
  organizationId: string,
  ctx: Awaited<ReturnType<typeof buildBusinessContext>>
) {
  const decisions = [];

  if (ctx.topProducts[0]) {
    decisions.push({
      title: `Increase inventory for ${ctx.topProducts[0].name}`,
      description: `Demand for ${ctx.topProducts[0].name} is strong with ₹${ctx.topProducts[0].revenue.toFixed(0)} in sales.`,
      impact: "Potential revenue increase: +10-15%",
      confidence: 0.82,
      priority: "HIGH" as DecisionPriority,
      actions: ["Restock top product", "Create bundle offers", "Feature in marketing"],
    });
  }

  if (ctx.inactiveCustomers > 3) {
    decisions.push({
      title: "Launch customer win-back campaign",
      description: `${ctx.inactiveCustomers} customers haven't purchased in 14+ days.`,
      impact: "Potential retention improvement: +20%",
      confidence: 0.75,
      priority: "HIGH" as DecisionPriority,
      actions: ["Send personalized offers", "Call top inactive customers", "Create loyalty rewards"],
    });
  }

  if (ctx.leadConversion < 20) {
    decisions.push({
      title: "Optimize lead follow-up process",
      description: `Current lead conversion is ${ctx.leadConversion.toFixed(1)}%, below industry average.`,
      impact: "Potential conversion increase: +8%",
      confidence: 0.78,
      priority: "MEDIUM" as DecisionPriority,
      actions: ["Set daily follow-up reminders", "Improve proposal templates", "Train sales staff"],
    });
  }

  for (const d of decisions) {
    await prisma.aIDecision.create({
      data: { organizationId, ...d, actions: d.actions },
    });
  }
  return decisions.length;
}
