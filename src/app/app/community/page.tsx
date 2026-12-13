import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CommunityClient } from "@/components/app/CommunityClient";
import { Users } from "lucide-react";

export default async function CommunityPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const posts = await prisma.communityPost.findMany({
    where: { isHidden: false },
    include: {
      user: { select: { fullName: true } },
      replies: {
        include: { user: { select: { fullName: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = posts.map((p) => ({
    id: p.id,
    title: p.title,
    content: p.content,
    category: p.category,
    authorName: p.user.fullName,
    createdAt: p.createdAt.toISOString(),
    replies: p.replies.map((r) => ({
      id: r.id,
      content: r.content,
      authorName: r.user.fullName,
    })),
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Users className="h-4 w-4" /> Module Eleven &bull; Moderated Peer Learning
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Student Community
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Discuss semester subjects, form moot court teams, and ask seniors.
        </p>
      </div>

      <CommunityClient initialPosts={formatted} />
    </div>
  );
}
