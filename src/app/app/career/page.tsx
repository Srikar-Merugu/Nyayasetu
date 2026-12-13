import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CareerClient } from "@/components/app/CareerClient";
import { Briefcase } from "lucide-react";

export default async function CareerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [opportunities, applications] = await Promise.all([
    prisma.careerOpportunity.findMany({ where: { isPublished: true } }),
    prisma.internshipApplication.findMany({ where: { userId: user.id } }),
  ]);

  const appliedIds = applications.map((a) => a.opportunityId);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#E2DFD7] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Briefcase className="h-4 w-4" /> Module Nine &bull; Career &amp; Professional Readiness
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Legal Career Hub
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Explore career roadmaps across Litigation, Corporate, Judiciary, and
          AIBE, and track sample internship applications.
        </p>
      </div>

      <CareerClient opportunities={opportunities} appliedIds={appliedIds} />
    </div>
  );
}
