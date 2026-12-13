"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Scale, ChevronDown } from "lucide-react";

const navLinks = [
  { href: "/programmes", label: "Academic Programmes" },
  { href: "/features", label: "Platform" },
  { href: "/ai-professor", label: "AI Professor" },
  { href: "/exam-prep", label: "Exam Prep" },
  { href: "/legal-research", label: "Case Lab" },
  { href: "/pricing", label: "Pricing" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E2DFD7] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#0B192C] text-[#C2A373]">
            <Scale className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold tracking-tight text-[#0B192C] leading-none">
              NyayaSetu
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#8C6D3F]">
              Legal Education OS
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[#0B192C] underline decoration-[#9A7B4F] decoration-2 underline-offset-8"
                    : "text-[#374151] hover:text-[#0B192C]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="group relative">
            <button className="flex items-center gap-1 text-sm font-medium text-[#374151] hover:text-[#0B192C]">
              More <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="invisible absolute right-0 top-full pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
              <div className="w-52 border border-[#E2DFD7] bg-white p-2 shadow-sm">
                <Link href="/how-it-works" className="block px-3 py-2 text-sm text-[#374151] hover:bg-[#F3F0E8] hover:text-[#0B192C]">
                  How It Works
                </Link>
                <Link href="/career-development" className="block px-3 py-2 text-sm text-[#374151] hover:bg-[#F3F0E8] hover:text-[#0B192C]">
                  Career Development
                </Link>
                <Link href="/about" className="block px-3 py-2 text-sm text-[#374151] hover:bg-[#F3F0E8] hover:text-[#0B192C]">
                  About NyayaSetu
                </Link>
                <Link href="/contact" className="block px-3 py-2 text-sm text-[#374151] hover:bg-[#F3F0E8] hover:text-[#0B192C]">
                  Contact &amp; Institutions
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-[#0B192C] hover:text-[#8C6D3F]"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-sm bg-[#0B192C] px-4 py-2 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#132844]"
          >
            Start Learning
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center p-2 text-[#0B192C] lg:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2DFD7] bg-[#FAF9F6] px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-2">
            {[
              ...navLinks,
              { href: "/how-it-works", label: "How It Works" },
              { href: "/career-development", label: "Career Development" },
              { href: "/about", label: "About" },
              { href: "/contact", label: "Contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-2 py-2 text-sm font-medium text-[#111827] hover:bg-[#F3F0E8]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 flex gap-3 border-t border-[#E2DFD7] pt-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 border border-[#0B192C] py-2 text-center text-sm font-medium text-[#0B192C]"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 bg-[#0B192C] py-2 text-center text-sm font-medium text-[#FAF9F6]"
              >
                Start Learning
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
