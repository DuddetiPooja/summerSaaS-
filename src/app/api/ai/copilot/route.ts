import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildBusinessContext } from "@/services/analytics/aggregator";
import { generateText, isGeminiConfigured } from "@/lib/gemini";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { message } = await req.json();
  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json({
      reply: "AI copilot is not configured. Please set GEMINI_API_KEY in your environment.",
    });
  }

  try {
    const ctx = await buildBusinessContext(session.user.organizationId);
    const contextSummary = JSON.stringify({
      business: session.user.businessName,
      period: ctx.period,
      totalRevenue: ctx.totalRevenue,
      netProfit: ctx.netProfit,
      revenueGrowth: ctx.revenueGrowth,
      activeCustomers: ctx.activeCustomers,
      leadConversion: ctx.leadConversion,
      topProducts: ctx.topProducts,
      anomalies: ctx.anomalies,
    });

    const reply = await generateText(
      `Business context: ${contextSummary}\n\nUser question: ${message}`,
      `You are BizPulse AI, a concise business advisor for ${session.user.businessName}. Answer in 2-4 short paragraphs. Use INR currency. Be actionable and specific to the data provided.`
    );

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI request failed" },
      { status: 500 }
    );
  }
}
