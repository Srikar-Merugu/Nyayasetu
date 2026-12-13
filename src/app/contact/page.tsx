"use client";

import { useState } from "react";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <MarketingPageShell
      eyebrow="Contact & Institutional Inquiries"
      title="Get in Touch With the NyayaSetu Team"
      subtitle="Questions from law students, faculty members, or university curriculum coordinators."
    >
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="border border-[#E2DFD7] bg-white p-7">
          {submitted ? (
            <div className="border border-[#9A7B4F] bg-[#F3F0E8] p-5 text-sm text-[#0B192C]">
              Thank you for reaching out. Your message has been recorded in this
              demonstration environment.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                  placeholder="you@university.edu.in"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                  placeholder="Tell us about your university syllabus or query..."
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#0B192C] py-3 text-sm font-semibold text-white hover:bg-[#132844]"
              >
                Send Inquiry
              </button>
            </form>
          )}
        </div>

        <div className="border border-[#E2DFD7] bg-[#F3F0E8] p-7 text-sm text-[#374151]">
          <h2 className="font-serif text-xl font-bold text-[#0B192C]">
            Academic &amp; Syllabus Submissions
          </h2>
          <p className="mt-3 leading-relaxed">
            University faculty and academic coordinators can request curriculum
            onboarding so students receive verified, regulation-specific
            subject structures.
          </p>
          <div className="mt-6 space-y-2 border-t border-[#D8D2C5] pt-4 text-xs">
            <p><strong className="text-[#0B192C]">General Support:</strong> support@nyayasetu.example.in (Sample)</p>
            <p><strong className="text-[#0B192C]">Academic Verification:</strong> curriculum@nyayasetu.example.in (Sample)</p>
          </div>
        </div>
      </div>
    </MarketingPageShell>
  );
}
