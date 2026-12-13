import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const hasAuthority = /(article|section|puttaswamy|mehta|maneka|rylands|scc|air)/i.test(
    submission
  );

  const judgeReply =
    side === "PETITIONER"
      ? `**Bench Observation (Educational Simulation):**\nCounsel, you have argued for the Petitioner. ${
          hasAuthority
            ? "The Bench notes your citation of constitutional/statutory authority."
            : "Please anchor your submission in specific Articles, Sections, or precedent."
        }\n\n**Judicial Question:** How do you respond to the Respondent's contention regarding public safety / reasonable necessity? Address the proportionality standard directly.`
      : `**Bench Observation (Educational Simulation):**\nCounsel for the Respondent, ${
          hasAuthority
            ? "the Bench notes the authorities cited."
            : "you must cite binding precedent or statutory backing rather than general policy."
        }\n\n**Judicial Question:** Under the proportionality or Absolute Liability standard, can executive convenience override a fundamental right or non-delegable duty?`;

  const score = hasAuthority ? 8.2 : 6.4;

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
