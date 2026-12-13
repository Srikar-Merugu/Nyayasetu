import { prisma } from "./prisma";

export interface RagCitation {
  type: "STATUTE" | "JUDGMENT" | "LESSON";
  title: string;
  reference: string;
  sourceUrl?: string | null;
}

export async function retrieveVerifiedLegalContext(query: string) {
  const q = query.toLowerCase();
  const keywords = q
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ""))
    .filter((w) => w.length >= 3);

  const [provisions, judgments, lessons] = await Promise.all([
    prisma.statutoryProvision.findMany({
      include: { statute: { include: { legalSource: true } } },
    }),
    prisma.judgment.findMany({
      include: { legalSource: true },
    }),
    prisma.lesson.findMany({
      where: { isPublished: true },
      take: 15,
    }),
  ]);

  const matchedProvisions = provisions.filter((p) => {
    const text = `${p.sectionNumber} ${p.title} ${p.officialText} ${p.statute.name} ${p.statute.shortCode} ${p.correspondingOld || ""}`.toLowerCase();
    return keywords.some((kw) => text.includes(kw));
  });

  const matchedJudgments = judgments.filter((j) => {
    const text = `${j.caseName} ${j.legalPrinciples} ${j.relevantProvisions} ${j.ratioDecidendi}`.toLowerCase();
    return keywords.some((kw) => text.includes(kw));
  });

  const matchedLessons = lessons.filter((l) => {
    const text = `${l.title} ${l.keyProvisions} ${l.simpleNotes}`.toLowerCase();
    return keywords.some((kw) => text.includes(kw));
  });

  const citations: RagCitation[] = [
    ...matchedProvisions.slice(0, 3).map((p) => ({
      type: "STATUTE" as const,
      title: `${p.statute.name} — ${p.sectionNumber}`,
      reference: p.correspondingOld
        ? `${p.title} (Replaces/Compare: ${p.correspondingOld})`
        : p.title,
      sourceUrl: p.statute.legalSource?.sourceUrl,
    })),
    ...matchedJudgments.slice(0, 3).map((j) => ({
      type: "JUDGMENT" as const,
      title: j.caseName,
      reference: `${j.court} (${j.year}) — ${j.primaryCitation}`,
      sourceUrl: j.originalUrl || j.legalSource?.sourceUrl,
    })),
    ...matchedLessons.slice(0, 2).map((l) => ({
      type: "LESSON" as const,
      title: l.title,
      reference: l.keyProvisions,
      sourceUrl: null,
    })),
  ];

  return {
    matchedProvisions: matchedProvisions.slice(0, 3),
    matchedJudgments: matchedJudgments.slice(0, 3),
    matchedLessons: matchedLessons.slice(0, 2),
    citations,
  };
}

export async function generateProfessorResponse(params: {
  question: string;
  studentContext: {
    degree: string;
    university: string;
    semester: string;
  };
}) {
  const rag = await retrieveVerifiedLegalContext(params.question);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);

  if (hasOpenAI) {
    try {
      const contextBlock = [
        ...rag.matchedProvisions.map(
          (p) =>
            `[STATUTE] ${p.statute.name} (${p.statute.status}, Jurisdiction: ${p.statute.jurisdiction}) ${p.sectionNumber}: ${p.officialText}. Note: ${p.correspondingOld || "Current"}`
        ),
        ...rag.matchedJudgments.map(
          (j) =>
            `[JUDGMENT] ${j.caseName}, ${j.primaryCitation} (${j.court}, ${j.judgmentDate}): Ratio: ${j.ratioDecidendi}`
        ),
        ...rag.matchedLessons.map(
          (l) => `[LESSON] ${l.title}: ${l.simpleNotes}`
        ),
      ].join("\n");

      const systemPrompt = `You are NyayaSetu's AI Law Professor for Indian law students.
Student Profile: ${params.studentContext.degree}, ${params.studentContext.university}, ${params.studentContext.semester}.
STRICT LEGAL ACCURACY RULES:
1. Rely ONLY on verified Indian legal sources provided in context or well-established Indian statutory text. Never fabricate case names or citations.
2. Distinguish BNS 2023 / BNSS 2023 / BSA 2023 (effective 1 July 2024) from IPC 1860 / CrPC 1973 / Indian Evidence Act 1872.
3. Mention Jurisdiction (India) and relevant dates.
4. Structure your answer with clear headings: Overview, Official Text, Simple Meaning, Detailed Explanation, Landmark Judgments, Practical Example, Related Provisions, Exam Question, Quick Check.
5. State clearly if any aspect requires verification or professional legal advice.

VERIFIED CONTEXT:
${contextBlock || "No exact database match found; answer cautiously and state verification limits."}`;

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: params.question },
          ],
          temperature: 0.2,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          return {
            content,
            citations: rag.citations,
            mode: "LIVE_LLM" as const,
          };
        }
      }
    } catch (err) {
      console.error("OpenAI fallback to Verified Demo Mode:", err);
    }
  }

  // Clearly labelled Verified Legal Demo Mode (uses real DB retrieval, zero fabrication)
  const prov = rag.matchedProvisions[0];
  const judg = rag.matchedJudgments[0];
  const lesson = rag.matchedLessons[0];

  if (!prov && !judg && !lesson) {
    return {
      mode: "DEMO_VERIFIED_RAG" as const,
      citations: [],
      content: `**[Verified Legal Demo Mode — Retrieval Notice]**\n\nJurisdiction: India | Academic Context: ${params.studentContext.degree} (${params.studentContext.semester})\n\nI searched NyayaSetu's verified statutory and judgment repository for *"${params.question}"*, but did not find an exact pre-verified entry matching those keywords.\n\n**Uncertain Answer Safeguard:**\nTo prevent fabricating case names, citations, or statutory sections, I do not guess outside verified sources. Try asking about **Article 21**, **Article 14**, **BNS Section 103 vs IPC 302**, **Law of Torts (Injuria Sine Damno / M.C. Mehta)**, **Kesavananda Bharati**, **Maneka Gandhi**, **Puttaswamy**, or **Mohori Bibee (Minor's Agreement)**, or configure \`OPENAI_API_KEY\` in \`.env\` for live LLM synthesis.\n\n*Educational Note: This AI tutor is for academic learning and not a substitute for a practising advocate.*`,
    };
  }

  const sections: string[] = [
    `**[Verified Legal Demo Mode — Grounded in NyayaSetu Repository]**`,
    `**Jurisdiction:** India | **Student Context:** ${params.studentContext.degree}, ${params.studentContext.semester}`,
    `### 1. What Is This Concept?\n${lesson ? lesson.title : prov ? `${prov.statute.name} — ${prov.sectionNumber}: ${prov.title}` : judg?.caseName}`,
  ];

  if (prov) {
    sections.push(
      `### 2. Official Statutory / Constitutional Text\n> "${prov.officialText}"\n\n*Status:* ${prov.statute.status} (${prov.statute.name}, ${prov.statute.year})${prov.correspondingOld ? ` | *Historical Mapping:* ${prov.correspondingOld}` : ""}`
    );
    sections.push(`### 3. Meaning in Simple Language\n${prov.simpleExplanation}`);
  } else if (lesson) {
    sections.push(`### 2. Meaning in Simple Language\n${lesson.simpleNotes}`);
  }

  if (lesson) {
    sections.push(`### 4. Detailed Legal Explanation\n${lesson.detailedNotes}`);
    sections.push(`### 5. Practical Example\n${lesson.practicalExamples}`);
    sections.push(`### 6. Related Provisions\n${lesson.keyProvisions}`);
  }

  if (judg) {
    sections.push(
      `### 7. Verified Landmark Judgment\n**${judg.caseName}** — *${judg.primaryCitation}* (${judg.court}, ${judg.judgmentDate})\n\n**Ratio Decidendi:** ${judg.ratioDecidendi}`
    );
  }

  sections.push(
    `### 8. Examination-Oriented Practice Question\nWrite a structured IRAC answer (10 Marks) explaining the core legal principle above, citing relevant statutory provisions and at least one Supreme Court authority.\n\n*Disclaimer: Educational explanation only; not professional legal advice.*`
  );

  return {
    mode: "DEMO_VERIFIED_RAG" as const,
    citations: rag.citations,
    content: sections.join("\n\n"),
  };
}

export function evaluateAnswerWithRubric(params: {
  questionPrompt: string;
  studentAnswerText: string;
  targetMarks: number;
  subjectTitle: string;
}) {
  const text = params.studentAnswerText.trim();
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const lower = text.toLowerCase();

  const hasSectionOrArticle = /(section|sec\.|article|art\.|s\.|bns|ipc|constitution|act)/i.test(text);
  const hasCaseLaw = /(v\.|vs\.|versus|scc|air|maneka|kesavananda|puttaswamy|mehta|mohori|ashby|rylands)/i.test(text);
  const hasStructure = /(issue|rule|application|conclusion|held|facts|ratio)/i.test(text) || text.includes("\n");
  const hasLegalTerms = /(liability|jurisdiction|ratio|obiter|void|fundamental|reasonable|proportionality|damages|mens rea|actus reus|injuria|damnum)/i.test(lower);

  const lengthRatio = Math.min(1, wordCount / Math.max(40, params.targetMarks * 18));

  const understanding = Math.round((4 + lengthRatio * 6) * 10) / 10;
  const provisions = hasSectionOrArticle ? 8.5 : 4.0;
  const caseLaws = hasCaseLaw ? 8.5 : 3.5;
  const reasoning = Math.round((4.5 + (hasStructure ? 3 : 1) + lengthRatio * 2) * 10) / 10;
  const structure = hasStructure ? 8.5 : 5.0;
  const terminology = hasLegalTerms ? 8.5 : 5.0;

  const avgOutOf10 =
    (understanding + provisions + caseLaws + reasoning + structure + terminology) / 6;
  const overallScore = Math.round((avgOutOf10 / 10) * params.targetMarks * 10) / 10;

  const missing: string[] = [];
  if (!hasSectionOrArticle) missing.push("Exact Statutory Section or Constitutional Article citation");
  if (!hasCaseLaw) missing.push("Relevant Supreme Court / High Court judgment authority");
  if (!hasStructure) missing.push("Clear IRAC (Issue, Rule, Application, Conclusion) headings");
  if (!hasLegalTerms) missing.push("Precise legal terminology and doctrinal maxims");
  if (wordCount < params.targetMarks * 10) {
    missing.push(`Depth expected for a ${params.targetMarks}-mark university answer (currently ${wordCount} words)`);
  }

  return {
    overallScore,
    criteriaScores: {
      understanding,
      provisions,
      caseLaws,
      reasoning,
      structure,
      terminology,
    },
    missingConcepts:
      missing.length > 0
        ? missing.join("; ")
        : "Good coverage of statutory provisions, case law, and structure.",
    incorrectNotes:
      "Automated rubric check: Verify that criminal law citations distinguish BNS/BNSS/BSA (post-1 July 2024) from historical IPC/CrPC/IEA.",
    suggestions:
      "Begin with a 2-line Issue statement, quote the exact Section/Article, state the Ratio Decidendi of 1–2 landmark cases, apply to the problem, and finish with a crisp Conclusion.",
    relevantCases:
      params.subjectTitle.includes("Constitutional")
        ? "Kesavananda Bharati v. State of Kerala (1973); Maneka Gandhi v. UOI (1978); Justice K.S. Puttaswamy v. UOI (2017)"
        : params.subjectTitle.includes("Tort")
        ? "Ashby v. White (1703); Rylands v. Fletcher (1868); M.C. Mehta v. UOI (1987)"
        : "Mohori Bibee v. Dharmodas Ghose (1903); Balfour v. Balfour (1919)",
    improvedAnswer: `SAMPLE ${params.targetMarks}-MARK STRUCTURE (IRAC):\n\n1. Issue: State the precise legal question arising from "${params.questionPrompt.slice(0, 90)}...".\n\n2. Rule & Statutory Provision: Cite the governing Article/Section accurately.\n\n3. Judicial Authorities: Discuss the binding Ratio Decidendi of the relevant Supreme Court precedent.\n\n4. Application & Conclusion: Apply the rule step-by-step to the facts and state a clear conclusion.`,
  };
}
