"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/validations/expense";
import { revalidatePath } from "next/cache";

async function getOrgId() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.organizationId;
}

export async function createExpense(formData: FormData) {
  const orgId = await getOrgId();
  const parsed = expenseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.expense.create({ data: { ...parsed.data, organizationId: orgId } });
  revalidatePath("/dashboard/expenses");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateExpense(id: string, formData: FormData) {
  const orgId = await getOrgId();
  const parsed = expenseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.expense.updateMany({
    where: { id, organizationId: orgId },
    data: parsed.data,
  });
  revalidatePath("/dashboard/expenses");
  return { success: true };
}

export async function deleteExpense(id: string) {
  const orgId = await getOrgId();
  await prisma.expense.deleteMany({ where: { id, organizationId: orgId } });
  revalidatePath("/dashboard/expenses");
  return { success: true };
}

export async function getExpenses(params: {
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const orgId = await getOrgId();
  const page = params.page || 1;
  const pageSize = params.pageSize || 10;
  const where: Record<string, unknown> = { organizationId: orgId };

  if (params.search) {
    where.OR = [
      { title: { contains: params.search, mode: "insensitive" } },
      { category: { contains: params.search, mode: "insensitive" } },
      { vendor: { contains: params.search, mode: "insensitive" } },
    ];
  }

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.expense.count({ where }),
  ]);

  return { expenses, total };
}
