"use client";

import { useState } from "react";
import { CheckCircle2, Bookmark, Sparkles, BookOpen, HelpCircle } from "lucide-react";

export interface LessonData {
  id: string;
  title: string;
  estimatedMins: number;
  simpleNotes: string;
  detailedNotes: string;
  practicalExamples: string;
  keyProvisions: string;
  revisionSummary: string;
  flashcardsJson?: string | null;
}

interface LessonInteractivePanelProps {
  lesson: LessonData;
  initialCompleted: boolean;
  initialBookmarked: boolean;
  subjectId?: string;
}

export function LessonInteractivePanel({
  lesson,
  initialCompleted,
  initialBookmarked,
  subjectId,
}: LessonInteractivePanelProps) {
  const [tab, setTab] = useState<"simple" | "detailed" | "examples" | "revision" | "flashcards" | "notes">("simple");
  const [completed, setCompleted] = useState(initialCompleted);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [saving, setSaving] = useState(false);

  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);

  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  let flashcards: { q: string; a: string }[] = [];
  if (lesson.flashcardsJson) {
    try {
      flashcards = JSON.parse(lesson.flashcardsJson);
    } catch {
      flashcards = [];
    }
  }

  async function toggleComplete() {
    setSaving(true);
    const nextStatus = completed ? "IN_PROGRESS" : "COMPLETED";
    const res = await fetch("/api/lessons/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: lesson.id,
        status: nextStatus,
        timeSpentMins: lesson.estimatedMins,
      }),
    });
    if (res.ok) setCompleted(!completed);
    setSaving(false);
  }

  async function toggleBookmark() {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entityType: "LESSON",
        title: lesson.title,
        lessonId: lesson.id,
        subjectId,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarked(data.bookmarked);
    }
  }

  async function savePersonalNote(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: noteTitle || `Notes on ${lesson.title}`,
        content: noteContent,
        lessonId: lesson.id,
        subjectId,
      }),
    });
    if (res.ok) {
      setNoteSaved(true);
      setNoteTitle("");
      setNoteContent("");
    }
  }

  return (
    <div className="border border-[#D8D2C5] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DFD7] bg-[#FAF9F6] px-6 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
            Estimated Study Time: {lesson.estimatedMins} mins
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0B192C]">
            {lesson.title}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleBookmark}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
              bookmarked
                ? "border-[#9A7B4F] bg-[#F3F0E8] text-[#0B192C]"
                : "border-[#D8D2C5] bg-white text-[#374151] hover:bg-[#FAF9F6]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={toggleComplete}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold transition-colors ${
              completed
                ? "bg-emerald-800 text-white"
                : "bg-[#0B192C] text-white hover:bg-[#132844]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {completed ? "Completed" : "Mark as Completed"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-[#E2DFD7] bg-[#F3F0E8] px-4">
        {[
          { id: "simple" as const, label: "Simple Explanation" },
          { id: "detailed" as const, label: "Detailed Academic Notes" },
          { id: "examples" as const, label: "Practical Examples" },
          { id: "revision" as const, label: "Provisions & Revision" },
          ...(flashcards.length > 0 ? [{ id: "flashcards" as const, label: "Flashcards" }] : []),
          { id: "notes" as const, label: "My Notes" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "border-b-2 border-[#0B192C] bg-white text-[#0B192C]"
                : "text-[#374151] hover:text-[#0B192C]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 text-sm leading-relaxed text-[#111827]">
        {tab === "simple" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
              <Sparkles className="h-4 w-4" /> Beginner-Friendly Plain English
            </div>
            <p className="whitespace-pre-line text-base leading-relaxed text-[#1F2937]">
              {lesson.simpleNotes}
            </p>
          </div>
        )}

        {tab === "detailed" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
              <BookOpen className="h-4 w-4" /> Doctrinal &amp; Examination Depth
            </div>
            <p className="whitespace-pre-line leading-relaxed text-[#1F2937]">
              {lesson.detailedNotes}
            </p>
          </div>
        )}

        {tab === "examples" && (
          <div className="space-y-4">
            <div className="border-l-2 border-[#9A7B4F] bg-[#FAF9F6] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                Practical Application
              </p>
              <p className="mt-2 whitespace-pre-line text-[#1F2937]">
                {lesson.practicalExamples}
              </p>
            </div>
          </div>
        )}

        {tab === "revision" && (
          <div className="space-y-5">
            <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                Important Statutory / Constitutional Provisions
              </h3>
              <p className="mt-2 font-medium text-[#0B192C]">
                {lesson.keyProvisions}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                Quick Revision Summary
              </h3>
              <p className="mt-2 whitespace-pre-line text-[#1F2937]">
                {lesson.revisionSummary}
              </p>
            </div>
          </div>
        )}

        {tab === "flashcards" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {flashcards.map((fc, i) => {
              const flipped = flippedIdx === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setFlippedIdx(flipped ? null : i)}
                  className="border border-[#D8D2C5] bg-[#FAF9F6] p-5 text-left transition-colors hover:border-[#0B192C]"
                >
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                    <HelpCircle className="h-3.5 w-3.5" />
                    {flipped ? "Answer" : "Question (Click to reveal)"}
                  </p>
                  <p className="mt-2 font-medium text-[#0B192C]">
                    {flipped ? fc.a : fc.q}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {tab === "notes" && (
          <form onSubmit={savePersonalNote} className="space-y-3">
            {noteSaved && (
              <div className="border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                Personal note saved to your account.
              </div>
            )}
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder={`Note title (e.g., Key takeaway on ${lesson.title})`}
              className="w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#0B192C] focus:outline-none"
            />
            <textarea
              required
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your own summary, mnemonics, or exam points..."
              className="w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#0B192C] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132844]"
            >
              Save Personal Note
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
