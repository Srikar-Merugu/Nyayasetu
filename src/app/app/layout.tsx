import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app/AppShell";

export default async function StudentAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const unreadCount = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <AppShell
      user={{
        fullName: user.fullName,
        email: user.email,
        role: user.role.name,
        degreeLabel: user.profile?.programme?.name || "Law Programme",
        semesterLabel: user.profile?.semester?.label || "Semester I",
        universityLabel: user.profile?.university?.shortName || "Sample Curriculum",
      }}
      unreadNotifications={unreadCount}
    >
      {children}
    </AppShell>
  );
}
