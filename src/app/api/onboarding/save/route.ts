import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getCurrentUser,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";

const onboardingSchema = z.object({
  programmeId: z.string().min(1),
  universityId: z.string().min(1),
  regulationId: z.string().optional().nullable(),
  academicYearId: z.string().optional().nullable(),
  semesterId: z.string().optional().nullable(),
  learningPreferences: z.string().optional(),
  preferredLanguage: z.enum(["en", "hi", "te"]).default("en"),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete required academic selections." },
        { status: 400 }
      );
    }

    const profile = await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {
        programmeId: parsed.data.programmeId,
        universityId: parsed.data.universityId,
        regulationId: parsed.data.regulationId || null,
        academicYearId: parsed.data.academicYearId || null,
        semesterId: parsed.data.semesterId || null,
        learningPreferences: parsed.data.learningPreferences || "",
        preferredLanguage: parsed.data.preferredLanguage,
        onboardingCompleted: true,
      },
      create: {
        userId: user.id,
        programmeId: parsed.data.programmeId,
        universityId: parsed.data.universityId,
        regulationId: parsed.data.regulationId || null,
        academicYearId: parsed.data.academicYearId || null,
        semesterId: parsed.data.semesterId || null,
        learningPreferences: parsed.data.learningPreferences || "",
        preferredLanguage: parsed.data.preferredLanguage,
        onboardingCompleted: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "ONBOARDING_SAVED",
        entityType: "UserProfile",
        entityId: profile.id,
      },
    });

    const refreshedToken = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role.name,
      fullName: user.fullName,
      onboardingCompleted: true,
      programmeId: profile.programmeId,
      universityId: profile.universityId,
      regulationId: profile.regulationId,
      academicYearId: profile.academicYearId,
      semesterId: profile.semesterId,
    });
    await setSessionCookie(refreshedToken);

    return NextResponse.json({ ok: true, profile });
  } catch (err) {
    console.error("Onboarding save error:", err);
    return NextResponse.json(
      { error: "Unable to save academic profile." },
      { status: 500 }
    );
  }
}
