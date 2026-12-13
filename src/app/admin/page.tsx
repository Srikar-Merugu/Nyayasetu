import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminClient } from "@/components/admin/AdminClient";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role.name !== "ADMIN" && user.role.name !== "FACULTY") {
    redirect("/app");
  }

  const [
    students,
    universities,
    subjects,
    judgments,
    examAttempts,
    semesters,
    reportedPosts,
    auditLogs,
  ] = await Promise.all([
    prisma.user.count({ where: { role: { name: "STUDENT" } } }),
    prisma.university.findMany({ orderBy: { name: "asc" } }),
    prisma.subject.findMany({ orderBy: { code: "asc" } }),
    prisma.judgment.count(),
    prisma.examinationAttempt.count(),
    prisma.semester.findMany({
      include: { academicYear: { include: { regulation: { include: { university: true } } } } },
    }),
    prisma.communityPost.findMany({
      where: { isReported: true, isHidden: false },
      include: { user: { select: { fullName: true } } },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  return (
    <AdminClient
      role={user.role.name}
      fullName={user.fullName}
      stats={{
        students,
        universities: universities.length,
        subjects: subjects.length,
        judgments,
        examAttempts,
      }}
      universities={universities}
      semesters={semesters.map((s) => ({
        id: s.id,
        label: s.label,
        uniName: s.academicYear.regulation.university.shortName,
      }))}
      subjects={subjects}
      reportedPosts={reportedPosts.map((p) => ({
        id: p.id,
        title: p.title,
        content: p.content,
        author: p.user.fullName,
      }))}
      auditLogs={auditLogs.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
