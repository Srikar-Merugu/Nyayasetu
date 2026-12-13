import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evaluateAnswerWithRubric } from "@/lib/ai-service";

const evalSchema = z.object({
  subjectTitle: z.string().min(2),
  questionPrompt: z.string().min(5),
  targetMarks: z.number().int().min(2).max(20),
  studentAnswerText: z.string().min(10),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const evaluations = await prisma.answerEvaluation.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return NextResponse.json({ evaluations });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = evalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide subject, question, marks, and your answer." },
      { status: 400 }
    );
  }

  const result = evaluateAnswerWithRubric(parsed.data);

  const saved = await prisma.answerEvaluation.create({
    data: {
      userId: user.id,
      subjectTitle: parsed.data.subjectTitle,
      questionPrompt: parsed.data.questionPrompt,
      targetMarks: parsed.data.targetMarks,
      studentAnswerText: parsed.data.studentAnswerText,
      overallScore: result.overallScore,
      criteriaScoresJson: JSON.stringify(result.criteriaScores),
      missingConcepts: result.missingConcepts,
      incorrectNotes: result.incorrectNotes,
      suggestions: result.suggestions,
      relevantCases: result.relevantCases,
      improvedAnswer: result.improvedAnswer,
      isDemoEvaluation: !process.env.OPENAI_API_KEY,
    },
  });

  return NextResponse.json({ evaluation: saved, criteriaScores: result.criteriaScores });
}
