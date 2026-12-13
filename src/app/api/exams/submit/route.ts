import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const submitSchema = z.object({
  examinationId: z.string().min(1),
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedOption: z.number().int().nullable(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid exam submission." }, { status: 400 });
  }

  const exam = await prisma.examination.findUnique({
    where: { id: parsed.data.examinationId },
  });
  if (!exam) {
    return NextResponse.json({ error: "Examination not found." }, { status: 404 });
  }

  const questionIds = parsed.data.answers.map((a) => a.questionId);
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
  });
  const qMap = new Map(questions.map((q) => [q.id, q]));

  let score = 0;
  let maxScore = 0;

  const evaluatedAnswers = parsed.data.answers.map((ans) => {
    const q = qMap.get(ans.questionId);
    if (!q) {
      return {
        questionId: ans.questionId,
        selectedOption: ans.selectedOption,
        isCorrect: false,
        marksAwarded: 0,
        explanation: "",
        correctOption: null,
      };
    }
    maxScore += q.marks;
    const isCorrect =
      ans.selectedOption !== null && ans.selectedOption === q.correctOption;
    const marksAwarded = isCorrect
      ? q.marks
      : ans.selectedOption !== null && exam.negativeMarking > 0
      ? -exam.negativeMarking
      : 0;
    score += marksAwarded;

    return {
      questionId: q.id,
      selectedOption: ans.selectedOption,
      isCorrect,
      marksAwarded,
      explanation: q.explanation,
      correctOption: q.correctOption,
    };
  });

  const percentage = maxScore > 0 ? Math.max(0, (score / maxScore) * 100) : 0;

  const attempt = await prisma.examinationAttempt.create({
    data: {
      userId: user.id,
      examinationId: exam.id,
      submittedAt: new Date(),
      score,
      maxScore,
      percentage,
      status: "SUBMITTED",
      answers: {
        create: evaluatedAnswers.map((a) => ({
          questionId: a.questionId,
          selectedOption: a.selectedOption,
          isCorrect: a.isCorrect,
          marksAwarded: a.marksAwarded,
        })),
      },
    },
  });

  return NextResponse.json({
    attempt,
    evaluatedAnswers,
  });
}
