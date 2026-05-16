import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { refreshAllAI } from "@/actions/ai";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await refreshAllAI();
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 429 });
  }

  return NextResponse.json(result);
}
