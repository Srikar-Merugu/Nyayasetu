"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Plus, EyeOff, LogOut, ArrowLeft } from "lucide-react";

interface AdminProps {
  role: string;
  fullName: string;
  stats: {
    students: number;
    universities: number;
    subjects: number;
    judgments: number;
    examAttempts: number;
  };
  universities: { id: string; name: string; shortName: string; state: string; type: string }[];
  semesters: { id: string; label: string; uniName: string }[];
  subjects: { id: string; code: string; title: string; credits: number }[];
  reportedPosts: { id: string; title: string; content: string; author: string }[];
  auditLogs: { id: string; action: string; entityType: string; details: string | null; createdAt: string }[];
}

export function AdminClient({
  role,
  fullName,
  stats,
  universities: initialUnis,
  semesters,
  subjects: initialSubjects,
  reportedPosts: initialReported,
  auditLogs,
}: AdminProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "curriculum" | "moderation" | "audit">("overview");
  const [unis, setUnis] = useState(initialUnis);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [reported, setReported] = useState(initialReported);

  // Create University form
  const [uniName, setUniName] = useState("");
  const [uniShort, setUniShort] = useState("");
  const [uniState, setUniState] = useState("");

  // Create Subject form
  const [subCode, setSubCode] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [subDesc, setSubDesc] = useState("");
  const [subSemId, setSubSemId] = useState(semesters[0]?.id || "");
  const [msg, setMsg] = useState("");

  async function createUniversity(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_UNIVERSITY",
        name: uniName,
        shortName: uniShort,
        state: uniState,
      }),
    });
    const data = await res.json();
    if (res.ok && data.university) {
      setUnis((prev) => [...prev, data.university]);
      setUniName("");
      setUniShort("");
      setUniState("");
      setMsg("University added and published.");
    } else {
      setMsg(data.error || "Failed to add university.");
    }
  }

  async function createSubject(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_SUBJECT",
        code: subCode,
        title: subTitle,
        description: subDesc,
        semesterId: subSemId,
      }),
    });
    const data = await res.json();
    if (res.ok && data.subject) {
      setSubjects((prev) => [...prev, data.subject]);
      setSubCode("");
      setSubTitle("");
      setSubDesc("");
      setMsg("Subject published to student curriculum.");
    } else {
      setMsg(data.error || "Failed to add subject.");
    }
  }

  async function hidePost(postId: string) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "HIDE_POST", postId }),
    });
    setReported((prev) => prev.filter((p) => p.id !== postId));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <header className="border-b border-[#E2DFD7] bg-[#0B192C] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-[#C2A373]" />
            <div>
              <span className="font-serif text-lg font-bold">
                NyayaSetu {role === "ADMIN" ? "Admin" : "Faculty"} Portal
              </span>
              <p className="text-[11px] text-[#CBD5E1]">
                Signed in as {fullName} ({role})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link href="/app" className="inline-flex items-center gap-1 text-[#C2A373] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> Student View
            </Link>
            <button type="button" onClick={logout} className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white">
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap gap-2 border-b border-[#E2DFD7] pb-3">
          {[
            { id: "overview" as const, label: "Platform Analytics" },
            { id: "curriculum" as const, label: "Universities & Subjects" },
            { id: "moderation" as const, label: `Moderation (${reported.length})` },
            { id: "audit" as const, label: "Audit Logs" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs font-semibold ${
                tab === t.id
                  ? "bg-[#0B192C] text-white"
                  : "border border-[#D8D2C5] bg-white text-[#374151]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {msg && (
          <div className="border border-[#9A7B4F] bg-[#F3F0E8] px-4 py-2.5 text-xs font-medium text-[#0B192C]">
            {msg}
          </div>
        )}

        {tab === "overview" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Registered Students", val: stats.students },
              { label: "Universities", val: unis.length },
              { label: "Published Subjects", val: subjects.length },
              { label: "Verified Judgments", val: stats.judgments },
              { label: "Exam Attempts", val: stats.examAttempts },
            ].map((s) => (
              <div key={s.label} className="border border-[#D8D2C5] bg-white p-5">
                <p className="text-xs text-[#6B7280]">{s.label}</p>
                <p className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">{s.val}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "curriculum" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {role === "ADMIN" && (
              <form onSubmit={createUniversity} className="space-y-3 border border-[#D8D2C5] bg-white p-6">
                <h2 className="font-serif text-xl font-bold text-[#0B192C]">
                  Add University
                </h2>
                <input
                  required
                  type="text"
                  value={uniName}
                  onChange={(e) => setUniName(e.target.value)}
                  placeholder="Full University Name"
                  className="w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    value={uniShort}
                    onChange={(e) => setUniShort(e.target.value)}
                    placeholder="Short Name (e.g., NALSAR)"
                    className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="text"
                    value={uniState}
                    onChange={(e) => setUniState(e.target.value)}
                    placeholder="State (e.g., Telangana)"
                    className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="inline-flex items-center gap-1.5 bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white">
                  <Plus className="h-3.5 w-3.5" /> Add University
                </button>
              </form>
            )}

            <form onSubmit={createSubject} className="space-y-3 border border-[#D8D2C5] bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-[#0B192C]">
                Add Subject to Semester
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  value={subCode}
                  onChange={(e) => setSubCode(e.target.value)}
                  placeholder="Code (e.g., LAW-204)"
                  className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
                />
                <select
                  value={subSemId}
                  onChange={(e) => setSubSemId(e.target.value)}
                  className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
                >
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.uniName} — {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                type="text"
                value={subTitle}
                onChange={(e) => setSubTitle(e.target.value)}
                placeholder="Subject Title"
                className="w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={2}
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                placeholder="Subject description & scope..."
                className="w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <button type="submit" className="inline-flex items-center gap-1.5 bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white">
                <Plus className="h-3.5 w-3.5" /> Publish Subject
              </button>
            </form>

            <div className="border border-[#E2DFD7] bg-white p-6 lg:col-span-2">
              <h3 className="font-serif text-lg font-bold text-[#0B192C]">
                Active Subjects ({subjects.length})
              </h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                {subjects.map((s) => (
                  <div key={s.id} className="border border-[#E2DFD7] bg-[#FAF9F6] p-3">
                    <strong className="text-[#0B192C]">{s.code}</strong>: {s.title}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "moderation" && (
          <div className="space-y-3 border border-[#D8D2C5] bg-white p-6">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">
              Reported Community Posts
            </h2>
            {reported.length === 0 ? (
              <p className="text-sm text-[#6B7280]">No reported posts awaiting review.</p>
            ) : (
              reported.map((p) => (
                <div key={p.id} className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] p-4">
                  <div>
                    <p className="font-semibold text-[#0B192C]">{p.title}</p>
                    <p className="text-xs text-[#6B7280]">By {p.author}: {p.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => hidePost(p.id)}
                    className="inline-flex items-center gap-1 bg-red-800 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <EyeOff className="h-3.5 w-3.5" /> Hide Post
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "audit" && (
          <div className="border border-[#D8D2C5] bg-white p-6">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">
              System Audit Logs
            </h2>
            <div className="mt-4 space-y-2 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2">
                  <span>
                    <strong className="text-[#0B192C]">{log.action}</strong> ({log.entityType}) — {log.details}
                  </span>
                  <span className="text-[#6B7280]">{log.createdAt.slice(0, 10)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
