"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/validations/lead";
import { revalidatePath } from "next/cache";
import type { LeadStage } from "@/generated/prisma";

async function getOrgId() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.organizationId;
}

export async function createLead(formData: FormData) {
  const orgId = await getOrgId();
  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.lead.create({ data: { ...parsed.data, email: parsed.data.email || null, organizationId: orgId } });
  revalidatePath("/dashboard/leads");
  return { success: true };
}

export async function updateLeadStage(id: string, stage: LeadStage) {
  const orgId = await getOrgId();
  await prisma.lead.updateMany({
    where: { id, organizationId: orgId },
    data: { stage },
  });
  revalidatePath("/dashboard/leads");
  return { success: true };
}

export async function deleteLead(id: string) {
  const orgId = await getOrgId();
  await prisma.lead.deleteMany({ where: { id, organizationId: orgId } });
  revalidatePath("/dashboard/leads");
  return { success: true };
}

export async function getLeadsByStage() {
  const orgId = await getOrgId();
  const leads = await prisma.lead.findMany({
    where: { organizationId: orgId },
    orderBy: { updatedAt: "desc" },
  });

  const stages: LeadStage[] = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"];
  const grouped: Record<LeadStage, typeof leads> = {
    NEW: [], CONTACTED: [], QUALIFIED: [], PROPOSAL: [], WON: [], LOST: [],
  };
  for (const lead of leads) grouped[lead.stage].push(lead);
  return grouped;
}
