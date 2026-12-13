import { prisma } from "./prisma";

export interface RagCitation {
  type: "STATUTE" | "JUDGMENT" | "LESSON";
  title: string;
  reference: string;
  sourceUrl?: string | null;
}

async function callLLM(params: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}): Promise<string | null> {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: params.systemPrompt },
            { role: "user", content: params.userPrompt },
          ],
          temperature: params.temperature ?? 0.2,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) return content;
      }
    } catch (err) {
      console.error("OpenAI API error:", err);
    }
  }

  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: params.systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
            generationConfig: { temperature: params.temperature ?? 0.2 },
          }),
          signal: AbortSignal.timeout(10000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch (err) {
      console.error("Gemini API error:", err);
    }
  }

  return null;
}

const STOPWORDS = new Set([
  "what", "is", "are", "was", "were", "the", "a", "an", "in", "on", "at", "to",
  "for", "of", "and", "or", "with", "by", "from", "explain", "simple", "english",
  "tell", "me", "about", "how", "why", "when", "which", "compare", "vs", "versus",
  "mean", "meaning", "define", "definition", "under", "indian", "india",
]);

export async function retrieveVerifiedLegalContext(query: string) {
  const q = query.toLowerCase().trim();
  const rawTokens = q
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ""))
    .filter((w) => w.length >= 2);

  // Keep numbers (like 21, 14, 103, 302) and meaningful non-stopwords
  const keywords = rawTokens.filter(
    (w) => /^\d+$/.test(w) || (!STOPWORDS.has(w) && w.length >= 3)
  );
  const effectiveKeywords = keywords.length > 0 ? keywords : rawTokens;

  // Detect exact Article / Section patterns like "article 21" or "section 103"
  const articleMatch = q.match(/article\s+(\d+[a-z]?)/i);
  const sectionMatch = q.match(/section\s+(\d+[a-z]?)/i);

  const [provisions, judgments, lessons] = await Promise.all([
    prisma.statutoryProvision.findMany({
      include: { statute: { include: { legalSource: true } } },
    }),
    prisma.judgment.findMany({
      include: { legalSource: true },
    }),
    prisma.lesson.findMany({
      where: { isPublished: true },
    }),
  ]);

  const scoredProvisions = provisions
    .map((p) => {
      let score = 0;
      const secLower = p.sectionNumber.toLowerCase();
      const titleLower = p.title.toLowerCase();
      const bodyLower = `${p.officialText} ${p.simpleExplanation} ${p.statute.name} ${p.statute.shortCode} ${p.correspondingOld || ""}`.toLowerCase();

      if (articleMatch && secLower === `article ${articleMatch[1]}`) score += 150;
      if (sectionMatch && secLower === `section ${sectionMatch[1]}`) score += 150;
      if (q.includes(secLower)) score += 100;

      for (const kw of effectiveKeywords) {
        if (kw === "law" || kw === "article" || kw === "section") continue;
        if (secLower.includes(kw)) score += 40;
        if (titleLower.includes(kw)) score += 25;
        if (bodyLower.includes(kw)) score += 6;
      }
      return { item: p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const scoredJudgments = judgments
    .map((j) => {
      let score = 0;
      const nameLower = j.caseName.toLowerCase();
      const provLower = j.relevantProvisions.toLowerCase();
      const bodyLower = `${j.legalPrinciples} ${j.ratioDecidendi} ${j.backgroundFacts}`.toLowerCase();

      if (articleMatch && provLower.includes(articleMatch[1])) score += 45;
      if (sectionMatch && provLower.includes(sectionMatch[1])) score += 45;

      for (const kw of effectiveKeywords) {
        if (kw === "law" || kw === "article" || kw === "section") continue;
        if (nameLower.includes(kw)) score += 50;
        if (provLower.includes(kw)) score += 20;
        if (bodyLower.includes(kw)) score += 6;
      }
      return { item: j, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const scoredLessons = lessons
    .map((l) => {
      let score = 0;
      const titleLower = l.title.toLowerCase();
      const provLower = l.keyProvisions.toLowerCase();
      const bodyLower = `${l.simpleNotes} ${l.detailedNotes}`.toLowerCase();

      if (q.includes("what is law") && titleLower.includes("what is law")) score += 150;
      if (articleMatch && titleLower.includes(`article ${articleMatch[1]}`)) score += 100;
      if (sectionMatch && titleLower.includes(`section ${sectionMatch[1]}`)) score += 100;

      for (const kw of effectiveKeywords) {
        if (kw === "article" || kw === "section") continue;
        if (kw === "law" && !q.includes("what is law")) continue;
        if (titleLower.includes(kw)) score += 35;
        if (provLower.includes(kw)) score += 15;
        if (bodyLower.includes(kw)) score += 5;
      }
      return { item: l, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const matchedProvisions = scoredProvisions.slice(0, 2);
  const matchedJudgments = scoredJudgments.slice(0, 2);
  const matchedLessons = scoredLessons.slice(0, 2);

  const citations: RagCitation[] = [
    ...matchedProvisions.map((p) => ({
      type: "STATUTE" as const,
      title: `${p.statute.name} — ${p.sectionNumber}`,
      reference: p.correspondingOld
        ? `${p.title} (Compare: ${p.correspondingOld})`
        : p.title,
      sourceUrl: p.statute.legalSource?.sourceUrl,
    })),
    ...matchedJudgments.map((j) => ({
      type: "JUDGMENT" as const,
      title: j.caseName,
      reference: `${j.court} (${j.year}) — ${j.primaryCitation}`,
      sourceUrl: j.originalUrl || j.legalSource?.sourceUrl,
    })),
    ...matchedLessons.slice(0, 1).map((l) => ({
      type: "LESSON" as const,
      title: l.title,
      reference: l.keyProvisions,
      sourceUrl: null,
    })),
  ];

  return {
    matchedProvisions,
    matchedJudgments,
    matchedLessons,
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

  const contextBlock = [
    ...rag.matchedProvisions.map(
      (p) =>
        `[STATUTE] ${p.statute.name} (${p.statute.status}, Jurisdiction: ${p.statute.jurisdiction}) ${p.sectionNumber}: ${p.officialText}. Historical mapping: ${p.correspondingOld || "None"}`
    ),
    ...rag.matchedJudgments.map(
      (j) =>
        `[JUDGMENT] ${j.caseName}, ${j.primaryCitation} (${j.court}, ${j.judgmentDate}): Ratio: ${j.ratioDecidendi}`
    ),
    ...rag.matchedLessons.map(
      (l) => `[CURRICULUM LESSON] ${l.title}: ${l.simpleNotes}\nKey Provisions: ${l.keyProvisions}`
    ),
  ].join("\n\n");

  const systemPrompt = `You are NyayaSetu's AI Law Professor for Indian law students.
Student Profile: ${params.studentContext.degree}, ${params.studentContext.university}, ${params.studentContext.semester}.
STRICT LEGAL ACCURACY RULES:
1. Ground every answer in verified Indian law. Never fabricate case names, citations, or section numbers.
2. Distinguish Bharatiya Nyaya Sanhita (BNS 2023), BNSS 2023, and BSA 2023 (effective 1 July 2024) from IPC 1860, CrPC 1973, and Indian Evidence Act 1872.
3. Explicitly mention Jurisdiction (India) and relevant dates.
4. Structure your answer clearly:
   - What is the Concept?
   - Official Statutory / Constitutional Text
   - Meaning in Simple Language
   - Detailed Legal Explanation
   - Important Supreme Court Judgments
   - Practical Examples
   - Related Provisions
   - Examination-Oriented Question & Quick Knowledge Check
5. Clearly identify any uncertainty and remind the student that this is for legal education, not professional legal advice.

VERIFIED RETRIEVAL CONTEXT:
${contextBlock || "No direct snippet matched; answer strictly from verified Indian constitutional/statutory principles and flag any area needing bare-act verification."}`;

  const llmContent = await callLLM({
    systemPrompt,
    userPrompt: params.question,
    temperature: 0.2,
  });

  if (llmContent) {
    return {
      content: llmContent,
      citations: rag.citations,
      mode: "LIVE_LLM" as const,
    };
  }

  // Grounded Repository RAG Engine when external LLM keys are not configured
  const prov = rag.matchedProvisions[0];
  const judg = rag.matchedJudgments[0];
  const lesson = rag.matchedLessons[0];

  if (!prov && !judg && !lesson) {
    return {
      mode: "VERIFIED_RAG" as const,
      citations: [],
      content: `**Jurisdiction:** India | **Academic Context:** ${params.studentContext.degree} (${params.studentContext.semester})\n\nI searched NyayaSetu's verified statutory and judgment repository for *"${params.question}"*, but found no exact entry matching those keywords.\n\n**Verification Safeguard:**\nTo ensure zero fabrication of case names, citations, or statutory text, NyayaSetu does not guess outside verified legal sources. Try querying topics across Constitutional Law (**Article 14, 19, 21, 32**), Criminal Law (**BNS Section 103, BNSS, BSA**), **Law of Torts**, **Indian Contract Act**, **Transfer of Property Act**, **Companies Act**, **CPC**, or landmark judgments (*Kesavananda Bharati*, *Maneka Gandhi*, *Puttaswamy*, *M.C. Mehta*, *Mohori Bibee*).\n\n*Academic Notice: For legal education only; not a substitute for a practising advocate.*`,
    };
  }

  const sections: string[] = [
    `**Jurisdiction:** India | **Student Context:** ${params.studentContext.degree}, ${params.studentContext.semester}`,
    `### 1. Concept Overview\n${lesson ? lesson.title : prov ? `${prov.statute.name} — ${prov.sectionNumber}: ${prov.title}` : judg?.caseName}`,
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
    `### 8. Examination-Oriented Question\nDraft a structured IRAC answer (10 Marks) analysing the legal principles above with exact statutory provisions and Supreme Court authority.\n\n*Academic Notice: Educational explanation only; not professional legal advice.*`
  );

  return {
    mode: "VERIFIED_RAG" as const,
    citations: rag.citations,
    content: sections.join("\n\n"),
  };
}

export async function evaluateAnswerWithAI(params: {
  questionPrompt: string;
  studentAnswerText: string;
  targetMarks: number;
  subjectTitle: string;
}) {
  const systemPrompt = `You are a senior Indian Law School Examiner evaluating a ${params.targetMarks}-mark university answer for "${params.subjectTitle}".
Return ONLY valid JSON with keys:
{
  "overallScore": number (0 to ${params.targetMarks}),
  "criteriaScores": { "understanding": number(0-10), "provisions": number(0-10), "caseLaws": number(0-10), "reasoning": number(0-10), "structure": number(0-10), "terminology": number(0-10) },
  "missingConcepts": string,
  "incorrectNotes": string,
  "suggestions": string,
  "relevantCases": string,
  "improvedAnswer": string
}
Never fabricate case names. Distinguish BNS/BNSS/BSA (2023) from IPC/CrPC/IEA.`;

  const llmRaw = await callLLM({
    systemPrompt,
    userPrompt: `Question (${params.targetMarks} Marks): ${params.questionPrompt}\n\nStudent Answer:\n${params.studentAnswerText}`,
    temperature: 0.1,
  });

  if (llmRaw) {
    try {
      const jsonMatch = llmRaw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (typeof parsed.overallScore === "number" && parsed.criteriaScores) {
          return {
            overallScore: Math.min(params.targetMarks, Math.max(0, parsed.overallScore)),
            criteriaScores: parsed.criteriaScores,
            missingConcepts: String(parsed.missingConcepts || ""),
            incorrectNotes: String(parsed.incorrectNotes || ""),
            suggestions: String(parsed.suggestions || ""),
            relevantCases: String(parsed.relevantCases || ""),
            improvedAnswer: String(parsed.improvedAnswer || ""),
            isLiveAI: true,
          };
        }
      }
    } catch {
      // Fallback to deterministic rubric engine below
    }
  }

  return { ...evaluateAnswerWithRubric(params), isLiveAI: false };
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

  const hasSectionOrArticle = /(section|sec\.|article|art\.|s\.|bns|bnss|bsa|ipc|crpc|constitution|act)/i.test(text);
  const hasCaseLaw = /(v\.|vs\.|versus|scc|air|maneka|kesavananda|puttaswamy|mehta|mohori|ashby|rylands|balfour|carlill)/i.test(text);
  const hasStructure = /(issue|rule|application|conclusion|held|facts|ratio)/i.test(text) || text.includes("\n");
  const hasLegalTerms = /(liability|jurisdiction|ratio|obiter|void|fundamental|reasonable|proportionality|damages|mens rea|actus reus|injuria|damnum|estoppel|consideration)/i.test(lower);

  const lengthRatio = Math.min(1, wordCount / Math.max(40, params.targetMarks * 18));

  const understanding = Math.round((4.5 + lengthRatio * 5.5) * 10) / 10;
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
        : "Strong coverage of statutory provisions, case law, and IRAC structure.",
    incorrectNotes:
      "Statutory Check: Ensure criminal law citations distinguish BNS/BNSS/BSA (effective 1 July 2024) from historical IPC/CrPC/IEA.",
    suggestions:
      "Open with a crisp Issue statement, state the exact Section/Article, explain the Ratio Decidendi of 1–2 binding precedents, apply to the facts, and conclude.",
    relevantCases:
      params.subjectTitle.includes("Constitutional")
        ? "Kesavananda Bharati v. State of Kerala (1973); Maneka Gandhi v. UOI (1978); Justice K.S. Puttaswamy v. UOI (2017)"
        : params.subjectTitle.includes("Tort")
        ? "Ashby v. White (1703); Rylands v. Fletcher (1868); M.C. Mehta v. UOI (1987)"
        : "Mohori Bibee v. Dharmodas Ghose (1903); Balfour v. Balfour (1919)",
    improvedAnswer: `MODEL ${params.targetMarks}-MARK STRUCTURE (IRAC):\n\n1. Issue: Frame the precise legal question arising from "${params.questionPrompt.slice(0, 90)}...".\n\n2. Rule & Statutory Provision: Cite the governing Article/Section accurately.\n\n3. Judicial Authorities: Discuss the binding Ratio Decidendi of relevant Supreme Court precedents.\n\n4. Application & Conclusion: Apply the legal rule step-by-step to the facts and state a clear conclusion.`,
  };
}

export async function simulateMootBench(params: {
  scenarioTitle: string;
  facts: string;
  legalIssues: string;
  authorities: string;
  side: string;
  submission: string;
}) {
  const systemPrompt = `You are a Senior Appellate Bench Judge in an Indian Moot Court Competition.
Respond to Counsel's oral submission for the ${params.side} in "${params.scenarioTitle}".
Provide:
1. A brief Bench observation on their legal reasoning and authorities.
2. One sharp, realistic judicial counter-question or opposing counsel challenge.
3. Concise scoring feedback (out of 10) across Legal Reasoning, Authority Citation, and Clarity.
End with: "Advocacy Score: X.X/10".`;

  const llmReply = await callLLM({
    systemPrompt,
    userPrompt: `Facts: ${params.facts}\nIssues: ${params.legalIssues}\nAuthorities: ${params.authorities}\n\nCounsel's Submission (${params.side}):\n${params.submission}`,
    temperature: 0.3,
  });

  const hasAuthority = /(article|section|puttaswamy|mehta|maneka|rylands|kesavananda|scc|air)/i.test(
    params.submission
  );
  const wordCount = params.submission.trim().split(/\s+/).filter(Boolean).length;

  if (llmReply) {
    const scoreMatch = llmReply.match(/(\d+(?:\.\d+)?)\s*\/\s*10/);
    const score = scoreMatch ? Math.min(10, parseFloat(scoreMatch[1])) : hasAuthority ? 8.4 : 6.8;
    return { judgeReply: llmReply, score };
  }

  const score = Math.min(9.5, Math.round(((hasAuthority ? 7.6 : 5.8) + Math.min(1.5, wordCount / 80)) * 10) / 10);
  const judgeReply =
    params.side === "PETITIONER"
      ? `**Bench Observation:**\nCounsel for the Petitioner, ${
          hasAuthority
            ? "the Bench notes your reliance on constitutional and statutory authorities."
            : "your submission needs explicit anchoring in Articles, Sections, or binding Supreme Court precedent."
        }\n\n**Judicial Question from the Bench:**\nAssuming the State establishes a legitimate public-order aim, how do you satisfy the fourth prong of the *Puttaswamy* proportionality test, or distinguish statutory necessity from executive convenience?\n\n**Evaluation:** Reasoning (${hasAuthority ? "Strong" : "Needs Authorities"}) • Structure (Clear) • Responsiveness (Pending Bench Answer)`
      : `**Bench Observation:**\nCounsel for the Respondent, ${
          hasAuthority
            ? "the Bench records your cited authorities."
            : "general policy assertions cannot substitute for statutory authority or binding precedent."
        }\n\n**Judicial Question from the Bench:**\nUnder Indian constitutional and tort jurisprudence, can administrative efficiency or unforeseen circumstances override a non-delegable duty or Fundamental Right without an enacted parent statute?`;

  return { judgeReply, score };
}

export async function reviewLegalDraftWithAI(params: {
  templateTitle: string;
  category: string;
  content: string;
}) {
  const systemPrompt = `You are an Indian Senior Advocate reviewing a law student's legal draft (${params.templateTitle} — ${params.category}).
Provide concise, actionable feedback on: Cause Title/Addressee, Material Facts, Statutory Grounds, Prayer/Relief, and Formal Language.`;

  const llmFeedback = await callLLM({
    systemPrompt,
    userPrompt: params.content,
    temperature: 0.2,
  });

  if (llmFeedback) return llmFeedback;

  const hasFormalStructure =
    /(to,|prayer|grounds|under instructions|whereas|notice|petition|hon'ble)/i.test(params.content);
  const hasCitation = /(section|article|act|cpc|bns|bnss|constitution)/i.test(params.content);

  return hasFormalStructure && hasCitation
    ? "Well-structured Indian legal draft with formal headings and statutory references. Verify party particulars, dates, jurisdiction clause, and advocate verification/signature block."
    : "Strengthen your draft by adding standard Indian pleading elements: proper Cause Title / Addressee, chronological Material Facts, explicit Statutory Grounds, and a specific Prayer / Cure Demand.";
}

export async function generateCaseBriefWithAI(judgment: {
  caseName: string;
  primaryCitation: string;
  court: string;
  judgmentDate: string;
  backgroundFacts: string;
  legalIssues: string;
  ratioDecidendi: string;
  examRelevance: string;
  importance: string;
}) {
  const systemPrompt = `You are an Indian Law Professor. Produce a crisp, student-friendly FIRAC Case Brief for "${judgment.caseName}" (${judgment.primaryCitation}) based strictly on the provided judgment record.`;

  const llmBrief = await callLLM({
    systemPrompt,
    userPrompt: JSON.stringify(judgment),
    temperature: 0.2,
  });

  if (llmBrief) return llmBrief;

  return `STRUCTURED CASE BRIEF — ${judgment.caseName}\n\n• Citation & Court: ${judgment.primaryCitation} (${judgment.court}, ${judgment.judgmentDate})\n• Material Facts: ${judgment.backgroundFacts}\n• Legal Issues: ${judgment.legalIssues}\n• Binding Ratio Decidendi: ${judgment.ratioDecidendi}\n• Examination Significance: ${judgment.examRelevance} — ${judgment.importance}`;
}
