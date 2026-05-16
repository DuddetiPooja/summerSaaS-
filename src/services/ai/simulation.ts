import { prisma } from "@/lib/prisma";
import { buildBusinessContext } from "@/services/analytics/aggregator";
import { generateText, isGeminiConfigured } from "@/lib/gemini";
import type { SimulationInput, SimulationOutput } from "@/types";
import { addMonths, format } from "date-fns";

export function runSimulation(
  ctx: Awaited<ReturnType<typeof buildBusinessContext>>,
  input: SimulationInput
): SimulationOutput {
  const baseRevenue = ctx.monthlyRevenue.at(-1)?.revenue || ctx.totalRevenue / 3;
  const baseExpenses = ctx.monthlyRevenue.at(-1)?.expenses || ctx.totalExpenses / 3;

  const marketingEffect = 1 + (input.marketingBudgetChange / 100) * 0.3;
  const priceEffect = 1 + (input.priceChange / 100) * 0.8;
  const inventoryEffect = 1 + (input.inventoryChange / 100) * 0.15;
  const employeeEffect = 1 + (input.employeeChange / 100) * 0.2;
  const opexEffect = 1 + (input.operationalCostChange / 100);

  const multiplier =
    marketingEffect * priceEffect * inventoryEffect * employeeEffect;

  const projectedMonthlyRevenue = baseRevenue * multiplier;
  const projectedMonthlyExpenses = baseExpenses * opexEffect + (input.employeeChange > 0 ? baseExpenses * 0.1 : 0);
  const projectedProfit = projectedMonthlyRevenue - projectedMonthlyExpenses;

  const revenueChangePercent = ((projectedMonthlyRevenue - baseRevenue) / baseRevenue) * 100;
  const profitChangePercent =
    baseRevenue - baseExpenses > 0
      ? ((projectedProfit - (baseRevenue - baseExpenses)) / (baseRevenue - baseExpenses)) * 100
      : 0;

  const monthlyProjection = Array.from({ length: 6 }, (_, i) => {
    const growth = 1 + i * 0.02;
    return {
      month: format(addMonths(new Date(), i + 1), "MMM yyyy"),
      revenue: projectedMonthlyRevenue * growth,
      profit: projectedProfit * growth,
    };
  });

  return {
    projectedRevenue: projectedMonthlyRevenue * 6,
    projectedProfit: projectedProfit * 6,
    projectedCustomers: Math.round(ctx.activeCustomers * (1 + input.marketingBudgetChange / 200)),
    revenueChangePercent,
    profitChangePercent,
    monthlyProjection,
  };
}

export async function runAndSaveSimulation(
  organizationId: string,
  input: SimulationInput
) {
  const ctx = await buildBusinessContext(organizationId);
  const outputs = runSimulation(ctx, input);

  let aiSummary = `Simulation projects ${outputs.revenueChangePercent >= 0 ? "+" : ""}${outputs.revenueChangePercent.toFixed(1)}% revenue change and ${outputs.profitChangePercent >= 0 ? "+" : ""}${outputs.profitChangePercent.toFixed(1)}% profit change over 6 months.`;

  if (isGeminiConfigured()) {
    try {
      aiSummary = await generateText(
        `Summarize this business simulation in 2-3 sentences for an MSME owner:
        Inputs: ${JSON.stringify(input)}
        Outputs: ${JSON.stringify(outputs)}
        Current business: Revenue growth ${ctx.revenueGrowth.toFixed(1)}%, ${ctx.activeCustomers} active customers.`,
        "You are a concise business advisor."
      );
    } catch {
      // keep fallback summary
    }
  }

  return prisma.simulationHistory.create({
    data: {
      organizationId,
      inputs: input as object,
      outputs: outputs as object,
      aiSummary,
    },
  });
}
