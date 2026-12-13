import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import {
  Compass, BookOpen, BrainCircuit, FileCheck2, Library, Gavel, CalendarClock, Briefcase, Newspaper, Users,
} from "lucide-react";

const modules = [
  { icon: Compass, num: "01", title: "Law School Foundation", desc: "Beginner lessons on sources of law, judicial hierarchy, civil vs criminal law, Bare Acts, and judgment reading." },
  { icon: BookOpen, num: "02", title: "Complete Degree System", desc: "Degree → University → Regulation → Year → Semester → Subject → Unit → Chapter → Lesson with dual-layer notes." },
  { icon: BrainCircuit, num: "03", title: "AI Law Professor", desc: "Context-aware, RAG-grounded tutor providing structured explanations, citations, examples, and quick checks." },
  { icon: FileCheck2, num: "04–05", title: "Exams & AI Answer Evaluator", desc: "Practice quizzes, unit tests, full semester mocks, and rubric-based evaluation for 2, 5, 10, and 15-mark answers." },
  { icon: Library, num: "06", title: "Case Law Learning Lab", desc: "Structured Supreme Court & High Court judgments with facts, issues, ratio decidendi, obiter dicta, and briefs." },
  { icon: Gavel, num: "07", title: "AI Moot Court & Legal Drafting", desc: "Oral argument simulations with AI Judge & opposing counsel, plus legal notice, writ petition, and contract drafting." },
  { icon: CalendarClock, num: "08", title: "Personal Study Planner", desc: "Daily goals, exam countdowns, spaced repetition flashcards, and weak-topic schedules." },
  { icon: Briefcase, num: "09", title: "Career & Judiciary Hub", desc: "Roadmaps for Litigation, Corporate, Judiciary, and AIBE, plus internship discovery and tracking." },
  { icon: Newspaper, num: "10", title: "Legal Knowledge Hub", desc: "Verified Supreme Court updates, legislative amendments, Case of the Week, and daily terminology." },
  { icon: Users, num: "11", title: "Moderated Student Community", desc: "Subject discussions, ask seniors, moot team formation, and study groups with strict copyright moderation." },
];

export default function FeaturesPage() {
  return (
    <MarketingPageShell
      eyebrow="Platform Capabilities"
      title="Eleven Integrated Modules for Your Entire Law Degree"
      subtitle="Every module connects to your academic profile, progress tracker, and verified legal knowledge base."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {modules.map((m) => (
          <div key={m.title} className="border border-[#E2DFD7] bg-white p-6">
            <div className="flex items-center justify-between">
              <m.icon className="h-6 w-6 text-[#0B192C]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6D3F]">
                Module {m.num}
              </span>
            </div>
            <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">
              {m.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#374151]">
              {m.desc}
            </p>
          </div>
        ))}
      </div>
    </MarketingPageShell>
  );
}
