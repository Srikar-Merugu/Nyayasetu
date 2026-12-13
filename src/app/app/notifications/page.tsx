import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Bell } from "lucide-react";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-[#E2DFD7] pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Bell className="h-4 w-4" /> Alerts &amp; Updates
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Notifications
        </h1>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <p className="text-sm text-[#6B7280]">You are all caught up.</p>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="border border-[#E2DFD7] bg-white p-4">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                {n.type}
              </span>
              <h2 className="mt-0.5 font-semibold text-[#0B192C]">{n.title}</h2>
              <p className="mt-1 text-sm text-[#374151]">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
