"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function markAlertRead(id: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  await prisma.alert.updateMany({
    where: { id, organizationId: session.user.organizationId },
    data: { readAt: new Date() },
  });

  revalidatePath("/dashboard/alerts");
  return { success: true };
}

export async function getAlerts() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return prisma.alert.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}
