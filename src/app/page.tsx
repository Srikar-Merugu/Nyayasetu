import Link from "next/link";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import {
  BookOpen,
  Scale,
  GraduationCap,
  FileCheck2,
  Gavel,
  BrainCircuit,
  Compass,
  CalendarClock,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Library,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827]">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E2DFD7] bg-[#FAF9F6]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-[#D8D2C5] bg-[#F3F0E8] px-3 py-1 text-xs font-medium uppercase tracking-widest text-[#8C6D3F]">
              <Scale className="h-3.5 w-3.5" />
              Indian Legal Education Ecosystem
            </div>
            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-[#0B192C] sm:text-5xl lg:text-[3.35rem]">
              Your Entire Law Degree. One Intelligent Learning Platform.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#374151]">
              Understand every subject, master legal concepts, prepare for
              examinations and develop practical legal skills with your personal
              AI-powered learning companion.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-sm bg-[#0B192C] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] transition-colors hover:bg-[#132844]"
              >
                Start Learning <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-sm border border-[#0B192C] bg-transparent px-6 py-3.5 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#F3F0E8]"
              >
                Explore the Platform
              </Link>
            </div>
            <p className="mt-6 text-xs text-[#6B7280]">
              Supports BA LL.B., BBA LL.B., B.Com LL.B., B.Sc LL.B. &amp; 3-Year
              LL.B. &bull; BNS / BNSS / BSA &amp; Historical Frameworks
            </p>
          </div>

          {/* Editorial Academic Architecture Card */}
          <div className="lg:col-span-5">
            <div className="border border-[#D8D2C5] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E2DFD7] pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                    Academic Workspace Preview
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-bold text-[#0B192C]">
                    Structured Degree Hierarchy
                  </h2>
                </div>
                <Library className="h-6 w-6 text-[#0B192C]" />
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 py-2.5">
                  <span className="font-medium text-[#374151]">1. Programme</span>
                  <span className="font-semibold text-[#0B192C]">BA LL.B. / 3-Year LL.B.</span>
                </div>
                <div className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 py-2.5">
                  <span className="font-medium text-[#374151]">2. University &amp; Regulation</span>
                  <span className="font-semibold text-[#0B192C]">Syllabus-Mapped</span>
                </div>
                <div className="flex items-center justify-between border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 py-2.5">
                  <span className="font-medium text-[#374151]">3. Semester &amp; Subject</span>
                  <span className="font-semibold text-[#0B192C]">Units &rarr; Chapters &rarr; Lessons</span>
                </div>
                <div className="flex items-center justify-between border border-[#0B192C] bg-[#0B192C] px-3.5 py-2.5 text-white">
                  <span className="font-medium text-[#CBD5E1]">4. Verified Sources</span>
                  <span className="font-semibold text-[#C2A373]">Bare Acts + Case Law + AI</span>
                </div>
              </div>

              <div className="mt-5 border-t border-[#E2DFD7] pt-4 text-xs leading-relaxed text-[#6B7280]">
                Built for deep, distraction-free legal study: simple beginner
                explanations paired with exact statutory text and Supreme Court
                authorities.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUSTED LEARNING EXPERIENCE / INTRODUCTION */}
      <section className="border-b border-[#E2DFD7] bg-[#F3F0E8] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-4">
            {[
              {
                label: "Zero-to-Graduate",
                title: "Day 1 Foundation",
                desc: "Starts with absolute basics—what is a Bare Act, how to read judgments, and IRAC.",
              },
              {
                label: "University-Adaptable",
                title: "Multi-Syllabus Engine",
                desc: "Structured around university-specific regulations rather than a one-size-fits-all syllabus.",
              },
              {
                label: "Statutory Accuracy",
                title: "BNS, BNSS & BSA Ready",
                desc: "Explicitly distinguishes current Sanhitas from historical IPC, CrPC & Evidence Act.",
              },
              {
                label: "Practical Readiness",
                title: "Moot, Drafting & Exams",
                desc: "Combines conceptual clarity with answer evaluation, moot court practice, and career roadmaps.",
              },
            ].map((item) => (
              <div key={item.title} className="border-l-2 border-[#9A7B4F] pl-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                  {item.label}
                </p>
                <h3 className="mt-1 font-serif text-lg font-bold text-[#0B192C]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CHALLENGES FACED BY LAW STUDENTS */}
      <section className="border-b border-[#E2DFD7] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
              Why NyayaSetu Exists
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B192C] sm:text-4xl">
              The Real Challenges Law Students Face Every Semester
            </h2>
            <p className="mt-3 text-base text-[#374151]">
              Most first-year students enter law school without knowing how to
              read a Bare Act or a 150-page judgment—and existing tools are
              fragmented.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Dense Legal Language & Scattered Syllabi",
                desc: "Textbooks assume prior familiarity with Latin maxims, procedural rules, and university-specific unit divisions.",
              },
              {
                title: "No Feedback on University Answer Writing",
                desc: "Students memorise provisions but lose marks because they lack IRAC structure, case-law application, and statutory precision.",
              },
              {
                title: "Gap Between Classroom Theory & Practice",
                desc: "Moot courts, legal drafting, and internship preparation often remain accessible only to a small circle of seniors.",
              },
            ].map((c, idx) => (
              <div
                key={c.title}
                className="border border-[#E2DFD7] bg-white p-6"
              >
                <span className="font-serif text-2xl font-bold text-[#9A7B4F]">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-xl font-bold text-[#0B192C]">
                  {c.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
                  {c.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COMPLETE DEGREE LEARNING SYSTEM */}
      <section className="border-b border-[#E2DFD7] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
                Modules 01 &amp; 02
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B192C] sm:text-4xl">
                Complete Law Degree Learning System
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#374151]">
                Whether you are in your first week of BA LL.B. or final year of
                3-Year LL.B., your workspace adapts to your university,
                academic regulation, and current semester.
              </p>
              <div className="mt-6 space-y-3 text-sm text-[#111827]">
                {[
                  "Law School Foundation for complete beginners",
                  "Simple Notes + Detailed Academic Notes per lesson",
                  "Key Statutory Provisions & Landmark Case Summaries",
                  "Flashcards, Unit Quizzes & Personal Bookmarks",
                ].map((pt) => (
                  <div key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6D3F]" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/programmes"
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] underline decoration-[#9A7B4F] underline-offset-4 hover:text-[#8C6D3F]"
              >
                Explore Supported Programmes <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: Compass,
                  title: "Law School Foundation",
                  desc: "What is law, judicial hierarchy, civil vs criminal law, reading Bare Acts, and writing exam answers.",
                },
                {
                  icon: BookOpen,
                  title: "University-Mapped Subjects",
                  desc: "Degree → University → Regulation → Year → Semester → Subject → Unit → Chapter → Lesson.",
                },
                {
                  icon: GraduationCap,
                  title: "Dual-Layer Explanations",
                  desc: "Read the plain-English intuition first, then switch to full doctrinal depth with citations.",
                },
                {
                  icon: ShieldCheck,
                  title: "Verified Legal Sources",
                  desc: "Every statute and judgment includes issuing authority, jurisdiction, and verification date.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="border border-[#E2DFD7] bg-[#FAF9F6] p-5"
                >
                  <card.icon className="h-6 w-6 text-[#0B192C]" />
                  <h3 className="mt-3 font-serif text-lg font-bold text-[#0B192C]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. AI LAW PROFESSOR SHOWCASE */}
      <section className="border-b border-[#E2DFD7] bg-[#0B192C] py-16 text-[#FAF9F6] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 border border-[#25446B] bg-[#132844] px-3 py-1 text-xs font-medium uppercase tracking-wider text-[#C2A373]">
                <BrainCircuit className="h-3.5 w-3.5" />
                Module 03 &bull; RAG-Grounded
              </div>
              <h2 className="mt-4 font-serif text-3xl font-bold text-white sm:text-4xl">
                Your Personal AI Law Professor
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#CBD5E1]">
                Not a generic chatbot. The AI Law Professor knows your degree,
                semester, subject, and verified Indian legal sources—returning
                structured academic explanations with citations and never
                fabricating case names.
              </p>
              <Link
                href="/ai-professor"
                className="mt-7 inline-flex items-center gap-2 rounded-sm bg-[#C2A373] px-5 py-3 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#d3b689]"
              >
                See How AI Professor Works <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="border border-[#25446B] bg-[#132844] p-6">
                <div className="border-b border-[#25446B] pb-3 text-xs text-[#94A3B8]">
                  Student Query &bull; Constitutional Law I (Semester II)
                </div>
                <p className="mt-3 font-medium text-white">
                  &ldquo;Explain Article 21 in simple English.&rdquo;
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="border border-[#25446B] bg-[#0B192C] p-3.5">
                    <p className="font-semibold text-[#C2A373]">Official Text &amp; Simple Meaning</p>
                    <p className="mt-1 leading-relaxed text-[#CBD5E1]">
                      &ldquo;No person shall be deprived of his life or personal liberty except according to procedure established by law.&rdquo; Requires fair, just, and reasonable law.
                    </p>
                  </div>
                  <div className="border border-[#25446B] bg-[#0B192C] p-3.5">
                    <p className="font-semibold text-[#C2A373]">Verified Supreme Court Citations</p>
                    <p className="mt-1 leading-relaxed text-[#CBD5E1]">
                      Maneka Gandhi v. UOI (1978) 1 SCC 248 &bull; Justice K.S. Puttaswamy v. UOI (2017) 10 SCC 1.
                    </p>
                  </div>
                  <div className="border border-[#25446B] bg-[#0B192C] p-3.5">
                    <p className="font-semibold text-[#C2A373]">Practical Example &amp; Related Articles</p>
                    <p className="mt-1 leading-relaxed text-[#CBD5E1]">
                      Impounding a passport without hearing violates the Golden Triangle (Arts. 14, 19, 21).
                    </p>
                  </div>
                  <div className="border border-[#25446B] bg-[#0B192C] p-3.5">
                    <p className="font-semibold text-[#C2A373]">Exam Question &amp; Quick Check</p>
                    <p className="mt-1 leading-relaxed text-[#CBD5E1]">
                      10-Mark Problem + instant MCQ check with source link to Constitution of India.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6, 7, 8, 9, 10. CORE MODULES GRID */}
      <section className="border-b border-[#E2DFD7] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
              Integrated Modules
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B192C] sm:text-4xl">
              From Exam Readiness to Courtroom Advocacy
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: FileCheck2,
                tag: "Modules 04 & 05",
                title: "Smart Exam Prep & AI Answer Evaluator",
                desc: "Practise MCQs, Unit Tests, and Full Semester Mocks. Type 2, 5, 10, or 15-mark answers for structured rubric feedback and improved model answers.",
                href: "/exam-prep",
              },
              {
                icon: Library,
                tag: "Module 06",
                title: "Case Law Learning Lab",
                desc: "Filter landmark Supreme Court and High Court judgments by court, subject, and year. Study facts, issues, ratio decidendi, obiter dicta, and AI briefs.",
                href: "/legal-research",
              },
              {
                icon: Gavel,
                tag: "Module 07",
                title: "AI Moot Court & Legal Drafting",
                desc: "Present oral submissions before an AI Judge and opposing counsel in simulated cases, and draft legal notices, writ petitions, and contracts.",
                href: "/features",
              },
              {
                icon: CalendarClock,
                tag: "Module 08",
                title: "Personal Study Planner",
                desc: "Daily study goals, semester exam countdowns, spaced-repetition flashcards, and weak-topic revision schedules.",
                href: "/features",
              },
              {
                icon: Briefcase,
                tag: "Module 09",
                title: "Career & Judiciary Hub",
                desc: "Structured roadmaps for Litigation, Corporate Law, Judiciary, AIBE, and Legal Research, plus internship tracking.",
                href: "/career-development",
              },
              {
                icon: Sparkles,
                tag: "Modules 10 & 11",
                title: "Legal Knowledge Hub & Community",
                desc: "Weekly legislative updates, BNS/BNSS/BSA transitions, Case of the Week, and moderated semester-wise student discussions.",
                href: "/features",
              },
            ].map((m) => (
              <div
                key={m.title}
                className="flex flex-col justify-between border border-[#E2DFD7] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <m.icon className="h-6 w-6 text-[#0B192C]" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                      {m.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">
                    {m.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
                    {m.desc}
                  </p>
                </div>
                <Link
                  href={m.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0B192C] hover:text-[#8C6D3F]"
                >
                  Learn more <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. HOW IT WORKS */}
      <section className="border-b border-[#E2DFD7] bg-[#F3F0E8] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
              How It Works
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">
              Four Steps to a Structured Law Degree
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              { step: "01", title: "Configure Academic Profile", desc: "Select your degree (BA LL.B., 3-Year LL.B., etc.), university, regulation, and semester." },
              { step: "02", title: "Learn with Dual-Layer Notes", desc: "Start with Foundation if new to law, then progress unit by unit with simple and detailed notes." },
              { step: "03", title: "Practise & Evaluate", desc: "Ask the AI Law Professor, take timed mock tests, and get rubric feedback on written answers." },
              { step: "04", title: "Build Practical Skills", desc: "Simulate moot court arguments, draft legal documents, and plan your legal career." },
            ].map((s) => (
              <div key={s.step} className="border border-[#D8D2C5] bg-white p-5">
                <span className="font-serif text-2xl font-bold text-[#8C6D3F]">{s.step}</span>
                <h3 className="mt-2 font-serif text-lg font-bold text-[#0B192C]">{s.title}</h3>
                <p className="mt-2 text-sm text-[#374151]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. PRICING PLANS */}
      <section className="border-b border-[#E2DFD7] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
              Transparent Plans (Sample Launch Pricing)
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">
              Built for Every Stage of Law School
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[
              {
                name: "Foundation Free",
                price: "₹0",
                period: "Forever for beginners",
                features: [
                  "Complete Law School Foundation module",
                  "Sample subjects & Bare Act glossary",
                  "5 AI Law Professor queries / day",
                  "Basic Study Planner & Community access",
                ],
                cta: "Start Free",
                highlighted: false,
              },
              {
                name: "Scholar Monthly",
                price: "₹499",
                period: "per month (illustrative)",
                features: [
                  "Full semester subjects & unit notes",
                  "Unlimited AI Law Professor & Case Briefs",
                  "Mock Exams & AI Answer Evaluator",
                  "AI Moot Court Simulator & Legal Drafting",
                ],
                cta: "Choose Scholar",
                highlighted: true,
              },
              {
                name: "Pro Annual",
                price: "₹4,499",
                period: "per year (illustrative)",
                features: [
                  "Everything in Scholar across all semesters",
                  "Judiciary & AIBE preparation tracks",
                  "Priority answer evaluation & analytics",
                  "Downloadable revision packs",
                ],
                cta: "Choose Pro Annual",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between border p-7 ${
                  plan.highlighted
                    ? "border-[#0B192C] bg-[#0B192C] text-white"
                    : "border-[#E2DFD7] bg-white text-[#111827]"
                }`}
              >
                <div>
                  <h3 className={`font-serif text-xl font-bold ${plan.highlighted ? "text-white" : "text-[#0B192C]"}`}>
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-bold">{plan.price}</span>
                    <span className={`text-xs ${plan.highlighted ? "text-[#CBD5E1]" : "text-[#6B7280]"}`}>
                      {plan.period}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${plan.highlighted ? "text-[#C2A373]" : "text-[#8C6D3F]"}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/signup"
                  className={`mt-8 block py-3 text-center text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? "bg-[#C2A373] text-[#0B192C] hover:bg-[#d3b689]"
                      : "bg-[#0B192C] text-white hover:bg-[#132844]"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. SAMPLE TESTIMONIALS (CLEARLY LABELLED) */}
      <section className="border-b border-[#E2DFD7] bg-[#F3F0E8] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
                Illustrative Student Feedback (Sample Content)
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B192C]">
                Designed Around Real Student Workflows
              </h2>
            </div>
            <span className="text-xs text-[#6B7280]">
              Sample user personas for demonstration
            </span>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                quote: "Having simple English notes alongside exact statutory text and Supreme Court ratios saved me hours during Semester I.",
                author: "Sample Persona — 1st Year BA LL.B. Student",
              },
              {
                quote: "The AI Answer Evaluator showed me exactly where my 10-mark answers were missing IRAC structure and case citations.",
                author: "Sample Persona — 2nd Year 3-Year LL.B. Student",
              },
              {
                quote: "Practising oral arguments in the Moot Court Simulator before our intra-college rounds built genuine courtroom confidence.",
                author: "Sample Persona — 4th Year BBA LL.B. Student",
              },
            ].map((t) => (
              <div key={t.author} className="border border-[#D8D2C5] bg-white p-6">
                <p className="text-sm italic leading-relaxed text-[#374151]">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="mt-4 text-xs font-semibold text-[#0B192C]">
                  {t.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. FAQ */}
      <section className="border-b border-[#E2DFD7] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-bold text-[#0B192C]">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 divide-y divide-[#E2DFD7] border-t border-b border-[#E2DFD7]">
            {[
              {
                q: "I have zero background in law. Can I start using NyayaSetu?",
                a: "Yes. Module One (Law School Foundation) is specifically designed for absolute beginners—explaining what law is, how Indian courts work, how to read a Bare Act, and how to write university answers.",
              },
              {
                q: "Does the platform cover both IPC/CrPC/IEA and the new BNS/BNSS/BSA?",
                a: "Yes. NyayaSetu explicitly distinguishes the Bharatiya Nyaya Sanhita (BNS), BNSS, and BSA (effective 1 July 2024) from the historical IPC, CrPC, and Indian Evidence Act so you never confuse old and new provisions.",
              },
              {
                q: "Are different Indian university syllabi supported?",
                a: "Yes. Our relational curriculum engine separates Degree → University → Academic Regulation → Year → Semester → Subject, allowing administrators to add and verify university-specific syllabi.",
              },
              {
                q: "Are AI Answer Evaluator scores official university marks?",
                a: "No. AI evaluation scores are educational estimates based on configurable rubrics to help you improve structure, provisions, and case citations.",
              },
            ].map((faq) => (
              <div key={faq.q} className="py-5">
                <h3 className="font-serif text-lg font-bold text-[#0B192C]">
                  {faq.q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 15. FINAL CTA */}
      <section className="bg-[#0B192C] py-16 text-center text-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Begin Your Structured Legal Education Today
          </h2>
          <p className="mt-4 text-base text-[#CBD5E1]">
            Create your student account, configure your degree and semester, and
            access your personalised legal learning workspace.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/signup"
              className="rounded-sm bg-[#C2A373] px-7 py-3.5 text-sm font-semibold text-[#0B192C] hover:bg-[#d3b689]"
            >
              Start Learning Free
            </Link>
            <Link
              href="/login"
              className="rounded-sm border border-[#47668F] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#132844]"
            >
              Sign In to Workspace
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
