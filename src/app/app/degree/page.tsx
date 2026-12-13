import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GraduationCap, ArrowRight } from "lucide-react";

export default async function MyDegreePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const regulations = await prisma.academicRegulation.findMany({
    where: user.profile?.regulationId
      ? { id: user.profile.regulationId }
      : { isPublished: true },
    include: {
      university: true,
      programme: true,
      academicYears: {
        orderBy: { yearNumber: "asc" },
        include: {
          semesters: {
            orderBy: { semesterNumber: "asc" },
            include: {
              subjects: { where: { isPublished: true } },
            },
          },
        },
      },
    },
    take: 2,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DFD7] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
            <GraduationCap className="h-4 w-4" /> Academic Architecture
          </div>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">
            My Degree &amp; Verified Syllabus Map
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            {user.profile?.programme?.name || "BA LL.B."} &bull;{" "}
            {user.profile?.university?.name || "Sample Curriculum Structure"}
          </p>
        </div>
        <Link
          href="/onboarding"
          className="border border-[#0B192C] px-4 py-2 text-xs font-semibold text-[#0B192C] hover:bg-[#F3F0E8]"
        >
          Update Academic Profile
        </Link>
      </div>

      {regulations.map((reg) => (
        <div key={reg.id} className="space-y-6 border border-[#D8D2C5] bg-white p-6">
          <div className="border-b border-[#E2DFD7] pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
              {reg.programme.name} &bull; Effective {reg.effectiveFrom} &bull; {reg.reviewStatus}
            </span>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B192C]">
              {reg.university.name}
            </h2>
            <p className="text-sm text-[#374151]">{reg.title}</p>
          </div>

          {reg.academicYears.map((yr) => (
            <div key={yr.id} className="space-y-4">
              <h3 className="font-serif text-lg font-bold text-[#0B192C]">
                {yr.label}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {yr.semesters.map((sem) => (
                  <div key={sem.id} className="border border-[#E2DFD7] bg-[#FAF9F6] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                      {sem.label}
                    </p>
                    <div className="mt-3 space-y-2">
                      {sem.subjects.length === 0 ? (
                        <p className="text-xs text-[#6B7280]">No subjects published in this semester yet.</p>
                      ) : (
                        sem.subjects.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/app/subjects/${sub.id}`}
                            className="flex items-center justify-between border border-[#E2DFD7] bg-white px-3 py-2 text-sm hover:border-[#0B192C]"
                          >
                            <span>
                              <strong className="text-[#0B192C]">{sub.code}:</strong> {sub.title}
                            </span>
                            <ArrowRight className="h-4 w-4 text-[#8C6D3F]" />
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
