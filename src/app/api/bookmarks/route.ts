import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const bookmarkSchema = z.object({
  entityType: z.enum(["LESSON", "JUDGMENT", "SUBJECT", "LEGAL_UPDATE"]),
  title: z.string().min(1),
  lessonId: z.string().optional(),
  judgmentId: z.string().optional(),
  subjectId: z.string().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookmarks });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = bookmarkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bookmark" }, { status: 400 });
  }

  const existing = await prisma.bookmark.findFirst({
    where: {
      userId: user.id,
      entityType: parsed.data.entityType,
      lessonId: parsed.data.lessonId ?? null,
      judgmentId: parsed.data.judgmentId ?? null,
      subjectId: parsed.data.subjectId ?? null,
    },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ bookmarked: false });
  }

  const created = await prisma.bookmark.create({
    data: {
      userId: user.id,
      entityType: parsed.data.entityType,
      title: parsed.data.title,
      lessonId: parsed.data.lessonId ?? null,
      judgmentId: parsed.data.judgmentId ?? null,
      subjectId: parsed.data.subjectId ?? null,
    },
  });

  return NextResponse.json({ bookmarked: true, bookmark: created });
}
