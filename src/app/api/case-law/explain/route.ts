import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const brief = `PLAIN-ENGLISH CASE BRIEF (${judgment.caseName})\n\n• Citation & Court: ${judgment.primaryCitation} (${judgment.court}, ${judgment.judgmentDate})\n• Core Story (Facts): ${judgment.backgroundFacts}\n• Question Before the Court: ${judgment.legalIssues}\n• Binding Rule (Ratio Decidendi): ${judgment.ratioDecidendi}\n• Why It Matters for Exams: ${judgment.examRelevance} — ${judgment.importance}`;

  return NextResponse.json({ explanation: brief });
}
