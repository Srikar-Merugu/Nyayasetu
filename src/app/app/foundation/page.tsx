import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SubjectLmsReader, LmsUnit } from "@/components/app/SubjectLmsReader";

export default async function FoundationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [lessons, progress, bookmarks] = await Promise.all([
    prisma.lesson.findMany({
      where: { isFoundation: true, isPublished: true },
      orderBy: { foundationOrder: "asc" },
    }),
    prisma.studentProgress.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      select: { lessonId: true },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id, entityType: "LESSON" },
      select: { lessonId: true },
    }),
  ]);

  const foundationUnits: LmsUnit[] = [
    {
      id: "foundation-unit-1",
      unitNumber: 1,
      title: "Module One: Legal System & Court Structure",
      summary: "Essential foundations for students starting with zero prior legal background.",
      chapters: [
        {
          id: "foundation-ch-1",
          chapterNumber: 1,
          title: "Foundations of Law",
          lessons: lessons.slice(0, 4),
        },
      ],
    },
    {
      id: "foundation-unit-2",
      unitNumber: 2,
      title: "Module Two: Bare Acts, Judgments & Exam Method",
      summary: "How to read statutory sections, brief cases (FIRAC), and write IRAC answers.",
      chapters: [
        {
          id: "foundation-ch-2",
          chapterNumber: 1,
          title: "Practical Law School Skills",
          lessons: lessons.slice(4),
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <SubjectLmsReader
        courseTitle="Law School Foundation"
        courseSubtitle="Absolute Beginner Track • Day 1 Orientation"
        units={foundationUnits}
        initialCompletedIds={progress.map((p) => p.lessonId)}
        initialBookmarkedIds={bookmarks
          .map((b) => b.lessonId)
          .filter((id): id is string => Boolean(id))}
      />
    </div>
  );
}
