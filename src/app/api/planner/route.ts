import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, scheduledDate, durationMins, taskType } = await req.json();
  if (!title || !scheduledDate) {
    return NextResponse.json({ error: "Title and date are required." }, { status: 400 });
  }

  const task = await prisma.studyPlan.create({
    data: {
      userId: user.id,
      title,
      scheduledDate,
      durationMins: Number(durationMins) || 45,
      taskType: taskType || "LESSON",
      status: "PENDING",
    },
  });
  return NextResponse.json({ task }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, status } = await req.json();
  const updated = await prisma.studyPlan.updateMany({
    where: { id, userId: user.id },
    data: { status },
  });
  return NextResponse.json({ updated });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await prisma.studyPlan.deleteMany({
    where: { id, userId: user.id },
  });
  return NextResponse.json({ ok: true });
}
