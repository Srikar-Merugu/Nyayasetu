import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";

const steps = [
  { num: "01", title: "Register & Verify", desc: "Create your student account with email authentication and privacy-first DPDP-aligned controls." },
  { num: "02", title: "6-Step Academic Onboarding", desc: "Select your degree, university, academic regulation, year, semester, and learning preferences." },
  { num: "03", title: "Learn & Research", desc: "Complete Foundation lessons, study semester subjects with simple and detailed notes, and explore verified judgments." },
  { num: "04", title: "Practise, Evaluate & Grow", desc: "Take timed mock exams, submit written answers for rubric evaluation, argue in AI Moot Court, and track career milestones." },
];

export default function HowItWorksPage() {
  return (
    <MarketingPageShell
      eyebrow="Workflow"
      title="How NyayaSetu Guides You From Day 1 to Graduation"
      subtitle="A systematic academic loop combining structured reading, active recall, AI tutoring, and practical simulation."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {steps.map((s) => (
          <div key={s.num} className="border border-[#E2DFD7] bg-white p-6">
            <span className="font-serif text-3xl font-bold text-[#9A7B4F]">{s.num}</span>
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0B192C]">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#374151]">{s.desc}</p>
          </div>
        ))}
      </div>
    </MarketingPageShell>
  );
}
