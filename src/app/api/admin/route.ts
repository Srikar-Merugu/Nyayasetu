import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const auth = await requireRole(["ADMIN", "FACULTY"]);
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();

  if (body.action === "CREATE_UNIVERSITY") {
    if (auth.user.role.name !== "ADMIN") {
      return NextResponse.json({ error: "Only Admins can create universities." }, { status: 403 });
    }
    const uni = await prisma.university.create({
      data: {
        name: body.name,
        shortName: body.shortName,
        state: body.state,
        type: body.type || "State University",
        isVerified: true,
        isPublished: true,
      },
    });
    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: "ADMIN_CREATE_UNIVERSITY",
        entityType: "University",
        entityId: uni.id,
        details: uni.name,
      },
    });
    return NextResponse.json({ university: uni }, { status: 201 });
  }

  if (body.action === "CREATE_SUBJECT") {
    const subject = await prisma.subject.create({
      data: {
        code: body.code,
        title: body.title,
        description: body.description,
        learningObjectives: body.learningObjectives || "Master core statutory principles and landmark case laws.",
        credits: Number(body.credits) || 4,
        semesterId: body.semesterId,
        isPublished: true,
      },
    });
    await prisma.auditLog.create({
      data: {
        userId: auth.user.id,
        action: "CREATE_SUBJECT",
        entityType: "Subject",
        entityId: subject.id,
        details: `${subject.code}: ${subject.title}`,
      },
    });
    return NextResponse.json({ subject }, { status: 201 });
  }

  if (body.action === "HIDE_POST") {
    await prisma.communityPost.update({
      where: { id: body.postId },
      data: { isHidden: true },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown admin action" }, { status: 400 });
}
