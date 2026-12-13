"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Compass,
  GraduationCap,
  BookOpen,
  BrainCircuit,
  FileCheck2,
  PenTool,
  Library,
  Search,
  Gavel,
  CalendarClock,
  Briefcase,
  Users,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Scale,
  Shield,
} from "lucide-react";

interface AppShellProps {
  user: {
    fullName: string;
    email: string;
    role: string;
    degreeLabel?: string;
    semesterLabel?: string;
    universityLabel?: string;
  };
  unreadNotifications?: number;
  children: React.ReactNode;
}

const navItems = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/foundation", label: "Law Foundation", icon: Compass },
  { href: "/app/degree", label: "My Degree", icon: GraduationCap },
  { href: "/app/subjects", label: "My Subjects", icon: BookOpen },
  { href: "/app/ai-professor", label: "AI Law Professor", icon: BrainCircuit },
  { href: "/app/exams", label: "Practice & Exams", icon: FileCheck2 },
  { href: "/app/evaluator", label: "Answer Evaluator", icon: PenTool },
  { href: "/app/case-law", label: "Case Law Library", icon: Library },
  { href: "/app/research", label: "Legal Knowledge Hub", icon: Search },
  { href: "/app/skills", label: "Practical Skills & Moot", icon: Gavel },
  { href: "/app/planner", label: "Study Planner", icon: CalendarClock },
  { href: "/app/career", label: "Career Hub", icon: Briefcase },
  { href: "/app/community", label: "Community", icon: Users },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  user,
  unreadNotifications = 0,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white text-slate-800">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Link href="/app" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white">
            <Scale className="h-4 w-4" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              NyayaSetu
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-600">
              Student LMS
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {user.degreeLabel && (
        <div className="border-b border-slate-200 bg-blue-50/70 px-5 py-3 text-xs">
          <p className="font-semibold text-blue-900">{user.degreeLabel}</p>
          <p className="mt-0.5 truncate text-slate-600">
            {user.semesterLabel || "Semester I"} &bull; {user.universityLabel || "Verified Track"}
          </p>
        </div>
      )}

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        {navItems.map((item) => {
          const active =
            item.href === "/app"
              ? pathname === "/app"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-white" : "text-blue-600"
                  }`}
                />
                {item.label}
              </span>
              {item.href === "/app/notifications" && unreadNotifications > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white text-blue-700" : "bg-blue-600 text-white"
                  }`}
                >
                  {unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}

        {(user.role === "ADMIN" || user.role === "FACULTY") && (
          <Link
            href="/admin"
            className="mt-3 flex items-center gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100"
          >
            <Shield className="h-4 w-4 text-blue-700" />
            Admin &amp; Faculty Portal
          </Link>
        )}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">
              {user.fullName}
            </p>
            <p className="truncate text-[11px] text-slate-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{SidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-900"
          >
            <Menu className="h-5 w-5 text-blue-700" /> Menu
          </button>
          <span className="text-base font-bold text-slate-900">NyayaSetu</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
