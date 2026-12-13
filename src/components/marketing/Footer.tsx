import Link from "next/link";
import { Scale } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#E2DFD7] bg-[#0B192C] text-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#132844] text-[#C2A373] border border-[#25446B]">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-white">
                  NyayaSetu
                </span>
                <p className="text-[10px] uppercase tracking-[0.15em] text-[#C2A373]">
                  Indian Legal Education Ecosystem
                </p>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#CBD5E1]">
              Your Entire Law Degree. One Intelligent Learning Platform. Built
              for Indian law students from Day 1 of law school through
              university examinations, moot courts, and career readiness.
            </p>
            <p className="mt-4 text-xs text-[#94A3B8]">
              Educational Notice: NyayaSetu is an academic learning platform and
              does not constitute legal advice or substitute for a practising
              advocate.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C2A373]">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li><Link href="/features" className="hover:text-white">All Features</Link></li>
              <li><Link href="/programmes" className="hover:text-white">Academic Programmes</Link></li>
              <li><Link href="/ai-professor" className="hover:text-white">AI Law Professor</Link></li>
              <li><Link href="/exam-prep" className="hover:text-white">Exam Preparation</Link></li>
              <li><Link href="/legal-research" className="hover:text-white">Case Law Lab</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C2A373]">
              Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li><Link href="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link href="/career-development" className="hover:text-white">Career Development</Link></li>
              <li><Link href="/pricing" className="hover:text-white">Pricing Plans</Link></li>
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C2A373]">
              Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li><Link href="/login" className="hover:text-white">Student Sign In</Link></li>
              <li><Link href="/signup" className="hover:text-white">Create Student Account</Link></li>
              <li><Link href="/app" className="hover:text-white">Student Workspace</Link></li>
              <li><Link href="/admin" className="hover:text-white">Admin &amp; Faculty Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#1D395E] pt-8 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} NyayaSetu Legal Education Technologies. All rights reserved.</p>
          <p>Aligned with DPDP Act Principles &bull; BNS / BNSS / BSA &amp; Historical Statutes</p>
        </div>
      </div>
    </footer>
  );
}
