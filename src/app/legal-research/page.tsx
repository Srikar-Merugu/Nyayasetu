import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";

export default function LegalResearchPage() {
  return (
    <MarketingPageShell
      eyebrow="Module 06"
      title="Case Law Learning Lab"
      subtitle="Search, filter, compare, and brief landmark Indian judgments with structured ratio decidendi and obiter dicta."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            title: "Structured Judgment Anatomy",
            desc: "Every case separates Background Facts, Legal Issues, Arguments, Relevant Provisions, Ratio Decidendi, and Obiter Dicta.",
          },
          {
            title: "Explain This Judgment AI",
            desc: "Simplify complex Constitution Bench opinions into clear takeaways for semester exams and moot memorials.",
          },
          {
            title: "Bookmarks, Notes & Case Briefs",
            desc: "Save personal annotations, filter by Court, Subject, or Year, and link directly to official court portals.",
          },
        ].map((item) => (
          <div key={item.title} className="border border-[#E2DFD7] bg-white p-6">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">{item.title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">{item.desc}</p>
          </div>
        ))}
      </div>
    </MarketingPageShell>
  );
}
