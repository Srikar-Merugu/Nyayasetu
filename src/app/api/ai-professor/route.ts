import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateProfessorResponse } from "@/lib/ai-service";

const chatSchema = z.object({
  question: z.string().min(2),
  sessionId: z.string().optional(),
  subject: z.string().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await prisma.aiChatSession.findMany({
    where: { userId: user.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a legal question." }, { status: 400 });
  }

  let sessionId = parsed.data.sessionId;
  if (!sessionId) {
    const newSession = await prisma.aiChatSession.create({
      data: {
        userId: user.id,
        title: parsed.data.question.slice(0, 60),
        subject: parsed.data.subject || "General Law",
      },
    });
    sessionId = newSession.id;
  }

  await prisma.aiChatMessage.create({
    data: {
      sessionId,
      role: "user",
      content: parsed.data.question,
    },
  });

  const aiResult = await generateProfessorResponse({
    question: parsed.data.question,
    studentContext: {
      degree: user.profile?.programme?.name || "LL.B.",
      university: user.profile?.university?.shortName || "Indian University",
      semester: user.profile?.semester?.label || "Semester I",
    },
  });

  const assistantMsg = await prisma.aiChatMessage.create({
    data: {
      sessionId,
      role: "assistant",
      content: aiResult.content,
      citationsJson: JSON.stringify(aiResult.citations),
    },
  });

  return NextResponse.json({
    sessionId,
    mode: aiResult.mode,
    message: assistantMsg,
    citations: aiResult.citations,
  });
}
