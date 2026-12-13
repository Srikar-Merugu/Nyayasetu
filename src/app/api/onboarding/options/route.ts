import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [programmes, universities, regulations] = await Promise.all([
    prisma.lawProgramme.findMany({ orderBy: { durationYears: "desc" } }),
    prisma.university.findMany({
      where: { isPublished: true },
      orderBy: { name: "asc" },
    }),
    prisma.academicRegulation.findMany({
      where: { isPublished: true },
      include: {
        academicYears: {
          orderBy: { yearNumber: "asc" },
          include: {
            semesters: { orderBy: { semesterNumber: "asc" } },
          },
        },
      },
    }),
  ]);

  return NextResponse.json({ programmes, universities, regulations });
}
