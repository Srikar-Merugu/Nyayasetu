import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PlannerClient } from "@/components/app/PlannerClient";
import { CalendarClock } from "lucide-react";

export default async function PlannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const plans = await prisma.studyPlan.findMany({
    where: { userId: user.id },
    orderBy: { scheduledDate: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DFD7] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
            <CalendarClock className="h-4 w-4" /> Module Eight &bull; Spaced Repetition &amp; Goals
          </div>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
            Personal Study Planner
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Manage daily study goals, revision schedules, and mock test milestones.
          </p>
        </div>
        <div className="border border-[#D8D2C5] bg-[#F3F0E8] px-4 py-2 text-xs font-semibold text-[#0B192C]">
          Daily Goal: {user.profile?.dailyStudyGoalMins ?? 90} mins &bull; Streak:{" "}
          {user.profile?.currentStreakDays ?? 0} days
        </div>
      </div>

      <PlannerClient initialPlans={plans} />
    </div>
  );
}
