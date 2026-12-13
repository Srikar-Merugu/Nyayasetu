import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { simulateMootBench } from "@/lib/ai-service";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { scenarioId, side, submission } = await req.json();
  const scenario = await prisma.mootScenario.findUnique({
    where: { id: scenarioId },
  });
  if (!scenario) {
    return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
  }

  const { judgeReply, score } = await simulateMootBench({
    scenarioTitle: scenario.title,
    facts: scenario.facts,
    legalIssues: scenario.legalIssues,
    authorities: scenario.relevantAuthorities,
    side,
    submission,
  });

  const session = await prisma.mootSession.create({
    data: {
      userId: user.id,
      scenarioId: scenario.id,
      side,
      score,
      transcriptJson: JSON.stringify([
        { role: "counsel", content: submission },
        { role: "bench", content: judgeReply },
      ]),
    },
  });

  return NextResponse.json({ session, judgeReply, score });
}
