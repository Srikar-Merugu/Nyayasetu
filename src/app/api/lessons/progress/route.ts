import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const progressSchema = z.object({
  lessonId: z.string().min(1),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]),
  timeSpentMins: z.number().int().min(0).max(600).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid progress payload" }, { status: 400 });
  }

  const record = await prisma.studentProgress.upsert({
    where: {
      userId_lessonId: {
        userId: user.id,
        lessonId: parsed.data.lessonId,
      },
    },
    update: {
      status: parsed.data.status,
      timeSpentMins: parsed.data.timeSpentMins ?? 20,
      completedAt: parsed.data.status === "COMPLETED" ? new Date() : null,
    },
    create: {
      userId: user.id,
      lessonId: parsed.data.lessonId,
      status: parsed.data.status,
      timeSpentMins: parsed.data.timeSpentMins ?? 20,
      completedAt: parsed.data.status === "COMPLETED" ? new Date() : null,
    },
  });

  return NextResponse.json({ progress: record });
}
