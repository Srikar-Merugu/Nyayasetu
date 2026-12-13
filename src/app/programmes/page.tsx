import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";

const programmes = [
  { code: "BA LL.B.", duration: "5 Years / 10 Semesters", desc: "Integrated Arts & Law programme covering Political Science, Sociology, Economics, History alongside all BCI core and elective law subjects." },
  { code: "BBA LL.B.", duration: "5 Years / 10 Semesters", desc: "Integrated Business Administration & Law programme tailored for corporate law, commercial transactions, governance, and compliance." },
  { code: "B.Com LL.B.", duration: "5 Years / 10 Semesters", desc: "Integrated Commerce & Law programme combining Financial Accounting, Taxation, Auditing, and Corporate Legal Practice." },
  { code: "B.Sc LL.B.", duration: "5 Years / 10 Semesters", desc: "Integrated Science & Law programme ideal for Intellectual Property, Technology Law, Cyber Law, and Forensic Jurisprudence." },
  { code: "LL.B. (3 Years)", duration: "3 Years / 6 Semesters", desc: "Intensive professional law degree for graduates from any recognised discipline, focused on core substantive, procedural, and clinical papers." },
];

export default function ProgrammesPage() {
  return (
    <MarketingPageShell
      eyebrow="Academic Programmes"
      title="Built for Every Recognised Indian Law Degree"
      subtitle="Our relational curriculum engine adapts to university-specific regulations, semester structures, and syllabus revisions."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {programmes.map((p) => (
          <div key={p.code} className="border border-[#E2DFD7] bg-white p-6">
            <span className="inline-block border border-[#D8D2C5] bg-[#F3F0E8] px-2.5 py-1 text-xs font-semibold text-[#8C6D3F]">
              {p.duration}
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-[#0B192C]">
              {p.code}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
              {p.desc}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-10 border border-[#D8D2C5] bg-[#F3F0E8] p-6 text-sm text-[#374151]">
        <strong className="text-[#0B192C]">Curriculum Integrity Policy:</strong>{" "}
        NyayaSetu never assigns an invented university syllabus as an official
        curriculum. Sample structures are clearly labelled until verified by an
        institution or academic administrator.
      </div>
    </MarketingPageShell>
  );
}
