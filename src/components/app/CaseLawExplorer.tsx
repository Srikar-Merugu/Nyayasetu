"use client";

import { useState } from "react";
import { Search, Bookmark, Sparkles, ExternalLink } from "lucide-react";

interface JudgmentItem {
  id: string;
  caseName: string;
  slug: string;
  court: string;
  judgmentDate: string;
  year: number;
  primaryCitation: string;
  backgroundFacts: string;
  legalIssues: string;
  argumentsSummary: string;
  relevantProvisions: string;
  courtDecision: string;
  ratioDecidendi: string;
  obiterDicta: string | null;
  legalPrinciples: string;
  importance: string;
  examRelevance: string;
  originalUrl: string | null;
  subjectTitle: string;
}

export function CaseLawExplorer({
  judgments,
  initialBookmarkedIds,
}: {
  judgments: JudgmentItem[];
  initialBookmarkedIds: string[];
}) {
  const [query, setQuery] = useState("");
  const [courtFilter, setCourtFilter] = useState("ALL");
  const [selected, setSelected] = useState<JudgmentItem | null>(judgments[0] || null);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set(initialBookmarkedIds));
  const [aiBrief, setAiBrief] = useState<string>("");
  const [explaining, setExplaining] = useState(false);

  const courts = Array.from(new Set(judgments.map((j) => j.court)));

  const filtered = judgments.filter((j) => {
    const matchesCourt = courtFilter === "ALL" || j.court === courtFilter;
    const text = `${j.caseName} ${j.legalPrinciples} ${j.relevantProvisions} ${j.subjectTitle}`.toLowerCase();
    const matchesQuery = !query.trim() || text.includes(query.toLowerCase());
    return matchesCourt && matchesQuery;
  });

  async function toggleBookmark(j: JudgmentItem) {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entityType: "JUDGMENT",
        title: j.caseName,
        judgmentId: j.id,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarked((prev) => {
        const next = new Set(prev);
        if (data.bookmarked) next.add(j.id);
        else next.delete(j.id);
        return next;
      });
    }
  }

  async function explainJudgment(j: JudgmentItem) {
    setExplaining(true);
    setAiBrief("");
    const res = await fetch("/api/case-law/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judgmentId: j.id }),
    });
    const data = await res.json();
    if (res.ok) setAiBrief(data.explanation);
    setExplaining(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#6B7280]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search case name, Article/Section, or legal principle..."
            className="w-full border border-[#D8D2C5] bg-white py-2.5 pl-9 pr-4 text-sm focus:border-[#0B192C] focus:outline-none"
          />
        </div>
        <select
          value={courtFilter}
          onChange={(e) => setCourtFilter(e.target.value)}
          className="border border-[#D8D2C5] bg-white px-4 py-2.5 text-sm"
        >
          <option value="ALL">All Courts</option>
          {courts.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          {filtered.map((j) => (
            <button
              key={j.id}
              type="button"
              onClick={() => {
                setSelected(j);
                setAiBrief("");
              }}
              className={`block w-full border p-4 text-left transition-colors ${
                selected?.id === j.id
                  ? "border-[#0B192C] bg-[#F3F0E8]"
                  : "border-[#E2DFD7] bg-white hover:border-[#9A7B4F]"
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                {j.subjectTitle} &bull; {j.year}
              </span>
              <h3 className="mt-1 font-serif text-base font-bold text-[#0B192C]">
                {j.caseName}
              </h3>
              <p className="mt-1 text-xs text-[#6B7280]">{j.primaryCitation}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {selected ? (
            <div className="space-y-5 border border-[#D8D2C5] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DFD7] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                    {selected.court} &bull; {selected.judgmentDate}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B192C]">
                    {selected.caseName}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#6B7280]">
                    Citation: {selected.primaryCitation} &bull; {selected.examRelevance}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(selected)}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
                      bookmarked.has(selected.id)
                        ? "border-[#9A7B4F] bg-[#F3F0E8] text-[#0B192C]"
                        : "border-[#D8D2C5] text-[#374151]"
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {bookmarked.has(selected.id) ? "Saved" : "Bookmark"}
                  </button>
                  <button
                    type="button"
                    onClick={() => explainJudgment(selected)}
                    className="inline-flex items-center gap-1.5 bg-[#0B192C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#132844]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#C2A373]" />
                    {explaining ? "Generating..." : "Explain This Judgment"}
                  </button>
                </div>
              </div>

              {aiBrief && (
                <div className="border border-[#9A7B4F] bg-[#F3F0E8] p-4 text-sm whitespace-pre-line text-[#0B192C]">
                  {aiBrief}
                </div>
              )}

              <div className="space-y-4 text-sm leading-relaxed text-[#374151]">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0B192C]">Background Facts</h3>
                  <p className="mt-1">{selected.backgroundFacts}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0B192C]">Legal Issues</h3>
                  <p className="mt-1">{selected.legalIssues}</p>
                </div>
                <div className="border-l-2 border-[#0B192C] bg-[#FAF9F6] p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">Ratio Decidendi (Binding Principle)</h3>
                  <p className="mt-1 font-medium text-[#0B192C]">{selected.ratioDecidendi}</p>
                </div>
                {selected.obiterDicta && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0B192C]">Obiter Dicta</h3>
                    <p className="mt-1">{selected.obiterDicta}</p>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-3.5">
                    <h4 className="text-xs font-semibold text-[#0B192C]">Relevant Provisions</h4>
                    <p className="mt-1 text-xs">{selected.relevantProvisions}</p>
                  </div>
                  <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-3.5">
                    <h4 className="text-xs font-semibold text-[#0B192C]">Importance</h4>
                    <p className="mt-1 text-xs">{selected.importance}</p>
                  </div>
                </div>

                {selected.originalUrl && (
                  <a
                    href={selected.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D3F] hover:underline"
                  >
                    Official Judgment Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="border border-[#E2DFD7] bg-white p-8 text-center text-sm text-[#6B7280]">
              No matching judgments found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
