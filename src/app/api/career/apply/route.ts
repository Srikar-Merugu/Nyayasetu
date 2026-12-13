import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { opportunityId, status } = await req.json();
  const app = await prisma.internshipApplication.upsert({
    where: {
      userId_opportunityId: { userId: user.id, opportunityId },
    },
    update: { status: status || "APPLIED" },
    create: {
      userId: user.id,
      opportunityId,
      status: status || "APPLIED",
    },
  });
  return NextResponse.json({ application: app });
}
