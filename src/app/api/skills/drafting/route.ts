import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { templateId, title, content } = await req.json();
  if (!templateId || !content || content.trim().length < 20) {
    return NextResponse.json(
      { error: "Please complete your legal draft (min 20 characters)." },
      { status: 400 }
    );
  }

  const hasFormalStructure =
    /(to,|prayer|grounds|under instructions|whereas|notice|petition)/i.test(content);

  const feedback = hasFormalStructure
    ? "Good formal legal drafting structure. Ensure dates, party descriptions, statutory citations, and verification/signature blocks are complete."
    : "Include standard Indian legal drafting headings (Cause Title / Addressee, Material Facts, Statutory Grounds, and Prayer/Demand clause).";

  const submission = await prisma.draftSubmission.create({
    data: {
      userId: user.id,
      templateId,
      title: title || "Legal Draft Practice",
      content,
      feedback,
    },
  });

  return NextResponse.json({ submission });
}
