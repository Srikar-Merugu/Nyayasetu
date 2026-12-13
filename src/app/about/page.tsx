import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { ShieldCheck, BookOpen, Scale } from "lucide-react";

export default function AboutPage() {
  return (
    <MarketingPageShell
      eyebrow="About NyayaSetu"
      title="Built to Make Indian Legal Education Structured, Accessible & Rigorous"
      subtitle="NyayaSetu bridges the gap between dense statutory texts, scattered university syllabi, and practical courtroom readiness."
    >
      <div className="grid gap-10 lg:grid-cols-3">
        <div className="border border-[#E2DFD7] bg-white p-6">
          <BookOpen className="h-6 w-6 text-[#0B192C]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">
            Beginner-First Pedagogy
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            Every student starts law school without knowing legal Latin, Bare Act
            structure, or judgment reading. Our Foundation module builds that
            bedrock before diving into degree subjects.
          </p>
        </div>
        <div className="border border-[#E2DFD7] bg-white p-6">
          <Scale className="h-6 w-6 text-[#0B192C]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">
            Statutory Accuracy First
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            With India&apos;s transition to the Bharatiya Nyaya Sanhita (BNS),
            BNSS, and BSA in 2024, we maintain strict separation between
            current Sanhitas and historical IPC, CrPC, and Evidence Act provisions.
          </p>
        </div>
        <div className="border border-[#E2DFD7] bg-white p-6">
          <ShieldCheck className="h-6 w-6 text-[#0B192C]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">
            University-Agnostic Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            Indian legal education spans NLUs, Central Universities, and State
            Universities—each with distinct regulations. Our curriculum engine
            models every university and regulation cleanly.
          </p>
        </div>
      </div>
    </MarketingPageShell>
  );
}
