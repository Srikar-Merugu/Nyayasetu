import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ExamRunner } from "@/components/app/ExamRunner";
import { FileCheck2 } from "lucide-react";

export default async function ExamsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [exams, attempts] = await Promise.all([
    prisma.examination.findMany({
      where: { isPublished: true },
      include: {
        subject: {
          include: {
            questionBanks: {
              include: { questions: true },
            },
          },
        },
      },
    }),
    prisma.examinationAttempt.findMany({
      where: { userId: user.id, status: "SUBMITTED" },
      include: { examination: { select: { title: true } } },
      orderBy: { submittedAt: "desc" },
      take: 10,
    }),
  ]);

  const formattedExams = exams.map((ex) => ({
    id: ex.id,
    title: ex.title,
    mode: ex.mode,
    durationMins: ex.durationMins,
    totalMarks: ex.totalMarks,
    isSamplePaper: ex.isSamplePaper,
    subjectTitle: ex.subject?.title || "General Law",
    questions: ex.subject?.questionBanks.flatMap((qb) => qb.questions) || [],
  }));

  const formattedAttempts = attempts.map((a) => ({
    id: a.id,
    examTitle: a.examination.title,
    score: a.score,
    maxScore: a.maxScore,
    percentage: a.percentage,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <FileCheck2 className="h-4 w-4" /> Module Four &bull; Practice &amp; Mock Examinations
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Examination Preparation
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Timed unit tests, practice quizzes, and sample papers with instant
          objective evaluation and explanations.
        </p>
      </div>

      <ExamRunner exams={formattedExams} attempts={formattedAttempts} />
    </div>
  );
}
