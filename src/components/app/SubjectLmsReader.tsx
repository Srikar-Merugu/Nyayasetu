"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Bookmark,
  BookOpen,
  Scale,
  Lightbulb,
  FileText,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Clock,
} from "lucide-react";
import { FormattedLegalText } from "./FormattedLegalText";

export interface LmsLesson {
  id: string;
  lessonNumber: number;
  title: string;
  estimatedMins: number;
  simpleNotes: string;
  detailedNotes: string;
  practicalExamples: string;
  keyProvisions: string;
  revisionSummary: string;
  flashcardsJson?: string | null;
}

export interface LmsUnit {
  id: string;
  unitNumber: number;
  title: string;
  summary: string;
  chapters: {
    id: string;
    chapterNumber: number;
    title: string;
    lessons: LmsLesson[];
  }[];
}

interface SubjectLmsReaderProps {
  subjectId?: string;
  courseTitle: string;
  courseSubtitle: string;
  units: LmsUnit[];
  initialCompletedIds: string[];
  initialBookmarkedIds: string[];
}

export function SubjectLmsReader({
  subjectId,
  courseTitle,
  courseSubtitle,
  units,
  initialCompletedIds,
  initialBookmarkedIds,
}: SubjectLmsReaderProps) {
  const flatLessons = units.flatMap((u) =>
    u.chapters.flatMap((c) =>
      c.lessons.map((l) => ({
        ...l,
        unitTitle: u.title,
        unitSummary: u.summary,
        chapterTitle: c.title,
      }))
    )
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(
    flatLessons[0]?.id || ""
  );
  const [completedSet, setCompletedSet] = useState<Set<string>>(
    new Set(initialCompletedIds)
  );
  const [bookmarkedSet, setBookmarkedSet] = useState<Set<string>>(
    new Set(initialBookmarkedIds)
  );
  const [savingProgress, setSavingProgress] = useState(false);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);

  const activeIdx = flatLessons.findIndex((l) => l.id === activeLessonId);
  const activeLesson = flatLessons[activeIdx] || flatLessons[0] || null;

  const completedCount = flatLessons.filter((l) => completedSet.has(l.id)).length;
  const progressPct =
    flatLessons.length > 0
      ? Math.round((completedCount / flatLessons.length) * 100)
      : 0;

  let flashcards: { q: string; a: string }[] = [];
  if (activeLesson?.flashcardsJson) {
    try {
      flashcards = JSON.parse(activeLesson.flashcardsJson);
    } catch {
      flashcards = [];
    }
  }

  async function toggleComplete(lesson: LmsLesson) {
    setSavingProgress(true);
    const isDone = completedSet.has(lesson.id);
    const nextStatus = isDone ? "IN_PROGRESS" : "COMPLETED";
    const res = await fetch("/api/lessons/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: lesson.id,
        status: nextStatus,
        timeSpentMins: lesson.estimatedMins,
      }),
    });
    if (res.ok) {
      setCompletedSet((prev) => {
        const next = new Set(prev);
        if (isDone) next.delete(lesson.id);
        else next.add(lesson.id);
        return next;
      });
    }
    setSavingProgress(false);
  }

  async function toggleBookmark(lesson: LmsLesson) {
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
      setBookmarkedSet((prev) => {
        const next = new Set(prev);
        if (data.bookmarked) next.add(lesson.id);
        else next.delete(lesson.id);
        return next;
      });
    }
  }

  async function saveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLesson) return;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: noteTitle || `Notes: ${activeLesson.title}`,
        content: noteContent,
        lessonId: activeLesson.id,
        subjectId,
      }),
    });
    if (res.ok) {
      setNoteSaved(true);
      setNoteTitle("");
      setNoteContent("");
    }
  }

  if (!activeLesson) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No lessons published in this module yet.
      </div>
    );
  }

  const isCompleted = completedSet.has(activeLesson.id);
  const isBookmarked = bookmarkedSet.has(activeLesson.id);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* LEFT SYLLABUS NAVIGATOR (Coursera / Khan Academy Style) */}
      <aside className="lg:col-span-4">
        <div className="sticky top-6 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              {courseSubtitle}
            </p>
            <h2 className="mt-1 text-base font-bold text-slate-900">
              {courseTitle}
            </h2>
            <div className="mt-3 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>
                {completedCount} of {flatLessons.length} lessons completed
              </span>
              <span className="font-bold text-blue-700">{progressPct}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-blue-600 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
            {units.map((unit) => (
              <div key={unit.id} className="p-3.5">
                <p className="text-xs font-bold text-slate-900">{unit.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {unit.summary}
                </p>
                <div className="mt-2.5 space-y-1">
                  {unit.chapters.flatMap((c) =>
                    c.lessons.map((lesson) => {
                      const active = lesson.id === activeLesson.id;
                      const done = completedSet.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            setActiveLessonId(lesson.id);
                            setFlippedCard(null);
                            setNoteSaved(false);
                          }}
                          className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? "bg-blue-50 font-semibold text-blue-800 ring-1 ring-blue-200"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Circle
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                active ? "text-blue-600" : "text-slate-300"
                              }`}
                            />
                          )}
                          <span className="flex-1 leading-snug">
                            {lesson.title}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* RIGHT TEXTBOOK-GRADE LESSON READER */}
      <div className="space-y-6 lg:col-span-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-600">
                <span>{activeLesson.unitTitle}</span>
                <span>&bull;</span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5" /> {activeLesson.estimatedMins} mins
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {activeLesson.title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleBookmark(activeLesson)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isBookmarked
                    ? "border-blue-300 bg-blue-50 text-blue-700"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                {isBookmarked ? "Bookmarked" : "Bookmark"}
              </button>

              <button
                type="button"
                disabled={savingProgress}
                onClick={() => toggleComplete(activeLesson)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors ${
                  isCompleted
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isCompleted ? "Completed" : "Mark as Completed"}
              </button>
            </div>
          </div>

          {/* Structured Textbook Content */}
          <div className="mt-6 space-y-8">
            {/* 1. Simple Concept Intuition */}
            <section className="rounded-xl border border-blue-100 bg-blue-50/50 p-5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-800">
                <Lightbulb className="h-4 w-4 text-blue-600" />
                1. Core Concept in Plain English
              </h3>
              <p className="mt-2.5 whitespace-pre-line text-base leading-relaxed text-slate-800">
                {activeLesson.simpleNotes}
              </p>
            </section>

            {/* 2. Key Statutory Provisions */}
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                <Scale className="h-4 w-4 text-blue-600" />
                2. Governing Statutory &amp; Constitutional Provisions
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {activeLesson.keyProvisions}
              </p>
            </section>

            {/* 3. Detailed Doctrinal Study */}
            <section>
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                <BookOpen className="h-4 w-4" />
                3. Detailed Academic &amp; Doctrinal Study
              </h3>
              <div className="mt-3">
                <FormattedLegalText content={activeLesson.detailedNotes} />
              </div>
            </section>

            {/* 4. Practical Examples & Problem Application */}
            <section className="border-l-4 border-blue-600 bg-slate-50 p-5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-800">
                <FileText className="h-4 w-4" />
                4. Practical Illustrations &amp; Exam Application
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {activeLesson.practicalExamples}
              </p>
            </section>

            {/* 5. Exam Revision Summary */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                5. Quick Revision Takeaways
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {activeLesson.revisionSummary}
              </p>
            </section>

            {/* 6. Active Recall Flashcards */}
            {flashcards.length > 0 && (
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  6. Active Recall Flashcards
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {flashcards.map((fc, i) => {
                    const flipped = flippedCard === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setFlippedCard(flipped ? null : i)}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-blue-400"
                      >
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-blue-600">
                          <HelpCircle className="h-3.5 w-3.5" />
                          {flipped ? "Answer" : "Question (Click to flip)"}
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-slate-900">
                          {flipped ? fc.a : fc.q}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 7. Personal Study Notes */}
            <section className="border-t border-slate-200 pt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Personal Study Notes
              </h3>
              <form onSubmit={saveNote} className="mt-3 space-y-3">
                {noteSaved && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                    Note saved to your study profile.
                  </div>
                )}
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={`Note title for ${activeLesson.title}`}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                <textarea
                  required
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write your own case summaries, mnemonics, or exam points..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Save Note
                </button>
              </form>
            </section>
          </div>

          {/* Prev / Next Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
            <button
              type="button"
              disabled={activeIdx <= 0}
              onClick={() => {
                if (activeIdx > 0) setActiveLessonId(flatLessons[activeIdx - 1].id);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous Lesson
            </button>

            <button
              type="button"
              disabled={activeIdx >= flatLessons.length - 1}
              onClick={() => {
                if (activeIdx < flatLessons.length - 1)
                  setActiveLessonId(flatLessons[activeIdx + 1].id);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Next Lesson <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
