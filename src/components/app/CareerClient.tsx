"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: string;
  location: string;
  stipend: string | null;
  deadline: string;
  description: string;
  isSample: boolean;
}

export function CareerClient({
  opportunities,
  appliedIds,
}: {
  opportunities: Opportunity[];
  appliedIds: string[];
}) {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set(appliedIds));

  async function trackApplication(opportunityId: string) {
    const res = await fetch("/api/career/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opportunityId, status: "APPLIED" }),
    });
    if (res.ok) {
      setSavedIds((prev) => new Set([...prev, opportunityId]));
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Litigation & Advocacy", desc: "District/High Court chambers, CPC/BNSS procedure, drafting plaints & writs." },
          { title: "Corporate & M&A", desc: "Contract Act, Companies Act 2013, SEBI regulations, due diligence." },
          { title: "Judicial Services (PCS-J)", desc: "State judiciary prelims & mains, judgment writing, BNS/BNSS/BSA & CPC." },
          { title: "AIBE Qualification", desc: "Bar Council of India All India Bar Examination Bare Act indexing." },
          { title: "Arbitration & ADR", desc: "Arbitration & Conciliation Act 1996, Mediation Act 2023, commercial disputes." },
          { title: "Legal Research & Academia", desc: "Constitutional jurisprudence, law review writing, LL.M. & UGC-NET prep." },
        ].map((r) => (
          <div key={r.title} className="border border-[#E2DFD7] bg-white p-5">
            <h3 className="font-serif text-lg font-bold text-[#0B192C]">{r.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">{r.desc}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
            Sample Internship &amp; Clerkship Tracker
          </h2>
          <span className="text-xs text-[#6B7280]">
            Educational sample listings — no placement guarantees
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {opportunities.map((opp) => {
            const applied = savedIds.has(opp.id);
            return (
              <div key={opp.id} className="flex flex-col justify-between border border-[#D8D2C5] bg-white p-5">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                    {opp.category} {opp.isSample ? "• Sample" : ""}
                  </span>
                  <h3 className="mt-1 font-serif text-lg font-bold text-[#0B192C]">
                    {opp.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#374151]">
                    {opp.organization} &bull; {opp.location}
                  </p>
                  <p className="mt-2 text-xs text-[#6B7280]">{opp.description}</p>
                  <p className="mt-2 text-xs font-medium text-[#0B192C]">
                    {opp.stipend} &bull; Deadline: {opp.deadline}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={applied}
                  onClick={() => trackApplication(opp.id)}
                  className={`mt-4 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold ${
                    applied
                      ? "bg-emerald-800 text-white"
                      : "bg-[#0B192C] text-white hover:bg-[#132844]"
                  }`}
                >
                  {applied ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Tracked as Applied
                    </>
                  ) : (
                    "Track Application"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
