import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";

export default function CareerDevelopmentPage() {
  return (
    <MarketingPageShell
      eyebrow="Module 09"
      title="Legal Career, Judiciary & AIBE Development Hub"
      subtitle="Clear, structured roadmaps across ten legal career paths—keeping university exams, AIBE, and recruitment exams cleanly separated."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[
          "Litigation & Trial Advocacy",
          "Corporate Law & M&A",
          "Judicial Services (PCS-J)",
          "Legal Research & Academia",
          "Government Legal Services",
          "In-House Counsel & Compliance",
          "Arbitration & ADR",
          "All India Bar Examination (AIBE)",
          "LL.M. & Higher Education",
        ].map((track) => (
          <div key={track} className="border border-[#E2DFD7] bg-white p-5">
            <h2 className="font-serif text-lg font-bold text-[#0B192C]">{track}</h2>
            <p className="mt-2 text-sm text-[#374151]">
              Semester-wise skill milestones, reading lists, and internship preparation checklists.
            </p>
          </div>
        ))}
      </div>
      <p className="mt-8 text-xs text-[#6B7280]">
        Disclaimer: NyayaSetu provides educational career guidance and sample
        internship tracking tools; it does not guarantee or promise placements
        or employment.
      </p>
    </MarketingPageShell>
  );
}
