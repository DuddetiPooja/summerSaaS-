"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saleSchema } from "@/validations/sale";
import { revalidatePath } from "next/cache";

async function getOrgId() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.organizationId;
}

export async function createSale(formData: FormData) {
  const orgId = await getOrgId();
  const raw = Object.fromEntries(formData);
  const parsed = saleSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const sale = await prisma.sale.create({
    data: { ...parsed.data, organizationId: orgId },
  });

  if (parsed.data.customerId) {
    await prisma.customer.update({
      where: { id: parsed.data.customerId },
      data: {
        lastPurchaseDate: parsed.data.date,
        totalPurchases: { increment: parsed.data.amount },
      },
    });
  }

  revalidatePath("/dashboard/sales");
  revalidatePath("/dashboard");
  return { success: true, id: sale.id };
}

export async function updateSale(id: string, formData: FormData) {
  const orgId = await getOrgId();
  const raw = Object.fromEntries(formData);
  const parsed = saleSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.sale.updateMany({
    where: { id, organizationId: orgId },
    data: parsed.data,
  });

  revalidatePath("/dashboard/sales");
  return { success: true };
}

export async function deleteSale(id: string) {
  const orgId = await getOrgId();
  await prisma.sale.deleteMany({ where: { id, organizationId: orgId } });
  revalidatePath("/dashboard/sales");
  return { success: true };
}

export async function getSales(params: {
  search?: string;
  page?: number;
  pageSize?: number;
  from?: string;
  to?: string;
}) {
  const orgId = await getOrgId();
  const page = params.page || 1;
  const pageSize = params.pageSize || 10;
  const where: Record<string, unknown> = { organizationId: orgId };

  if (params.search) {
    where.OR = [
      { productName: { contains: params.search, mode: "insensitive" } },
      { customerName: { contains: params.search, mode: "insensitive" } },
      { category: { contains: params.search, mode: "insensitive" } },
    ];
  }
  if (params.from || params.to) {
    where.date = {};
    if (params.from) (where.date as Record<string, Date>).gte = new Date(params.from);
    if (params.to) (where.date as Record<string, Date>).lte = new Date(params.to);
  }

  const [sales, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { customer: true },
    }),
    prisma.sale.count({ where }),
  ]);

  return { sales, total, page, pageSize };
}
