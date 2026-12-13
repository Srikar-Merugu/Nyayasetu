import Link from "next/link";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { CheckCircle2 } from "lucide-react";

export default function PricingPage() {
  return (
    <MarketingPageShell
      eyebrow="Pricing"
      title="Accessible Plans for Indian Law Students"
      subtitle="Start free with Law School Foundation and upgrade as your semester workload grows. Illustrative sample pricing shown below."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {[
          {
            name: "Foundation Free",
            price: "₹0",
            desc: "For beginners exploring law school.",
            items: ["Full Foundation Module", "5 AI Professor queries/day", "Basic Study Planner", "Community Access"],
          },
          {
            name: "Scholar Monthly",
            price: "₹499 / mo",
            desc: "For active semester preparation.",
            items: ["All Semester Subjects", "Unlimited AI Law Professor", "Mock Exams & Answer Evaluator", "Moot Court & Drafting Lab"],
          },
          {
            name: "Pro Annual",
            price: "₹4,499 / yr",
            desc: "Complete multi-year companion.",
            items: ["Everything in Scholar", "Judiciary & AIBE Tracks", "Detailed Weakness Analytics", "Priority AI Evaluation"],
          },
        ].map((p) => (
          <div key={p.name} className="flex flex-col justify-between border border-[#E2DFD7] bg-white p-7">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">{p.name}</h2>
              <p className="mt-1 text-sm text-[#6B7280]">{p.desc}</p>
              <p className="mt-4 font-serif text-3xl font-bold text-[#0B192C]">{p.price}</p>
              <ul className="mt-6 space-y-2.5 text-sm text-[#374151]">
                {p.items.map((i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#8C6D3F]" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/signup" className="mt-8 block bg-[#0B192C] py-3 text-center text-sm font-semibold text-white hover:bg-[#132844]">
              Get Started
            </Link>
          </div>
        ))}
      </div>
    </MarketingPageShell>
  );
}
