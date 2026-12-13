import Link from "next/link";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ArrowRight } from "lucide-react";

interface MarketingPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function MarketingPageShell({
  eyebrow,
  title,
  subtitle,
  children,
}: MarketingPageShellProps) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827]">
      <Navbar />
      <section className="border-b border-[#E2DFD7] bg-[#F3F0E8] py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
            {eyebrow}
          </p>
          <h1 className="mt-2 max-w-3xl font-serif text-3xl font-bold text-[#0B192C] sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#374151]">
            {subtitle}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {children}
      </main>

      <section className="border-t border-[#E2DFD7] bg-[#0B192C] py-12 text-center text-white">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">
            Ready to experience the full student workspace?
          </h2>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            Create an account or sign in with the demo student profile to explore every module.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-sm bg-[#C2A373] px-5 py-2.5 text-sm font-semibold text-[#0B192C] hover:bg-[#d3b689]"
            >
              Start Learning <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="rounded-sm border border-[#47668F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132844]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
