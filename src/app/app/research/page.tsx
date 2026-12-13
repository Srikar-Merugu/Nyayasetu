import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Search, ExternalLink, Scale } from "lucide-react";

export default async function LegalKnowledgeHubPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [updates, statutes] = await Promise.all([
    prisma.legalUpdate.findMany({ orderBy: { publicationDate: "desc" } }),
    prisma.statute.findMany({ include: { provisions: true } }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Search className="h-4 w-4" /> Module Ten &bull; Legal Knowledge Hub
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Legal Updates, Statutes &amp; BNS / IPC Transitions
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Verified constitutional developments, statutory frameworks, Case of
          the Week, and daily legal terminology.
        </p>
      </div>

      {/* Updates */}
      <div className="grid gap-5 md:grid-cols-3">
        {updates.map((u) => (
          <div
            key={u.id}
            className={`flex flex-col justify-between border p-5 ${
              u.isCaseOfTheWeek
                ? "border-[#0B192C] bg-[#F3F0E8]"
                : "border-[#E2DFD7] bg-white"
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                <span>{u.category}</span>
                <span>{u.publicationDate}</span>
              </div>
              <h2 className="mt-2 font-serif text-lg font-bold text-[#0B192C]">
                {u.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#374151]">
                {u.summary}
              </p>
            </div>
            <div className="mt-4 border-t border-[#D8D2C5] pt-3 text-[11px] text-[#6B7280]">
              <p>{u.issuingAuthority} &bull; {u.jurisdiction}</p>
              <a
                href={u.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-semibold text-[#0B192C] hover:underline"
              >
                {u.sourceName} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Statutes & BNS/BNSS/BSA vs IPC/CrPC/IEA */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-[#0B192C]" />
          <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
            Verified Statutory Frameworks (India)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {statutes.map((st) => (
            <div key={st.id} className="border border-[#D8D2C5] bg-white p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#8C6D3F]">{st.shortCode} ({st.year})</span>
                <span className="bg-[#F3F0E8] px-2 py-0.5 text-[10px] font-semibold text-[#0B192C]">
                  {st.status}
                </span>
              </div>
              <h3 className="mt-1 font-serif text-lg font-bold text-[#0B192C]">
                {st.name}
              </h3>
              {st.replacesCode && (
                <p className="mt-1 text-xs font-medium text-[#8C6D3F]">
                  Replaces: {st.replacesCode} (post-1 July 2024 offences)
                </p>
              )}
              <p className="mt-2 text-xs leading-relaxed text-[#374151]">
                {st.summary}
              </p>

              {st.provisions.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-[#E2DFD7] pt-3">
                  {st.provisions.map((p) => (
                    <div key={p.id} className="bg-[#FAF9F6] p-2.5 text-xs">
                      <p className="font-semibold text-[#0B192C]">
                        {p.sectionNumber}: {p.title}
                      </p>
                      <p className="mt-0.5 text-[#374151]">{p.simpleExplanation}</p>
                      {p.correspondingOld && (
                        <p className="mt-0.5 text-[11px] text-[#8C6D3F]">
                          Historical Mapping: {p.correspondingOld}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
