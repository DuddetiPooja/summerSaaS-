"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { customerSchema } from "@/validations/customer";
import { revalidatePath } from "next/cache";

async function getOrgId() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.organizationId;
}

export async function createCustomer(formData: FormData) {
  const orgId = await getOrgId();
  const parsed = customerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.customer.create({
    data: {
      ...parsed.data,
      email: parsed.data.email || null,
      organizationId: orgId,
    },
  });
  revalidatePath("/dashboard/customers");
  return { success: true };
}

export async function updateCustomer(id: string, formData: FormData) {
  const orgId = await getOrgId();
  const parsed = customerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.customer.updateMany({
    where: { id, organizationId: orgId },
    data: { ...parsed.data, email: parsed.data.email || null },
  });
  revalidatePath("/dashboard/customers");
  return { success: true };
}

export async function deleteCustomer(id: string) {
  const orgId = await getOrgId();
  await prisma.customer.deleteMany({ where: { id, organizationId: orgId } });
  revalidatePath("/dashboard/customers");
  return { success: true };
}

export async function getCustomers(search?: string) {
  const orgId = await getOrgId();
  const where: Record<string, unknown> = { organizationId: orgId };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }
  return prisma.customer.findMany({
    where,
    orderBy: { totalPurchases: "desc" },
    include: { sales: { take: 5, orderBy: { date: "desc" } } },
  });
}
