"use client";

import React from "react";

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#0B192C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    // Strip stray single asterisks used for italics cleanly
    return <span key={idx}>{part.replace(/\*/g, "")}</span>;
  });
}

export function FormattedLegalText({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[#1F2937]">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="mt-4 border-b border-[#E2DFD7] pb-1 font-serif text-base font-bold text-[#0B192C]"
            >
              {line.replace(/^###\s+/, "")}
            </h3>
          );
        }

        if (line.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="mt-4 font-serif text-lg font-bold text-[#0B192C]"
            >
              {line.replace(/^##\s+/, "")}
            </h2>
          );
        }

        if (line.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-[#9A7B4F] bg-white px-4 py-2.5 italic text-[#0B192C]"
            >
              {renderInlineBold(line.replace(/^>\s+/, ""))}
            </blockquote>
          );
        }

        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8C6D3F]" />
              <span>{renderInlineBold(line.replace(/^[-•]\s+/, ""))}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}
