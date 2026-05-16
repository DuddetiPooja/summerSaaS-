import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const unread = await prisma.alert.count({
    where: {
      organizationId: session.user.organizationId,
      readAt: null,
    },
  });

  return NextResponse.json({ unread });
}
