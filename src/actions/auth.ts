"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/validations/auth";
import { signIn } from "@/lib/auth";

export async function registerAction(formData: FormData) {
  const raw = {
    businessName: formData.get("businessName"),
    ownerName: formData.get("ownerName"),
    email: formData.get("email"),
    phone: formData.get("phone") || "",
    industry: formData.get("industry") || "retail",
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid input" };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) return { error: "Email already registered" };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const org = await prisma.organization.create({
    data: {
      businessName: parsed.data.businessName,
      ownerName: parsed.data.ownerName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      industry: parsed.data.industry,
    },
  });

  await prisma.user.create({
    data: {
      email: parsed.data.email,
      passwordHash,
      name: parsed.data.ownerName,
      role: "ADMIN",
      organizationId: org.id,
    },
  });

  return { success: true };
}

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    return { success: true };
  } catch {
    return { error: "Invalid email or password" };
  }
}

export async function forgotPasswordAction(formData: FormData) {
  const email = formData.get("email") as string;
  if (!email) return { error: "Email required" };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { success: true }; // don't reveal

  const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
  await prisma.passwordResetToken.create({
    data: {
      email,
      token,
      expiresAt: new Date(Date.now() + 3600000),
    },
  });

  return { success: true, message: "If an account exists, reset instructions were sent." };
}
