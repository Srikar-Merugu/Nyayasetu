import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewLegalDraftWithAI } from "@/lib/ai-service";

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

  const template = await prisma.draftingTemplate.findUnique({
    where: { id: templateId },
  });

  const feedback = await reviewLegalDraftWithAI({
    templateTitle: template?.title || "Legal Draft",
    category: template?.category || "LEGAL_DOCUMENT",
    content,
  });

  const submission = await prisma.draftSubmission.create({
    data: {
      userId: user.id,
      templateId,
      title: title || template?.title || "Legal Draft Practice",
      content,
      feedback,
    },
  });

  return NextResponse.json({ submission });
}
