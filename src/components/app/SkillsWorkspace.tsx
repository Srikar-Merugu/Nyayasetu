"use client";

import { useState } from "react";
import { Gavel, FileText, ShieldAlert, CheckCircle2 } from "lucide-react";

interface Scenario {
  id: string;
  title: string;
  areaOfLaw: string;
  difficulty: string;
  facts: string;
  legalIssues: string;
  relevantAuthorities: string;
}

interface Template {
  id: string;
  title: string;
  category: string;
  description: string;
  structureGuide: string;
  starterTemplate: string;
}

export function SkillsWorkspace({
  scenarios,
  templates,
}: {
  scenarios: Scenario[];
  templates: Template[];
}) {
  const [tab, setTab] = useState<"moot" | "drafting" | "etiquette">("moot");

  // Moot state
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(scenarios[0] || null);
  const [side, setSide] = useState<"PETITIONER" | "RESPONDENT">("PETITIONER");
  const [submission, setSubmission] = useState("");
  const [mootReply, setMootReply] = useState<{ judgeReply: string; score: number } | null>(null);
  const [mootLoading, setMootLoading] = useState(false);

  // Drafting state
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(templates[0] || null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState(templates[0]?.starterTemplate || "");
  const [draftFeedback, setDraftFeedback] = useState("");
  const [draftSaving, setDraftSaving] = useState(false);

  async function submitMoot(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedScenario) return;
    setMootLoading(true);
    const res = await fetch("/api/skills/moot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scenarioId: selectedScenario.id,
        side,
        submission,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMootReply({ judgeReply: data.judgeReply, score: data.score });
    }
    setMootLoading(false);
  }

  async function submitDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTemplate) return;
    setDraftSaving(true);
    const res = await fetch("/api/skills/drafting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId: selectedTemplate.id,
        title: draftTitle || selectedTemplate.title,
        content: draftContent,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setDraftFeedback(data.submission.feedback);
    }
    setDraftSaving(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[#E2DFD7] pb-3">
        {[
          { id: "moot" as const, label: "AI Moot Court Simulator", icon: Gavel },
          { id: "drafting" as const, label: "Legal Drafting Practice", icon: FileText },
          { id: "etiquette" as const, label: "Courtroom Etiquette & Ethics", icon: ShieldAlert },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold ${
              tab === t.id
                ? "bg-[#0B192C] text-white"
                : "border border-[#D8D2C5] bg-white text-[#374151]"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "moot" && selectedScenario && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {scenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedScenario(s);
                  setMootReply(null);
                }}
                className={`block w-full border p-4 text-left ${
                  selectedScenario.id === s.id
                    ? "border-[#0B192C] bg-[#F3F0E8]"
                    : "border-[#E2DFD7] bg-white"
                }`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                  Educational Simulation &bull; {s.difficulty}
                </span>
                <h3 className="mt-1 font-serif text-base font-bold text-[#0B192C]">
                  {s.title}
                </h3>
                <p className="mt-1 text-xs text-[#6B7280]">{s.areaOfLaw}</p>
              </button>
            ))}
          </div>

          <div className="space-y-5 border border-[#D8D2C5] bg-white p-6 lg:col-span-8">
            <div className="border-b border-[#E2DFD7] pb-4">
              <span className="bg-[#F3F0E8] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#8C6D3F]">
                Simulated Moot Proposition (Educational Exercise)
              </span>
              <h2 className="mt-2 font-serif text-xl font-bold text-[#0B192C]">
                {selectedScenario.title}
              </h2>
              <p className="mt-2 text-sm text-[#374151]">{selectedScenario.facts}</p>
              <p className="mt-3 whitespace-pre-line text-xs text-[#0B192C]">
                <strong>Issues:</strong> {selectedScenario.legalIssues}
              </p>
              <p className="mt-2 text-xs text-[#6B7280]">
                <strong>Authorities:</strong> {selectedScenario.relevantAuthorities}
              </p>
            </div>

            <form onSubmit={submitMoot} className="space-y-4">
              <div className="flex gap-3">
                {(["PETITIONER", "RESPONDENT"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSide(s)}
                    className={`border px-4 py-2 text-xs font-semibold ${
                      side === s
                        ? "border-[#0B192C] bg-[#0B192C] text-white"
                        : "border-[#D8D2C5] bg-[#FAF9F6] text-[#374151]"
                    }`}
                  >
                    Argue as {s}
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={4}
                value={submission}
                onChange={(e) => setSubmission(e.target.value)}
                placeholder="May it please Your Lordships, Counsel appears for the Petitioner/Respondent..."
                className="w-full border border-[#D8D2C5] bg-[#FAF9F6] p-3.5 text-sm"
              />
              <button
                disabled={mootLoading}
                type="submit"
                className="bg-[#0B192C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#132844]"
              >
                {mootLoading ? "Bench Deliberating..." : "Present Oral Submission"}
              </button>
            </form>

            {mootReply && (
              <div className="border border-[#0B192C] bg-[#F3F0E8] p-4 text-sm">
                <p className="text-xs font-bold text-[#8C6D3F]">
                  Advocacy Score: {mootReply.score} / 10
                </p>
                <p className="mt-2 whitespace-pre-line text-[#0B192C]">
                  {mootReply.judgeReply}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "drafting" && selectedTemplate && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTemplate(t);
                  setDraftContent(t.starterTemplate);
                  setDraftFeedback("");
                }}
                className={`block w-full border p-4 text-left ${
                  selectedTemplate.id === t.id
                    ? "border-[#0B192C] bg-[#F3F0E8]"
                    : "border-[#E2DFD7] bg-white"
                }`}
              >
                <span className="text-[10px] font-semibold uppercase text-[#8C6D3F]">
                  {t.category}
                </span>
                <h3 className="mt-1 font-serif text-base font-bold text-[#0B192C]">
                  {t.title}
                </h3>
                <p className="mt-1 text-xs text-[#6B7280]">{t.description}</p>
              </button>
            ))}
          </div>

          <div className="space-y-4 border border-[#D8D2C5] bg-white p-6 lg:col-span-8">
            <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-3.5 text-xs text-[#374151]">
              <strong className="text-[#0B192C]">Structure Guide:</strong>{" "}
              <span className="whitespace-pre-line">{selectedTemplate.structureGuide}</span>
            </div>

            <form onSubmit={submitDraft} className="space-y-3">
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Draft title (optional)"
                className="w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <textarea
                rows={12}
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                className="w-full border border-[#D8D2C5] bg-[#FAF9F6] p-3.5 font-mono text-xs"
              />
              <button
                disabled={draftSaving}
                type="submit"
                className="bg-[#0B192C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#132844]"
              >
                {draftSaving ? "Saving & Reviewing..." : "Save & Review Draft"}
              </button>
            </form>

            {draftFeedback && (
              <div className="flex items-start gap-2 border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{draftFeedback}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "etiquette" && (
        <div className="grid gap-6 md:grid-cols-2">
          {[
            {
              title: "Courtroom Etiquette in India",
              body: "Address High Court and Supreme Court Judges as 'My Lord / Your Lordship' or 'Your Honour'. Stand when speaking, never interrupt opposing counsel, and cite full reporter references (SCC, AIR) accurately.",
            },
            {
              title: "Bar Council of India Professional Ethics",
              body: "Under the Advocates Act, 1961 and BCI Rules, an advocate owes duties to the Court (candour, never misleading on precedent), to the Client (confidentiality, diligence), and to Opponents (fairness).",
            },
            {
              title: "Client Interviewing & Counselling",
              body: "Listen chronologically, separate material facts from emotion, identify limitation periods, and explain realistic legal remedies without guaranteeing courtroom outcomes.",
            },
            {
              title: "Negotiation & Mediation",
              body: "Under the Mediation Act, 2023, focus on interest-based problem solving rather than rigid positional bargaining while preserving confidentiality.",
            },
          ].map((item) => (
            <div key={item.title} className="border border-[#E2DFD7] bg-white p-6">
              <h3 className="font-serif text-lg font-bold text-[#0B192C]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#374151]">{item.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
