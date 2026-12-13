import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { ShieldAlert, CheckCircle2 } from "lucide-react";

export default function AiProfessorPage() {
  return (
    <MarketingPageShell
      eyebrow="Module 03"
      title="AI Law Professor: Grounded, Cited, Context-Aware"
      subtitle="Designed for Indian legal education—connecting responses to verified statutes and Supreme Court judgments without fabricating citations."
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="border border-[#E2DFD7] bg-white p-7">
          <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
            Structured 9-Part Legal Explanation
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm text-[#374151]">
            {[
              "1. Direct Concept Overview",
              "2. Official Statutory / Constitutional Text",
              "3. Meaning in Simple Plain English",
              "4. Detailed Doctrinal & Legal Explanation",
              "5. Verified Landmark Supreme Court Judgments",
              "6. Practical Courtroom & Daily-Life Examples",
              "7. Related Provisions & BNS/IPC Distinction",
              "8. University Exam-Oriented Questions",
              "9. Quick Knowledge Check",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#8C6D3F]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-[#D8D2C5] bg-[#F3F0E8] p-7">
          <div className="flex items-center gap-2 text-[#0B192C]">
            <ShieldAlert className="h-5 w-5 text-[#8C6D3F]" />
            <h2 className="font-serif text-2xl font-bold">
              Legal Accuracy Safeguards
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#374151]">
            Every response explicitly identifies the jurisdiction (India),
            statutory effective dates (such as 1 July 2024 for BNS/BNSS/BSA),
            and retrieval sources. When an answer falls outside verified
            sources, the AI Law Professor clearly flags uncertainty.
          </p>
          <p className="mt-4 text-xs text-[#6B7280]">
            Educational Disclaimer: The AI Law Professor is an academic learning
            companion and is not a substitute for professional legal advice from
            a practising advocate.
          </p>
        </div>
      </div>
    </MarketingPageShell>
  );
}
