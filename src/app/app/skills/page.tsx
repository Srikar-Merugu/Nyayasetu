import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SkillsWorkspace } from "@/components/app/SkillsWorkspace";
import { Gavel } from "lucide-react";

export default async function SkillsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [scenarios, templates] = await Promise.all([
    prisma.mootScenario.findMany(),
    prisma.draftingTemplate.findMany(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Gavel className="h-4 w-4" /> Module Seven &bull; Practical Legal Training
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Practical Skills, Moot Court &amp; Drafting
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Develop courtroom advocacy, legal drafting, and professional ethics
          through clearly labelled educational simulations.
        </p>
      </div>

      <SkillsWorkspace scenarios={scenarios} templates={templates} />
    </div>
  );
}
