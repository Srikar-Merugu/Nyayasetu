"use client";

import { useEffect, useState } from "react";
import { PenTool, AlertCircle, CheckCircle2 } from "lucide-react";

interface EvaluationResult {
  id: string;
  subjectTitle: string;
  questionPrompt: string;
  targetMarks: number;
  overallScore: number;
  criteriaScoresJson: string;
  missingConcepts: string;
  incorrectNotes: string;
  suggestions: string;
  relevantCases: string;
  improvedAnswer: string;
  isDemoEvaluation: boolean;
}

export default function AnswerEvaluatorPage() {
  const [subjectTitle, setSubjectTitle] = useState("Constitutional Law – I");
  const [targetMarks, setTargetMarks] = useState(10);
  const [questionPrompt, setQuestionPrompt] = useState(
    "Explain the expansion of Article 21 from A.K. Gopalan to Maneka Gandhi and Puttaswamy."
  );
  const [studentAnswerText, setStudentAnswerText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [history, setHistory] = useState<EvaluationResult[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/evaluator")
      .then((r) => r.json())
      .then((d) => setHistory(d.evaluations || []))
      .catch(() => {});
  }, []);

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/evaluator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectTitle,
          questionPrompt,
          targetMarks,
          studentAnswerText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Evaluation failed.");
      } else {
        setResult(data.evaluation);
        setHistory((prev) => [data.evaluation, ...prev]);
      }
    } finally {
      setLoading(false);
    }
  }

  let criteria: Record<string, number> = {};
  if (result?.criteriaScoresJson) {
    try {
      criteria = JSON.parse(result.criteriaScoresJson);
    } catch {
      criteria = {};
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <PenTool className="h-4 w-4" /> Module Five &bull; Rubric-Based Feedback
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          AI Answer Evaluator
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Submit 2, 5, 10, or 15-mark university answers for structured feedback
          on legal understanding, statutory citations, case laws, and IRAC
          structure.
        </p>
      </div>

      <div className="border border-[#D8D2C5] bg-[#F3F0E8] px-4 py-3 text-xs text-[#374151]">
        <strong className="text-[#0B192C]">Important Notice:</strong> AI
        evaluation scores are educational estimates to guide your answer-writing
        practice and are <strong>not official university marks</strong>.
      </div>

      <form onSubmit={handleEvaluate} className="space-y-4 border border-[#D8D2C5] bg-white p-6">
        {error && (
          <div className="flex items-center gap-2 border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
              Subject
            </label>
            <select
              value={subjectTitle}
              onChange={(e) => setSubjectTitle(e.target.value)}
              className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
            >
              <option>Constitutional Law – I</option>
              <option>Constitutional Law – II</option>
              <option>Law of Torts &amp; Consumer Protection</option>
              <option>Law of Contract – I</option>
              <option>Law of Contract – II (Special Contracts)</option>
              <option>Criminal Law – I (BNS 2023)</option>
              <option>Criminal Law – II (BNSS 2023)</option>
              <option>Bharatiya Sakshya Adhiniyam, 2023 (Evidence)</option>
              <option>Code of Civil Procedure, 1908</option>
              <option>Family Law – I &amp; II</option>
              <option>Company Law (Companies Act, 2013)</option>
              <option>Jurisprudence &amp; Legal Method</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
              Question Weightage (Marks)
            </label>
            <select
              value={targetMarks}
              onChange={(e) => setTargetMarks(Number(e.target.value))}
              className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
            >
              <option value={2}>2 Marks (Short Note)</option>
              <option value={5}>5 Marks (Brief Answer)</option>
              <option value={10}>10 Marks (Standard Question)</option>
              <option value={15}>15 Marks (Long Essay / Problem)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
            Examination Question
          </label>
          <input
            required
            type="text"
            value={questionPrompt}
            onChange={(e) => setQuestionPrompt(e.target.value)}
            className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
            Your Answer
          </label>
          <textarea
            required
            rows={7}
            value={studentAnswerText}
            onChange={(e) => setStudentAnswerText(e.target.value)}
            placeholder="Write your answer using Issue, Rule (Articles/Sections), Case Laws, Application, and Conclusion..."
            className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="bg-[#0B192C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#132844] disabled:opacity-50"
        >
          {loading ? "Evaluating..." : "Evaluate My Answer"}
        </button>
      </form>

      {result && (
        <div className="space-y-5 border border-[#0B192C] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DFD7] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                {result.isDemoEvaluation ? "IRAC & Statutory Rubric Evaluation" : "AI Rubric Evaluation"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Estimated Score: {result.overallScore} / {result.targetMarks}
              </h2>
            </div>
            <CheckCircle2 className="h-8 w-8 text-[#8C6D3F]" />
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Object.entries(criteria).map(([k, v]) => (
              <div key={k} className="border border-[#E2DFD7] bg-[#FAF9F6] p-3 text-center">
                <p className="text-[11px] font-semibold uppercase text-[#6B7280]">{k}</p>
                <p className="mt-1 font-serif text-xl font-bold text-[#0B192C]">{v}/10</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-4">
              <h3 className="font-semibold text-[#0B192C]">Missing Concepts / Citations</h3>
              <p className="mt-1.5 text-[#374151]">{result.missingConcepts}</p>
            </div>
            <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-4">
              <h3 className="font-semibold text-[#0B192C]">Suggested Improvements</h3>
              <p className="mt-1.5 text-[#374151]">{result.suggestions}</p>
            </div>
            <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-4">
              <h3 className="font-semibold text-[#0B192C]">Relevant Case Laws to Cite</h3>
              <p className="mt-1.5 text-[#374151]">{result.relevantCases}</p>
            </div>
            <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-4">
              <h3 className="font-semibold text-[#0B192C]">Accuracy Check</h3>
              <p className="mt-1.5 text-[#374151]">{result.incorrectNotes}</p>
            </div>
          </div>

          <div className="border border-[#D8D2C5] bg-[#F3F0E8] p-4 text-sm">
            <h3 className="font-semibold text-[#0B192C]">Improved Sample Answer Structure</h3>
            <p className="mt-2 whitespace-pre-line text-[#374151]">{result.improvedAnswer}</p>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="border border-[#E2DFD7] bg-white p-6">
          <h2 className="font-serif text-lg font-bold text-[#0B192C]">
            Recent Answer Evaluations
          </h2>
          <div className="mt-3 space-y-2 text-xs">
            {history.slice(0, 5).map((h) => (
              <div key={h.id} className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] px-4 py-2.5">
                <span className="font-medium text-[#0B192C]">
                  {h.subjectTitle}: {h.questionPrompt.slice(0, 70)}...
                </span>
                <span className="font-bold text-[#8C6D3F]">
                  {h.overallScore} / {h.targetMarks}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
