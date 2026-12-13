import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";

const signupSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const studentRole = await prisma.role.findUnique({
      where: { name: "STUDENT" },
    });
    if (!studentRole) {
      return NextResponse.json(
        { error: "System roles not initialized." },
        { status: 500 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const user = await prisma.user.create({
      data: {
        fullName: parsed.data.fullName.trim(),
        email,
        passwordHash,
        phone: parsed.data.phone?.trim() || null,
        roleId: studentRole.id,
        emailVerified: true,
        profile: {
          create: {
            onboardingCompleted: false,
          },
        },
        notifications: {
          create: {
            title: "Welcome to NyayaSetu",
            message:
              "Complete your 6-step academic profile to personalise your degree dashboard.",
            type: "SYSTEM",
          },
        },
      },
      include: { role: true, profile: true },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_SIGNUP",
        entityType: "User",
        entityId: user.id,
        details: `New student registered: ${user.email}`,
      },
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role.name,
      fullName: user.fullName,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role.name,
          onboardingCompleted: false,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
