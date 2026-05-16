"use server";

import { auth } from "@/lib/auth";
import { generateAIInsights } from "@/services/ai/insight-engine";
import { generateAIDecisions } from "@/services/ai/decision-engine";
import { updateBusinessHealth } from "@/services/analytics/health-score";
import { generateForecasts } from "@/services/forecast/engine";
import { detectAlerts } from "@/services/alerts/detector";
import { computeChurnPredictions } from "@/services/ai/churn";
import { revalidatePath } from "next/cache";

const rateLimit = new Map<string, number>();

export async function refreshAllAI() {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const orgId = session.user.organizationId;
  const key = `refresh-${orgId}`;
  const last = rateLimit.get(key) || 0;
  if (Date.now() - last < 60000) {
    return { error: "Please wait before refreshing again" };
  }
  rateLimit.set(key, Date.now());

  try {
    await updateBusinessHealth(orgId);
    await generateForecasts(orgId);
    await detectAlerts(orgId);
    await computeChurnPredictions(orgId);
    const insights = await generateAIInsights(orgId);
    const decisions = await generateAIDecisions(orgId);

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/ai-insights");
    revalidatePath("/dashboard/decisions");
    revalidatePath("/dashboard/alerts");
    revalidatePath("/dashboard/forecasting");

    return {
      success: true,
      insights: insights.generated,
      decisions,
    };
  } catch (error) {
    return { error: String(error) };
  }
}
