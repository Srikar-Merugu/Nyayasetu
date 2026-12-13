import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.action === "REPLY" && body.postId && body.content) {
    const reply = await prisma.communityReply.create({
      data: {
        postId: body.postId,
        userId: user.id,
        content: body.content,
      },
    });
    return NextResponse.json({ reply }, { status: 201 });
  }

  if (body.action === "REPORT" && body.postId) {
    await prisma.communityPost.update({
      where: { id: body.postId },
      data: { isReported: true },
    });
    return NextResponse.json({ reported: true });
  }

  if (!body.title || !body.content) {
    return NextResponse.json({ error: "Title and content required" }, { status: 400 });
  }

  const post = await prisma.communityPost.create({
    data: {
      userId: user.id,
      title: body.title,
      content: body.content,
      category: body.category || "SUBJECT_DISCUSSION",
    },
  });
  return NextResponse.json({ post }, { status: 201 });
}
