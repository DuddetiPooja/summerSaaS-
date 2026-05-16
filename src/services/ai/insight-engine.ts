import { prisma } from "@/lib/prisma";
import { buildBusinessContext } from "@/services/analytics/aggregator";
import { generateJSON, isGeminiConfigured } from "@/lib/gemini";
import { hashTopic } from "@/lib/utils";
import type { GeminiInsightResponse } from "@/types";
import type { InsightType, InsightSeverity } from "@/generated/prisma";

const SYSTEM = `You are BizPulse AI, an expert MSME business analyst. 
Respond ONLY with valid JSON matching the requested schema. Be specific with numbers from the data.`;

export async function generateAIInsights(organizationId: string) {
  const ctx = await buildBusinessContext(organizationId);

  // Deterministic insights first
  await createDeterministicInsights(organizationId, ctx);

  if (!isGeminiConfigured()) {
    return { generated: 0, message: "Gemini API key not configured" };
  }

  const prompt = `Analyze this MSME business data and generate insights.

Revenue (90d): ₹${ctx.totalRevenue.toFixed(0)}
Expenses (90d): ₹${ctx.totalExpenses.toFixed(0)}
Net Profit: ₹${ctx.netProfit.toFixed(0)}
Revenue Growth (30d): ${ctx.revenueGrowth.toFixed(1)}%
Expense Growth (30d): ${ctx.expenseGrowth.toFixed(1)}%
Active Customers: ${ctx.activeCustomers}
Retention Rate: ${ctx.retentionRate.toFixed(1)}%
Lead Conversion: ${ctx.leadConversion.toFixed(1)}%
Inactive Customers: ${ctx.inactiveCustomers}
Top Products: ${JSON.stringify(ctx.topProducts)}
Top Expense Categories: ${JSON.stringify(ctx.topCategories)}
Monthly Trends: ${JSON.stringify(ctx.monthlyRevenue)}
Leads by Stage: ${JSON.stringify(ctx.leadsByStage)}
Anomalies: ${JSON.stringify(ctx.anomalies)}

Return JSON:
{
  "insights": [{"type":"REVENUE|EXPENSE|CUSTOMER|PRODUCT|LEAD|RISK|OPPORTUNITY|FORECAST","title":"string","body":"string","severity":"LOW|MEDIUM|HIGH|CRITICAL","recommendation":"string"}],
  "risks": ["string"],
  "opportunities": ["string"],
  "forecastSummary": "string"
}
Generate 4-6 specific, actionable insights.`;

  try {
    const response = await generateJSON<GeminiInsightResponse>(prompt, SYSTEM);

    let count = 0;
    for (const insight of response.insights || []) {
      const topicHash = hashTopic(insight.title);
      const existing = await prisma.aIInsight.findFirst({
        where: { organizationId, topicHash, createdAt: { gte: new Date(Date.now() - 86400000) } },
      });
      if (existing) continue;

      await prisma.aIInsight.create({
        data: {
          organizationId,
          type: (insight.type as InsightType) || "OPPORTUNITY",
          title: insight.title,
          body: insight.body,
          severity: (insight.severity as InsightSeverity) || "MEDIUM",
          recommendation: insight.recommendation,
          topicHash,
          metadata: { source: "gemini" },
        },
      });
      count++;
    }

    return { generated: count, forecastSummary: response.forecastSummary };
  } catch (error) {
    console.error("Gemini insight error:", error);
    return { generated: 0, error: String(error) };
  }
}

async function createDeterministicInsights(
  organizationId: string,
  ctx: Awaited<ReturnType<typeof buildBusinessContext>>
) {
  const insights: {
    type: InsightType;
    title: string;
    body: string;
    severity: InsightSeverity;
    recommendation: string;
  }[] = [];

  if (ctx.revenueGrowth < -10) {
    insights.push({
      type: "REVENUE",
      title: "Revenue Decline Detected",
      body: `Revenue dropped ${Math.abs(ctx.revenueGrowth).toFixed(1)}% compared to the previous 30-day period.`,
      severity: "HIGH",
      recommendation: "Review pricing, run promotions, and analyze underperforming days.",
    });
  }

  if (ctx.expenseGrowth > 20 && ctx.revenueGrowth < 5) {
    insights.push({
      type: "EXPENSE",
      title: "Expense Spike Without Revenue Growth",
      body: `Expenses increased ${ctx.expenseGrowth.toFixed(1)}% while revenue only grew ${ctx.revenueGrowth.toFixed(1)}%.`,
      severity: "HIGH",
      recommendation: "Audit top expense categories and cut non-essential costs.",
    });
  }

  if (ctx.inactiveCustomers > 0) {
    insights.push({
      type: "CUSTOMER",
      title: "Customer Retention Risk",
      body: `${ctx.inactiveCustomers} customers (${((ctx.inactiveCustomers / Math.max(1, ctx.activeCustomers + ctx.inactiveCustomers)) * 100).toFixed(0)}%) inactive for 14+ days.`,
      severity: "MEDIUM",
      recommendation: "Send retention offers and personal follow-ups to inactive customers.",
    });
  }

  if (ctx.topProducts[0]) {
    insights.push({
      type: "PRODUCT",
      title: `Top Performer: ${ctx.topProducts[0].name}`,
      body: `${ctx.topProducts[0].name} generated ₹${ctx.topProducts[0].revenue.toFixed(0)} in revenue with ${ctx.topProducts[0].count} units sold.`,
      severity: "LOW",
      recommendation: "Ensure adequate inventory and consider bundling with slower products.",
    });
  }

  for (const insight of insights) {
    const topicHash = hashTopic(insight.title);
    const exists = await prisma.aIInsight.findFirst({
      where: { organizationId, topicHash, createdAt: { gte: new Date(Date.now() - 86400000 * 7) } },
    });
    if (!exists) {
      await prisma.aIInsight.create({
        data: { organizationId, ...insight, topicHash, metadata: { source: "deterministic" } },
      });
    }
  }
}
