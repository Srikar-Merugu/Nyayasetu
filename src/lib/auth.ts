import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SESSION_COOKIE_NAME = "nyayasetu_session";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "nyayasetu-local-dev-secret-key-2026-secure";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  fullName: string;
  onboardingCompleted?: boolean;
  programmeId?: string | null;
  universityId?: string | null;
  regulationId?: string | null;
  academicYearId?: string | null;
  semesterId?: string | null;
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.role === "string" &&
      typeof payload.fullName === "string"
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
        fullName: payload.fullName,
        onboardingCompleted:
          typeof payload.onboardingCompleted === "boolean"
            ? payload.onboardingCompleted
            : undefined,
        programmeId:
          typeof payload.programmeId === "string" ? payload.programmeId : null,
        universityId:
          typeof payload.universityId === "string" ? payload.universityId : null,
        regulationId:
          typeof payload.regulationId === "string" ? payload.regulationId : null,
        academicYearId:
          typeof payload.academicYearId === "string"
            ? payload.academicYearId
            : null,
        semesterId:
          typeof payload.semesterId === "string" ? payload.semesterId : null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  let user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      role: true,
      profile: {
        include: {
          programme: true,
          university: true,
          regulation: true,
          academicYear: true,
          semester: true,
        },
      },
    },
  });

  // On ephemeral serverless SQLite (/tmp), reconcile signed JWT user across lambda instances
  if (!user && (process.env.VERCEL || !process.env.DATABASE_URL)) {
    const roleRecord = await prisma.role.findUnique({
      where: { name: session.role || "STUDENT" },
    });
    if (roleRecord) {
      try {
        user = await prisma.user.upsert({
          where: { email: session.email },
          update: {},
          create: {
            id: session.userId,
            email: session.email,
            fullName: session.fullName,
            passwordHash: "$2b$10$reconciled.jwt.session.placeholder.hash",
            emailVerified: true,
            roleId: roleRecord.id,
            profile: {
              create: {
                onboardingCompleted: session.onboardingCompleted ?? false,
                programmeId: session.programmeId ?? null,
                universityId: session.universityId ?? null,
                regulationId: session.regulationId ?? null,
                academicYearId: session.academicYearId ?? null,
                semesterId: session.semesterId ?? null,
              },
            },
          },
          include: {
            role: true,
            profile: {
              include: {
                programme: true,
                university: true,
                regulation: true,
                academicYear: true,
                semester: true,
              },
            },
          },
        });
      } catch (err) {
        console.error("Session reconciliation error:", err);
      }
    }
  }

  if (!user || !user.isActive) return null;
  return user;
}

export async function requireRole(allowedRoles: string[]) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Unauthorized. Please sign in.", status: 401 as const, user: null };
  }
  if (!allowedRoles.includes(user.role.name)) {
    return {
      error: "Forbidden. Insufficient permissions.",
      status: 403 as const,
      user: null,
    };
  }
  return { error: null, status: 200 as const, user };
}
