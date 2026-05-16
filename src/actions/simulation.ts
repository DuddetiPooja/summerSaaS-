"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runAndSaveSimulation } from "@/services/ai/simulation";
import type { SimulationInput } from "@/types";
import { revalidatePath } from "next/cache";

export async function runSimulation(input: SimulationInput) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  try {
    const result = await runAndSaveSimulation(session.user.organizationId, input);
    revalidatePath("/dashboard/simulations");
    return { success: true, id: result.id, summary: result.aiSummary };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Simulation failed" };
  }
}

export async function getSimulationHistory() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return prisma.simulationHistory.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}
