import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BookOpen, ArrowRight } from "lucide-react";

export default async function MySubjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [subjects, progress] = await Promise.all([
    prisma.subject.findMany({
      where: { isPublished: true },
      include: {
        semester: { include: { academicYear: { include: { regulation: { include: { university: true } } } } } },
        units: {
          include: {
            chapters: { include: { lessons: { select: { id: true } } } },
          },
        },
      },
      orderBy: { code: "asc" },
    }),
    prisma.studentProgress.findMany({
      where: { userId: user.id, status: "COMPLETED" },
    }),
  ]);

  const completedSet = new Set(progress.map((p) => p.lessonId));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <BookOpen className="h-4 w-4" /> Module Two &bull; Degree Curriculum
        </div>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">
          Law Degree Subjects
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Select a subject to study unit-wise notes, statutory provisions,
          flashcards, and landmark judgments.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {subjects.map((sub) => {
          const lessonIds = sub.units.flatMap((u) =>
            u.chapters.flatMap((c) => c.lessons.map((l) => l.id))
          );
          const done = lessonIds.filter((id) => completedSet.has(id)).length;
          const pct = lessonIds.length > 0 ? Math.round((done / lessonIds.length) * 100) : 0;

          return (
            <Link
              key={sub.id}
              href={`/app/subjects/${sub.id}`}
              className="flex flex-col justify-between border border-[#D8D2C5] bg-white p-6 transition-colors hover:border-[#0B192C]"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#8C6D3F]">
                    {sub.code} &bull; {sub.semester.label}
                  </span>
                  <span className="text-[#6B7280]">{sub.credits} Credits</span>
                </div>
                <h2 className="mt-2 font-serif text-xl font-bold text-[#0B192C]">
                  {sub.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                  {sub.description}
                </p>
              </div>

              <div className="mt-5 border-t border-[#E2DFD7] pt-4">
                <div className="flex items-center justify-between text-xs font-medium text-[#0B192C]">
                  <span>{done} / {lessonIds.length} lessons completed ({pct}%)</span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    Open Subject <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-[#F3F0E8]">
                  <div className="h-1.5 bg-[#0B192C]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
