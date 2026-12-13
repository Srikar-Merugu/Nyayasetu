import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flame,
  ArrowRight,
  Library,
  BrainCircuit,
  AlertTriangle,
} from "lucide-react";

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [
    subjects,
    progressRecords,
    studyPlans,
    assignments,
    examAttempts,
    upcomingExams,
    judgments,
    foundationCount,
  ] = await Promise.all([
    prisma.subject.findMany({
      where: user.profile?.semesterId
        ? { semesterId: user.profile.semesterId, isPublished: true }
        : { isPublished: true },
      include: {
        units: {
          include: {
            chapters: {
              include: { lessons: { select: { id: true, title: true, slug: true } } },
            },
          },
        },
      },
      take: 6,
    }),
    prisma.studentProgress.findMany({
      where: { userId: user.id },
      include: { lesson: { select: { id: true, title: true, slug: true, isFoundation: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.studyPlan.findMany({
      where: { userId: user.id },
      orderBy: { scheduledDate: "asc" },
      take: 4,
    }),
    prisma.assignment.findMany({
      where: { userId: user.id },
      orderBy: { dueDate: "asc" },
      take: 3,
    }),
    prisma.examinationAttempt.findMany({
      where: { userId: user.id, status: "SUBMITTED" },
      include: { examination: { select: { title: true } } },
      orderBy: { submittedAt: "desc" },
      take: 4,
    }),
    prisma.examination.findMany({
      where: { isPublished: true },
      take: 3,
    }),
    prisma.judgment.findMany({
      take: 3,
      orderBy: { year: "desc" },
    }),
    prisma.lesson.count({ where: { isFoundation: true } }),
  ]);

  const completedLessonIds = new Set(
    progressRecords.filter((p) => p.status === "COMPLETED").map((p) => p.lessonId)
  );

  let totalDegreeLessons = 0;
  const subjectProgress = subjects.map((subj) => {
    const lessonIds = subj.units.flatMap((u) =>
      u.chapters.flatMap((c) => c.lessons.map((l) => l.id))
    );
    totalDegreeLessons += lessonIds.length;
    const completed = lessonIds.filter((id) => completedLessonIds.has(id)).length;
    const pct = lessonIds.length > 0 ? Math.round((completed / lessonIds.length) * 100) : 0;
    return {
      id: subj.id,
      code: subj.code,
      title: subj.title,
      total: lessonIds.length,
      completed,
      pct,
    };
  });

  const overallPct =
    totalDegreeLessons > 0
      ? Math.round(
          (subjectProgress.reduce((acc, s) => acc + s.completed, 0) /
            totalDegreeLessons) *
            100
        )
      : 0;

  const foundationCompleted = progressRecords.filter(
    (p) => p.status === "COMPLETED" && p.lesson.isFoundation
  ).length;

  const totalMinutesLogged = progressRecords.reduce(
    (acc, p) => acc + p.timeSpentMins,
    0
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
            {user.profile?.programme?.name || "Law Programme"} &bull;{" "}
            {user.profile?.semester?.label || "Semester I"}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {user.profile?.university?.name || "Configure your university in Settings"}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/app/foundation"
            prefetch={true}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Law Foundation ({foundationCompleted}/{foundationCount})
          </Link>
          <Link
            href="/app/ai-professor"
            prefetch={true}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <BrainCircuit className="h-4 w-4" />
            Ask AI Professor
          </Link>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Overall Semester Progress</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{overallPct}%</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-blue-600" style={{ width: `${overallPct}%` }} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Study Streak</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-slate-900">
            <Flame className="h-6 w-6 text-blue-600" />
            {user.profile?.currentStreakDays ?? 0} Days
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Daily Goal: {user.profile?.dailyStudyGoalMins ?? 90} mins
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Weekly Learning Activity</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-slate-900">
            <Clock className="h-6 w-6 text-blue-600" />
            {totalMinutesLogged} mins
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {completedLessonIds.size} lessons completed
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Mock Tests Completed</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-bold text-slate-900">
            <FileCheck2 className="h-6 w-6 text-blue-600" />
            {examAttempts.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {examAttempts[0]?.percentage != null
              ? `Latest score: ${Math.round(examAttempts[0].percentage)}%`
              : "Take your first practice test"}
          </p>
        </div>
      </div>

      {/* Subject-wise Progress & Study Schedule */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-[#E2DFD7] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E2DFD7] pb-3">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">
              Subject-Wise Progress
            </h2>
            <Link href="/app/subjects" className="text-xs font-semibold text-[#8C6D3F] hover:underline">
              View All Subjects
            </Link>
          </div>
          <div className="mt-4 space-y-4">
            {subjectProgress.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                No subjects mapped to this semester yet. Browse all subjects or update your semester in Settings.
              </p>
            ) : (
              subjectProgress.map((s) => (
                <Link
                  key={s.id}
                  href={`/app/subjects/${s.id}`}
                  className="block border border-[#E2DFD7] bg-[#FAF9F6] p-4 transition-colors hover:border-[#0B192C]"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                        {s.code}
                      </span>
                      <h3 className="font-semibold text-[#0B192C]">{s.title}</h3>
                    </div>
                    <span className="text-sm font-bold text-[#0B192C]">{s.pct}%</span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full bg-[#E2DFD7]">
                    <div className="h-1.5 bg-[#0B192C]" style={{ width: `${s.pct}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-[#6B7280]">
                    {s.completed} of {s.total} lessons completed
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Today's Study Schedule */}
        <div className="border border-[#E2DFD7] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E2DFD7] pb-3">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">
              Study Schedule
            </h2>
            <Link href="/app/planner" className="text-xs font-semibold text-[#8C6D3F] hover:underline">
              Open Planner
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {studyPlans.length === 0 ? (
              <p className="text-sm text-[#6B7280]">No tasks scheduled yet.</p>
            ) : (
              studyPlans.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 border border-[#E2DFD7] bg-[#FAF9F6] p-3"
                >
                  <div className="flex items-start gap-2.5">
                    {task.status === "COMPLETED" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6D3F]" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-[#0B192C]">{task.title}</p>
                      <p className="text-xs text-[#6B7280]">
                        {task.scheduledDate} &bull; {task.durationMins} mins &bull; {task.taskType}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 border-t border-[#E2DFD7] pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
              Assignment Deadlines
            </h3>
            <div className="mt-2.5 space-y-2">
              {assignments.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No pending assignments.</p>
              ) : (
                assignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111827]">{a.title}</span>
                    <span className="text-[#6B7280]">Due {a.dueDate}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recommendations, Weak Topics, Upcoming Exams, Recent Judgments */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="border border-[#E2DFD7] bg-white p-6">
          <div className="flex items-center gap-2 text-[#0B192C]">
            <AlertTriangle className="h-4 w-4 text-[#8C6D3F]" />
            <h2 className="font-serif text-lg font-bold">
              AI Focus &amp; Weak-Topic Analysis
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#374151]">
            Based on your current progress, prioritise{" "}
            <strong className="text-[#0B192C]">
              Strict vs Absolute Liability (M.C. Mehta)
            </strong>{" "}
            and complete your{" "}
            <strong className="text-[#0B192C]">Law School Foundation</strong>{" "}
            module on reading Bare Acts.
          </p>
          <Link
            href="/app/evaluator"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0B192C] underline"
          >
            Practise a 10-Mark Answer <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="border border-[#E2DFD7] bg-white p-6">
          <div className="flex items-center gap-2 text-[#0B192C]">
            <BookOpen className="h-4 w-4 text-[#8C6D3F]" />
            <h2 className="font-serif text-lg font-bold">Available Mock Tests</h2>
          </div>
          <div className="mt-3 space-y-2.5">
            {upcomingExams.map((ex) => (
              <Link
                key={ex.id}
                href="/app/exams"
                className="block border border-[#E2DFD7] bg-[#FAF9F6] p-3 text-xs hover:border-[#0B192C]"
              >
                <p className="font-semibold text-[#0B192C]">{ex.title}</p>
                <p className="mt-0.5 text-[#6B7280]">
                  {ex.durationMins} mins &bull; {ex.totalMarks} marks &bull; {ex.mode}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="border border-[#E2DFD7] bg-white p-6">
          <div className="flex items-center gap-2 text-[#0B192C]">
            <Library className="h-4 w-4 text-[#8C6D3F]" />
            <h2 className="font-serif text-lg font-bold">Landmark Judgments</h2>
          </div>
          <div className="mt-3 space-y-2.5">
            {judgments.map((j) => (
              <Link
                key={j.id}
                href={`/app/case-law?case=${j.slug}`}
                className="block border border-[#E2DFD7] bg-[#FAF9F6] p-3 text-xs hover:border-[#0B192C]"
              >
                <p className="font-semibold text-[#0B192C]">{j.caseName}</p>
                <p className="mt-0.5 text-[#6B7280]">
                  {j.court} &bull; {j.primaryCitation}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
