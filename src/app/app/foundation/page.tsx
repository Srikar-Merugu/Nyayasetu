import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LessonInteractivePanel } from "@/components/app/LessonInteractivePanel";
import { Compass } from "lucide-react";

export default async function FoundationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [lessons, progress, bookmarks] = await Promise.all([
    prisma.lesson.findMany({
      where: { isFoundation: true, isPublished: true },
      orderBy: { foundationOrder: "asc" },
    }),
    prisma.studentProgress.findMany({
      where: { userId: user.id },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id, entityType: "LESSON" },
    }),
  ]);

  const completedSet = new Set(
    progress.filter((p) => p.status === "COMPLETED").map((p) => p.lessonId)
  );
  const bookmarkedSet = new Set(bookmarks.map((b) => b.lessonId));

  const completedCount = lessons.filter((l) => completedSet.has(l.id)).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Compass className="h-4 w-4" /> Module One &bull; Absolute Beginner Track
        </div>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">
          Law School Foundation
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#374151]">
          Designed for students starting with zero prior knowledge of law.
          Master how Indian laws are structured, how courts operate, how to read
          Bare Acts and judgments, and how to write university examination
          answers.
        </p>
        <div className="mt-4 flex items-center gap-3 text-xs font-semibold text-[#0B192C]">
          <span>
            Progress: {completedCount} of {lessons.length} Foundation Lessons Completed
          </span>
          <span className="text-[#8C6D3F]">
            &bull; Language: Simple English (Hindi &amp; Telugu architecture ready)
          </span>
        </div>
      </div>

      <div className="space-y-6">
        {lessons.map((lesson) => (
          <LessonInteractivePanel
            key={lesson.id}
            lesson={lesson}
            initialCompleted={completedSet.has(lesson.id)}
            initialBookmarked={bookmarkedSet.has(lesson.id)}
          />
        ))}
      </div>
    </div>
  );
}
