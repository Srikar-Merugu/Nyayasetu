import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SubjectLmsReader } from "@/components/app/SubjectLmsReader";
import { ArrowLeft } from "lucide-react";

export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;

  const subject = await prisma.subject.findUnique({
    where: { id },
    include: {
      semester: {
        include: {
          academicYear: {
            include: { regulation: { include: { university: true } } },
          },
        },
      },
      units: {
        orderBy: { unitNumber: "asc" },
        include: {
          chapters: {
            orderBy: { chapterNumber: "asc" },
            include: {
              lessons: {
                where: { isPublished: true },
                orderBy: { lessonNumber: "asc" },
              },
            },
          },
        },
      },
      judgments: true,
    },
  });

  if (!subject) notFound();

  const [progress, bookmarks] = await Promise.all([
    prisma.studentProgress.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      select: { lessonId: true },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id, entityType: "LESSON" },
      select: { lessonId: true },
    }),
  ]);

  const completedIds = progress.map((p) => p.lessonId);
  const bookmarkedIds = bookmarks
    .map((b) => b.lessonId)
    .filter((bid): bid is string => Boolean(bid));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/app/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Subjects
        </Link>
        <span className="text-xs font-medium text-slate-500">
          {subject.semester.academicYear.regulation.university.shortName} &bull;{" "}
          {subject.credits} Credits
        </span>
      </div>

      <SubjectLmsReader
        subjectId={subject.id}
        courseTitle={subject.title}
        courseSubtitle={`${subject.code} • ${subject.semester.label}`}
        units={subject.units}
        initialCompletedIds={completedIds}
        initialBookmarkedIds={bookmarkedIds}
      />

      {subject.judgments.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Relevant Landmark Judgments
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subject.judgments.map((j) => (
              <Link
                key={j.id}
                href={`/app/case-law?case=${j.slug}`}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-blue-400"
              >
                <p className="text-sm font-semibold text-slate-900">{j.caseName}</p>
                <p className="mt-1 text-xs text-slate-500">{j.primaryCitation}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
