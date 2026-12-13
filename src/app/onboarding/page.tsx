"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Scale, Check, ArrowRight, ArrowLeft } from "lucide-react";

interface SemesterOption {
  id: string;
  semesterNumber: number;
  label: string;
}

interface YearOption {
  id: string;
  yearNumber: number;
  label: string;
  semesters: SemesterOption[];
}

interface RegulationOption {
  id: string;
  title: string;
  universityId: string;
  programmeId: string;
  academicYears: YearOption[];
}

interface ProgrammeOption {
  id: string;
  name: string;
  code: string;
  durationYears: number;
  description: string;
}

interface UniversityOption {
  id: string;
  name: string;
  shortName: string;
  state: string;
  type: string;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [programmes, setProgrammes] = useState<ProgrammeOption[]>([]);
  const [universities, setUniversities] = useState<UniversityOption[]>([]);
  const [regulations, setRegulations] = useState<RegulationOption[]>([]);

  const [programmeId, setProgrammeId] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [regulationId, setRegulationId] = useState("");
  const [academicYearId, setAcademicYearId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "hi" | "te">("en");
  const [preferences, setPreferences] = useState<string[]>(["Beginner-friendly notes", "Case-law summaries"]);

  useEffect(() => {
    fetch("/api/onboarding/options")
      .then((r) => r.json())
      .then((data) => {
        setProgrammes(data.programmes || []);
        setUniversities(data.universities || []);
        setRegulations(data.regulations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const selectedProgramme = programmes.find((p) => p.id === programmeId) || null;
  const matchingRegulations = regulations.filter(
    (r) =>
      r.academicYears.length > 0 &&
      r.universityId === universityId &&
      (!programmeId || r.programmeId === programmeId)
  );
  const durationFallbackRegulations = regulations.filter(
    (r) =>
      r.academicYears.length > 0 &&
      (!selectedProgramme ||
        r.academicYears.length === selectedProgramme.durationYears)
  );
  const displayRegulations =
    matchingRegulations.length > 0
      ? matchingRegulations
      : durationFallbackRegulations.length > 0
      ? durationFallbackRegulations
      : regulations.filter((r) => r.academicYears.length > 0);

  const selectedRegulation =
    regulations.find((r) => r.id === regulationId) ||
    displayRegulations[0] ||
    null;
  const availableYears = selectedRegulation?.academicYears || [];
  const selectedYear =
    availableYears.find((y) => y.id === academicYearId) ||
    availableYears[0] ||
    null;
  const availableSemesters = selectedYear?.semesters || [];

  async function handleFinish() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/onboarding/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programmeId,
          universityId,
          regulationId: regulationId || selectedRegulation?.id || null,
          academicYearId: academicYearId || selectedYear?.id || null,
          semesterId: semesterId || availableSemesters[0]?.id || null,
          preferredLanguage,
          learningPreferences: preferences.join(", "),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Unable to save profile.");
        setSaving(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-[#374151]">
        Loading academic options...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between border-b border-[#E2DFD7] pb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#0B192C] text-[#C2A373]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#0B192C]">
                Academic Profile Setup
              </h1>
              <p className="text-xs text-[#6B7280]">Step {step} of 6</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className={`h-2 w-8 ${
                  n <= step ? "bg-[#0B192C]" : "bg-[#E2DFD7]"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 border border-[#D8D2C5] bg-white p-7 shadow-sm">
          {error && (
            <div className="mb-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Step 1: Select Your Law Degree Programme
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Choose your 5-year integrated or 3-year graduate law programme.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {programmes.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProgrammeId(p.id)}
                    className={`border p-4 text-left transition-colors ${
                      programmeId === p.id
                        ? "border-[#0B192C] bg-[#F3F0E8]"
                        : "border-[#E2DFD7] bg-[#FAF9F6] hover:border-[#9A7B4F]"
                    }`}
                  >
                    <p className="font-serif text-lg font-bold text-[#0B192C]">
                      {p.name}
                    </p>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      {p.durationYears} Years &bull; {p.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Step 2: Select Your University
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Sample university structures are clearly labelled until official institution verification.
              </p>
              <div className="mt-5 space-y-3">
                {universities.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setUniversityId(u.id);
                      setRegulationId("");
                      setAcademicYearId("");
                      setSemesterId("");
                    }}
                    className={`flex w-full items-center justify-between border p-4 text-left ${
                      universityId === u.id
                        ? "border-[#0B192C] bg-[#F3F0E8]"
                        : "border-[#E2DFD7] bg-[#FAF9F6] hover:border-[#9A7B4F]"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#0B192C]">{u.name}</p>
                      <p className="text-xs text-[#6B7280]">
                        {u.type} &bull; {u.state}
                      </p>
                    </div>
                    {universityId === u.id && <Check className="h-5 w-5 text-[#0B192C]" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Step 3: Academic Regulation / Syllabus Version
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Select the curriculum regulation applicable to your admission batch.
              </p>
              <div className="mt-5 space-y-3">
                {displayRegulations.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRegulationId(r.id)}
                    className={`flex w-full items-center justify-between border p-4 text-left ${
                      (regulationId || selectedRegulation?.id) === r.id
                        ? "border-[#0B192C] bg-[#F3F0E8]"
                        : "border-[#E2DFD7] bg-[#FAF9F6]"
                    }`}
                  >
                    <span className="font-medium text-[#0B192C]">{r.title}</span>
                    {(regulationId || selectedRegulation?.id) === r.id && (
                      <Check className="h-5 w-5 text-[#0B192C]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Step 4: Select Current Academic Year
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {availableYears.length > 0 ? (
                  availableYears.map((y) => (
                    <button
                      key={y.id}
                      type="button"
                      onClick={() => {
                        setAcademicYearId(y.id);
                        setSemesterId(y.semesters[0]?.id || "");
                      }}
                      className={`border p-4 text-left ${
                        (academicYearId || selectedYear?.id) === y.id
                          ? "border-[#0B192C] bg-[#F3F0E8]"
                          : "border-[#E2DFD7] bg-[#FAF9F6]"
                      }`}
                    >
                      <p className="font-serif text-lg font-bold text-[#0B192C]">{y.label}</p>
                      <p className="text-xs text-[#6B7280]">
                        Year {y.yearNumber} &bull; {y.semesters.map((s) => s.label).join(" / ")}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[#6B7280]">
                    Defaulting to First Year curriculum structure. You can update this anytime in Settings.
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Step 5: Select Current Semester
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {availableSemesters.length > 0 ? (
                  availableSemesters.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSemesterId(s.id)}
                      className={`border p-4 text-left ${
                        (semesterId || availableSemesters[0]?.id) === s.id
                          ? "border-[#0B192C] bg-[#F3F0E8]"
                          : "border-[#E2DFD7] bg-[#FAF9F6]"
                      }`}
                    >
                      <p className="font-serif text-lg font-bold text-[#0B192C]">{s.label}</p>
                      <p className="text-xs text-[#6B7280]">Semester {s.semesterNumber}</p>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[#6B7280]">
                    Semester I will be assigned by default.
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0B192C]">
                Step 6: Learning &amp; Language Preferences
              </h2>
              <div className="mt-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Explanation Language (Architecture ready for Hindi &amp; Telugu)
                </label>
                <div className="mt-2 flex gap-3">
                  {[
                    { code: "en" as const, label: "Simple English" },
                    { code: "hi" as const, label: "Hindi (Beta)" },
                    { code: "te" as const, label: "Telugu (Beta)" },
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setPreferredLanguage(lang.code)}
                      className={`border px-4 py-2 text-sm font-medium ${
                        preferredLanguage === lang.code
                          ? "border-[#0B192C] bg-[#0B192C] text-white"
                          : "border-[#D8D2C5] bg-[#FAF9F6] text-[#374151]"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Study Focus Areas
                </label>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {[
                    "Beginner-friendly notes",
                    "Case-law summaries",
                    "University exam writing",
                    "Moot court & drafting",
                    "Judiciary / AIBE foundation",
                  ].map((pref) => {
                    const active = preferences.includes(pref);
                    return (
                      <button
                        key={pref}
                        type="button"
                        onClick={() =>
                          setPreferences((prev) =>
                            active ? prev.filter((x) => x !== pref) : [...prev, pref]
                          )
                        }
                        className={`border px-3.5 py-2.5 text-left text-sm ${
                          active
                            ? "border-[#0B192C] bg-[#F3F0E8] font-medium text-[#0B192C]"
                            : "border-[#E2DFD7] bg-[#FAF9F6] text-[#374151]"
                        }`}
                      >
                        {pref}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-[#E2DFD7] pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 border border-[#D8D2C5] px-4 py-2 text-sm font-medium text-[#374151] disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>

            {step < 6 ? (
              <button
                type="button"
                disabled={(step === 1 && !programmeId) || (step === 2 && !universityId)}
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 bg-[#0B192C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132844] disabled:opacity-40"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 bg-[#0B192C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#132844] disabled:opacity-60"
              >
                {saving ? "Generating Workspace..." : "Generate My Dashboard"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
