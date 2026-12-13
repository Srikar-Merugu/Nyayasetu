import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";

export default function ExamPrepPage() {
  return (
    <MarketingPageShell
      eyebrow="Modules 04 & 05"
      title="Smart Examination Preparation & AI Answer Evaluator"
      subtitle="Master objective concepts with timed mocks and improve descriptive university answers with rubric-based evaluation."
    >
      <div className="grid gap-8 md:grid-cols-2">
        <div className="border border-[#E2DFD7] bg-white p-7">
          <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
            Five Examination Modes
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-[#374151]">
            <li><strong className="text-[#0B192C]">Practice Mode:</strong> Untimed learning with instant explanations.</li>
            <li><strong className="text-[#0B192C]">Unit Test Mode:</strong> Focused assessment per syllabus unit.</li>
            <li><strong className="text-[#0B192C]">Subject Test Mode:</strong> Comprehensive subject-level test.</li>
            <li><strong className="text-[#0B192C]">Full Semester Mock:</strong> Timed simulation of semester finals.</li>
            <li><strong className="text-[#0B192C]">Sample Practice Papers:</strong> Clearly labelled sample papers for exam pattern familiarity.</li>
          </ul>
        </div>
        <div className="border border-[#E2DFD7] bg-white p-7">
          <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
            AI Answer Evaluator (2, 5, 10 &amp; 15 Marks)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#374151]">
            Submit typed answers and receive criterion-wise scoring across Legal
            Understanding, Statutory Accuracy, Case Law Application, Legal
            Reasoning, Structure (IRAC), and Terminology—plus an improved sample
            answer.
          </p>
          <p className="mt-4 border-t border-[#E2DFD7] pt-3 text-xs text-[#6B7280]">
            Note: AI evaluation scores are educational estimates and do not
            represent official university examination marks.
          </p>
        </div>
      </div>
    </MarketingPageShell>
  );
}
