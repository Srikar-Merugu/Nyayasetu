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
    <div className="flex h-full flex-col bg-[#0B192C] text-[#FAF9F6]">
      <div className="flex h-16 items-center justify-between border-b border-[#1D395E] px-5">
        <Link href="/app" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#132844] text-[#C2A373] border border-[#25446B]">
            <Scale className="h-4 w-4" />
          </div>
          <div>
            <span className="font-serif text-lg font-bold tracking-tight text-white">
              NyayaSetu
            </span>
            <p className="text-[9px] uppercase tracking-[0.15em] text-[#C2A373]">
              Student Workspace
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="text-[#CBD5E1] lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {user.degreeLabel && (
        <div className="border-b border-[#1D395E] bg-[#0F223B] px-5 py-3 text-xs">
          <p className="font-semibold text-[#C2A373]">{user.degreeLabel}</p>
          <p className="mt-0.5 truncate text-[#CBD5E1]">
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
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between rounded-sm px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#1D395E] text-white border-l-2 border-[#C2A373]"
                  : "text-[#CBD5E1] hover:bg-[#132844] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4 shrink-0 text-[#C2A373]" />
                {item.label}
              </span>
              {item.href === "/app/notifications" && unreadNotifications > 0 && (
                <span className="rounded-full bg-[#C2A373] px-1.5 py-0.5 text-[10px] font-bold text-[#0B192C]">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}

        {(user.role === "ADMIN" || user.role === "FACULTY") && (
          <Link
            href="/admin"
            className="mt-3 flex items-center gap-2.5 rounded-sm border border-[#25446B] bg-[#132844] px-3 py-2 text-xs font-semibold text-[#C2A373] hover:bg-[#1D395E]"
          >
            <Shield className="h-4 w-4" />
            Admin &amp; Faculty Portal
          </Link>
        )}
      </nav>

      <div className="border-t border-[#1D395E] p-4">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {user.fullName}
            </p>
            <p className="truncate text-[11px] text-[#94A3B8]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="rounded-sm p-1.5 text-[#CBD5E1] hover:bg-[#132844] hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-[#E2DFD7] bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 text-sm font-semibold text-[#0B192C]"
          >
            <Menu className="h-5 w-5" /> Menu
          </button>
          <span className="font-serif text-base font-bold text-[#0B192C]">
            NyayaSetu
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
