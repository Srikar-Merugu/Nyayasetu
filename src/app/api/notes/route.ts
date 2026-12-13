import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const noteSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  lessonId: z.string().optional(),
  judgmentId: z.string().optional(),
  subjectId: z.string().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const notes = await prisma.personalNote.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ notes });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }

  const note = await prisma.personalNote.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      content: parsed.data.content,
      lessonId: parsed.data.lessonId ?? null,
      judgmentId: parsed.data.judgmentId ?? null,
      subjectId: parsed.data.subjectId ?? null,
    },
  });

  return NextResponse.json({ note }, { status: 201 });
}
