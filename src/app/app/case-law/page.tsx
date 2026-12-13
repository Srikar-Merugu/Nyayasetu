import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CaseLawExplorer } from "@/components/app/CaseLawExplorer";
import { Library } from "lucide-react";

export default async function CaseLawPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [judgments, bookmarks] = await Promise.all([
    prisma.judgment.findMany({
      include: { subject: { select: { title: true } } },
      orderBy: { year: "desc" },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id, entityType: "JUDGMENT" },
    }),
  ]);

  const formatted = judgments.map((j) => ({
    ...j,
    subjectTitle: j.subject?.title || "General Law",
  }));

  const bookmarkedIds = bookmarks
    .map((b) => b.judgmentId)
    .filter((id): id is string => Boolean(id));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Library className="h-4 w-4" /> Module Six &bull; Case Law Learning Lab
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Verified Case Law Library
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Explore landmark Indian judgments with facts, issues, ratio decidendi,
          obiter dicta, and AI case briefs.
        </p>
      </div>

      <CaseLawExplorer judgments={formatted} initialBookmarkedIds={bookmarkedIds} />
    </div>
  );
}
