import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LessonInteractivePanel } from "@/components/app/LessonInteractivePanel";
import { ArrowLeft, BookOpen } from "lucide-react";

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
      semester: { include: { academicYear: { include: { regulation: { include: { university: true } } } } } },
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
    prisma.studentProgress.findMany({ where: { userId: user.id } }),
    prisma.bookmark.findMany({ where: { userId: user.id, entityType: "LESSON" } }),
  ]);

  const completedSet = new Set(
    progress.filter((p) => p.status === "COMPLETED").map((p) => p.lessonId)
  );
  const bookmarkedSet = new Set(bookmarks.map((b) => b.lessonId));

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <Link
          href="/app/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D3F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Subjects
        </Link>

        <div className="mt-4 border border-[#D8D2C5] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[#8C6D3F]">
              {subject.code} &bull; {subject.semester.label} &bull; {subject.credits} Credits
            </span>
            <span className="text-[#6B7280]">
              {subject.semester.academicYear.regulation.university.shortName}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">
            {subject.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            {subject.description}
          </p>
          <div className="mt-4 border-t border-[#E2DFD7] pt-3 text-xs text-[#374151]">
            <strong className="text-[#0B192C]">Learning Objectives:</strong>{" "}
            {subject.learningObjectives}
          </div>
        </div>
      </div>

      {/* Units, Chapters, Lessons */}
      <div className="space-y-8">
        {subject.units.length === 0 ? (
          <div className="border border-[#E2DFD7] bg-white p-6 text-sm text-[#6B7280]">
            Syllabus units for this subject are being verified. Check back soon or ask the AI Law Professor for topic guidance.
          </div>
        ) : (
          subject.units.map((unit) => (
            <section key={unit.id} className="space-y-4">
              <div className="border-l-4 border-[#0B192C] bg-[#F3F0E8] px-5 py-3.5">
                <h2 className="font-serif text-xl font-bold text-[#0B192C]">
                  {unit.title}
                </h2>
                <p className="mt-1 text-xs text-[#374151]">{unit.summary}</p>
              </div>

              {unit.chapters.map((chapter) => (
                <div key={chapter.id} className="space-y-4">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Chapter {chapter.chapterNumber}: {chapter.title}
                  </h3>
                  {chapter.lessons.map((lesson) => (
                    <LessonInteractivePanel
                      key={lesson.id}
                      lesson={lesson}
                      initialCompleted={completedSet.has(lesson.id)}
                      initialBookmarked={bookmarkedSet.has(lesson.id)}
                      subjectId={subject.id}
                    />
                  ))}
                </div>
              ))}
            </section>
          ))
        )}
      </div>

      {/* Related Judgments */}
      {subject.judgments.length > 0 && (
        <div className="border border-[#E2DFD7] bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-[#0B192C]">
            Relevant Landmark Judgments
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {subject.judgments.map((j) => (
              <Link
                key={j.id}
                href={`/app/case-law?case=${j.slug}`}
                className="border border-[#E2DFD7] bg-[#FAF9F6] p-4 hover:border-[#0B192C]"
              >
                <p className="font-semibold text-[#0B192C]">{j.caseName}</p>
                <p className="mt-1 text-xs text-[#6B7280]">{j.primaryCitation}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
