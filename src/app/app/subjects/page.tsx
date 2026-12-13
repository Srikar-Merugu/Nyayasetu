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
        semester: {
          select: { label: true },
        },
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
      select: { lessonId: true },
    }),
  ]);

  const completedSet = new Set(progress.map((p) => p.lessonId));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
          <BookOpen className="h-4 w-4" /> Complete Degree Curriculum
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Law Degree Subjects ({subjects.length} Courses)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Open any subject to study its unit-by-unit syllabus, statutory
          provisions, landmark case digests, and flashcards.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((sub) => {
          const lessonIds = sub.units.flatMap((u) =>
            u.chapters.flatMap((c) => c.lessons.map((l) => l.id))
          );
          const done = lessonIds.filter((id) => completedSet.has(id)).length;
          const pct =
            lessonIds.length > 0
              ? Math.round((done / lessonIds.length) * 100)
              : 0;

          return (
            <Link
              key={sub.id}
              href={`/app/subjects/${sub.id}`}
              prefetch={true}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-500 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                    {sub.code}
                  </span>
                  <span className="text-slate-500">
                    {sub.semester.label} &bull; {sub.credits} Cr
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {sub.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {sub.description}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>
                    {sub.units.length} Units &bull; {done}/{lessonIds.length} lessons
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
                    Study <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-1.5 rounded-full bg-blue-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
