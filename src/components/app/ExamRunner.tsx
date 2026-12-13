"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, XCircle, FileCheck2 } from "lucide-react";

interface QuestionItem {
  id: string;
  prompt: string;
  marks: number;
  optionsJson: string | null;
  difficulty: string;
}

interface ExamItem {
  id: string;
  title: string;
  mode: string;
  durationMins: number;
  totalMarks: number;
  isSamplePaper: boolean;
  subjectTitle: string;
  questions: QuestionItem[];
}

interface AttemptSummary {
  id: string;
  examTitle: string;
  score: number | null;
  maxScore: number;
  percentage: number | null;
}

interface EvaluatedAnswer {
  questionId: string;
  selectedOption: number | null;
  isCorrect: boolean;
  marksAwarded: number;
  explanation: string;
  correctOption: number | null;
}

export function ExamRunner({
  exams,
  attempts,
}: {
  exams: ExamItem[];
  attempts: AttemptSummary[];
}) {
  const [activeExam, setActiveExam] = useState<ExamItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    maxScore: number;
    percentage: number;
    evaluatedAnswers: EvaluatedAnswer[];
  } | null>(null);

  useEffect(() => {
    if (!activeExam || result) return;
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [activeExam, secondsLeft, result]);

  function startExam(exam: ExamItem) {
    setActiveExam(exam);
    setAnswers({});
    setResult(null);
    setSecondsLeft(exam.durationMins * 60);
  }

  async function submitExam() {
    if (!activeExam) return;
    setSubmitting(true);
    const payload = {
      examinationId: activeExam.id,
      answers: activeExam.questions.map((q) => ({
        questionId: q.id,
        selectedOption: answers[q.id] ?? null,
      })),
    };
    const res = await fetch("/api/exams/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setResult({
        score: data.attempt.score,
        maxScore: data.attempt.maxScore,
        percentage: data.attempt.percentage,
        evaluatedAnswers: data.evaluatedAnswers,
      });
    }
    setSubmitting(false);
  }

  if (activeExam) {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;

    return (
      <div className="space-y-6 border border-[#D8D2C5] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DFD7] pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
              {activeExam.mode} {activeExam.isSamplePaper ? "• Sample Practice Paper" : ""}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
              {activeExam.title}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            {!result && (
              <div className="flex items-center gap-1.5 border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-1.5 text-sm font-semibold text-[#0B192C]">
                <Clock className="h-4 w-4 text-[#8C6D3F]" />
                {mins}:{secs.toString().padStart(2, "0")}
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveExam(null)}
              className="border border-[#D8D2C5] px-3 py-1.5 text-xs font-medium text-[#374151]"
            >
              Exit Test
            </button>
          </div>
        </div>

        {result && (
          <div className="border border-[#0B192C] bg-[#F3F0E8] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
              Examination Result
            </p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-[#0B192C]">
              Score: {result.score} / {result.maxScore} ({Math.round(result.percentage)}%)
            </h3>
          </div>
        )}

        <div className="space-y-6">
          {activeExam.questions.map((q, idx) => {
            const opts: string[] = q.optionsJson ? JSON.parse(q.optionsJson) : [];
            const evalAns = result?.evaluatedAnswers.find((a) => a.questionId === q.id);

            return (
              <div key={q.id} className="border border-[#E2DFD7] bg-[#FAF9F6] p-5">
                <div className="flex items-center justify-between text-xs text-[#6B7280]">
                  <span>Question {idx + 1} ({q.marks} Marks)</span>
                  <span>{q.difficulty}</span>
                </div>
                <p className="mt-2 font-medium text-[#0B192C]">{q.prompt}</p>
                <div className="mt-3 space-y-2">
                  {opts.map((opt, oIdx) => {
                    const selected = answers[q.id] === oIdx;
                    const isCorrectOpt = evalAns?.correctOption === oIdx;
                    return (
                      <button
                        key={oIdx}
                        disabled={Boolean(result)}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`flex w-full items-center justify-between border px-3.5 py-2.5 text-left text-sm ${
                          result
                            ? isCorrectOpt
                              ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                              : selected
                              ? "border-red-600 bg-red-50 text-red-900"
                              : "border-[#E2DFD7] bg-white"
                            : selected
                            ? "border-[#0B192C] bg-[#F3F0E8] font-medium text-[#0B192C]"
                            : "border-[#E2DFD7] bg-white hover:border-[#9A7B4F]"
                        }`}
                      >
                        <span>{opt}</span>
                        {result && isCorrectOpt && <CheckCircle2 className="h-4 w-4 text-emerald-700" />}
                        {result && selected && !isCorrectOpt && <XCircle className="h-4 w-4 text-red-600" />}
                      </button>
                    );
                  })}
                </div>
                {evalAns && (
                  <div className="mt-3 border-t border-[#E2DFD7] pt-2.5 text-xs text-[#374151]">
                    <strong className="text-[#0B192C]">Explanation:</strong> {evalAns.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!result && (
          <button
            type="button"
            disabled={submitting}
            onClick={submitExam}
            className="bg-[#0B192C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#132844]"
          >
            {submitting ? "Calculating Score..." : "Submit Examination"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-5 md:grid-cols-2">
        {exams.map((ex) => (
          <div key={ex.id} className="flex flex-col justify-between border border-[#D8D2C5] bg-white p-6">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#8C6D3F]">
                  {ex.mode} &bull; {ex.subjectTitle}
                </span>
                {ex.isSamplePaper && (
                  <span className="bg-[#F3F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#8C6D3F]">
                    Sample Practice
                  </span>
                )}
              </div>
              <h2 className="mt-2 font-serif text-xl font-bold text-[#0B192C]">
                {ex.title}
              </h2>
              <p className="mt-2 text-xs text-[#6B7280]">
                {ex.questions.length} Questions &bull; {ex.durationMins} Minutes &bull; {ex.totalMarks} Marks
              </p>
            </div>
            <button
              type="button"
              disabled={ex.questions.length === 0}
              onClick={() => startExam(ex)}
              className="mt-5 inline-flex items-center justify-center gap-2 bg-[#0B192C] py-2.5 text-xs font-semibold text-white hover:bg-[#132844] disabled:opacity-40"
            >
              <FileCheck2 className="h-4 w-4" /> Start Test
            </button>
          </div>
        ))}
      </div>

      {attempts.length > 0 && (
        <div className="border border-[#E2DFD7] bg-white p-6">
          <h3 className="font-serif text-lg font-bold text-[#0B192C]">
            Past Examination Attempts
          </h3>
          <div className="mt-3 space-y-2 text-xs">
            {attempts.map((a) => (
              <div key={a.id} className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] px-4 py-2.5">
                <span className="font-medium text-[#0B192C]">{a.examTitle}</span>
                <span className="font-bold text-[#8C6D3F]">
                  {a.score ?? 0} / {a.maxScore} ({Math.round(a.percentage ?? 0)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
