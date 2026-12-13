import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCaseBriefWithAI } from "@/lib/ai-service";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { judgmentId } = await req.json();
  const judgment = await prisma.judgment.findUnique({
    where: { id: judgmentId },
  });

  if (!judgment) {
    return NextResponse.json({ error: "Judgment not found" }, { status: 404 });
  }

  const explanation = await generateCaseBriefWithAI(judgment);

  return NextResponse.json({ explanation });
}
