import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { runCurriculumExpansion } from "./seed-units";

const prisma = new PrismaClient();

interface SubjectSeed {
  code: string;
  title: string;
  credits: number;
  isCore?: boolean;
  description: string;
  learningObjectives: string;
  unitTitle: string;
  unitSummary: string;
  chapterTitle: string;
  lessonTitle: string;
  lessonSlug: string;
  simpleNotes: string;
  detailedNotes: string;
  practicalExamples: string;
  keyProvisions: string;
  revisionSummary: string;
  flashcards?: { q: string; a: string }[];
}

async function seedSubjectTree(semesterId: string, sub: SubjectSeed) {
  const existing = await prisma.subject.findFirst({
    where: { semesterId, code: sub.code },
  });
  if (existing) return existing;

  const subject = await prisma.subject.create({
    data: {
      code: sub.code,
      title: sub.title,
      credits: sub.credits,
      isCore: sub.isCore ?? true,
      description: sub.description,
      learningObjectives: sub.learningObjectives,
      semesterId,
      isPublished: true,
    },
  });

  const unit = await prisma.subjectUnit.create({
    data: {
      unitNumber: 1,
      title: sub.unitTitle,
      summary: sub.unitSummary,
      subjectId: subject.id,
    },
  });

  const chapter = await prisma.chapter.create({
    data: {
      chapterNumber: 1,
      title: sub.chapterTitle,
      unitId: unit.id,
    },
  });

  await prisma.lesson.upsert({
    where: { slug: sub.lessonSlug },
    update: {},
    create: {
      lessonNumber: 1,
      title: sub.lessonTitle,
      slug: sub.lessonSlug,
      estimatedMins: 25,
      chapterId: chapter.id,
      simpleNotes: sub.simpleNotes,
      detailedNotes: sub.detailedNotes,
      practicalExamples: sub.practicalExamples,
      keyProvisions: sub.keyProvisions,
      revisionSummary: sub.revisionSummary,
      flashcardsJson: sub.flashcards ? JSON.stringify(sub.flashcards) : null,
      isPublished: true,
    },
  });

  return subject;
}

async function main() {
  console.log("Seeding NyayaSetu production curriculum...");

  // 1. Roles & Permissions
  const studentRole = await prisma.role.upsert({
    where: { name: "STUDENT" },
    update: {},
    create: {
      name: "STUDENT",
      description: "Enrolled law student with access to learning, AI tutor, exams, and planner",
    },
  });

  const facultyRole = await prisma.role.upsert({
    where: { name: "FACULTY" },
    update: {},
    create: {
      name: "FACULTY",
      description: "Faculty member with access to assigned subjects, question banks, and evaluation review",
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "Platform administrator with full curriculum, user, and verification control",
    },
  });

  const permCodes = [
    { code: "curriculum:read", description: "Read academic curriculum" },
    { code: "curriculum:write", description: "Create and edit universities, subjects, lessons" },
    { code: "exam:take", description: "Attempt practice tests and mock exams" },
    { code: "exam:manage", description: "Create and manage question banks and exams" },
    { code: "community:moderate", description: "Moderate student community posts" },
    { code: "admin:access", description: "Access admin portal and analytics" },
  ];
  for (const p of permCodes) {
    await prisma.permission.upsert({ where: { code: p.code }, update: {}, create: p });
  }

  // 2. Legal Sources
  const coiSource = await prisma.legalSource.create({
    data: {
      title: "The Constitution of India (Official Text)",
      issuingAuthority: "Legislative Department, Ministry of Law and Justice, Government of India",
      sourceUrl: "https://legislative.gov.in/constitution-of-india/",
      publicationDate: "1950-01-26",
      lastVerifiedDate: "2026-02-01",
      jurisdiction: "India",
      reviewStatus: "VERIFIED",
    },
  });

  const bnsSource = await prisma.legalSource.create({
    data: {
      title: "Bharatiya Nyaya Sanhita, BNSS & BSA (2023 Acts)",
      issuingAuthority: "Parliament of India / India Code",
      sourceUrl: "https://www.indiacode.nic.in/",
      publicationDate: "2023-12-25",
      lastVerifiedDate: "2026-02-01",
      jurisdiction: "India",
      reviewStatus: "VERIFIED",
    },
  });

  const sciSource = await prisma.legalSource.create({
    data: {
      title: "Supreme Court of India — Official Judgments Portal",
      issuingAuthority: "Supreme Court of India",
      sourceUrl: "https://main.sci.gov.in/judgments",
      publicationDate: "2026-01-01",
      lastVerifiedDate: "2026-02-01",
      jurisdiction: "India",
      reviewStatus: "VERIFIED",
    },
  });

  // 3. Verified Statutes & Provisions
  const coiStatute = await prisma.statute.upsert({
    where: { shortCode: "COI" },
    update: {},
    create: {
      name: "The Constitution of India",
      shortCode: "COI",
      year: 1950,
      status: "IN_FORCE",
      jurisdiction: "India",
      summary: "Supreme law of India establishing fundamental rights, directive principles, and federal judicial structure.",
      legalSourceId: coiSource.id,
    },
  });

  const coiProvisions = [
    {
      sectionNumber: "Article 14",
      title: "Equality before law",
      officialText: "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.",
      simpleExplanation: "Every person in India is subject to the same ordinary laws, and equals must be treated equally without arbitrary discrimination.",
    },
    {
      sectionNumber: "Article 19",
      title: "Protection of certain rights regarding freedom of speech, etc.",
      officialText: "All citizens shall have the right (a) to freedom of speech and expression; (b) to assemble peaceably; (c) to form associations; (d) to move freely; (e) to reside and settle; (g) to practise any profession.",
      simpleExplanation: "Guarantees six core freedoms to Indian citizens, subject only to reasonable restrictions under Articles 19(2)–(6).",
    },
    {
      sectionNumber: "Article 21",
      title: "Protection of life and personal liberty",
      officialText: "No person shall be deprived of his life or personal liberty except according to procedure established by law.",
      simpleExplanation: "The State cannot deprive anyone of life or liberty unless it follows a fair, just, and reasonable legal procedure (Maneka Gandhi).",
    },
    {
      sectionNumber: "Article 32",
      title: "Remedies for enforcement of rights conferred by Part III",
      officialText: "The right to move the Supreme Court by appropriate proceedings for the enforcement of the rights conferred by this Part is guaranteed.",
      simpleExplanation: "Empowers citizens to directly approach the Supreme Court for writs (Habeas Corpus, Mandamus, Prohibition, Quo Warranto, Certiorari).",
    },
  ];
  for (const cp of coiProvisions) {
    await prisma.statutoryProvision.upsert({
      where: { statuteId_sectionNumber: { statuteId: coiStatute.id, sectionNumber: cp.sectionNumber } },
      update: {},
      create: { ...cp, statuteId: coiStatute.id },
    });
  }

  const bnsStatute = await prisma.statute.upsert({
    where: { shortCode: "BNS" },
    update: {},
    create: {
      name: "Bharatiya Nyaya Sanhita, 2023",
      shortCode: "BNS",
      year: 2023,
      status: "IN_FORCE",
      replacesCode: "IPC (1860)",
      jurisdiction: "India",
      summary: "Substantive criminal law of India effective 1 July 2024, replacing the Indian Penal Code, 1860 (which still governs pre-1 July 2024 offences).",
      legalSourceId: bnsSource.id,
    },
  });

  await prisma.statutoryProvision.upsert({
    where: { statuteId_sectionNumber: { statuteId: bnsStatute.id, sectionNumber: "Section 103" } },
    update: {},
    create: {
      statuteId: bnsStatute.id,
      sectionNumber: "Section 103",
      title: "Punishment for murder",
      officialText: "(1) Whoever commits murder shall be punished with death or imprisonment for life, and shall also be liable to fine.",
      simpleExplanation: "Prescribes punishment for murder under BNS 2023, with sub-section (2) addressing mob lynching.",
      correspondingOld: "IPC Section 302 (applicable to pre-1 July 2024 offences)",
    },
  });

  const bnssStatute = await prisma.statute.upsert({
    where: { shortCode: "BNSS" },
    update: {},
    create: {
      name: "Bharatiya Nagarik Suraksha Sanhita, 2023",
      shortCode: "BNSS",
      year: 2023,
      status: "IN_FORCE",
      replacesCode: "CrPC (1973)",
      jurisdiction: "India",
      summary: "Procedural criminal law of India effective 1 July 2024, replacing CrPC 1973, introducing Zero FIR, e-FIR, audio-video search recording, and mandatory forensics.",
      legalSourceId: bnsSource.id,
    },
  });

  await prisma.statutoryProvision.upsert({
    where: { statuteId_sectionNumber: { statuteId: bnssStatute.id, sectionNumber: "Section 173" } },
    update: {},
    create: {
      statuteId: bnssStatute.id,
      sectionNumber: "Section 173",
      title: "Information in cognizable cases (FIR & e-FIR)",
      officialText: "Every information relating to the commission of a cognizable offence, irrespective of the area where the offence is committed, may be given orally or by electronic communication.",
      simpleExplanation: "Provides statutory backing for Zero FIR (anywhere in India) and electronic FIRs (e-FIR).",
      correspondingOld: "CrPC Section 154",
    },
  });

  const bsaStatute = await prisma.statute.upsert({
    where: { shortCode: "BSA" },
    update: {},
    create: {
      name: "Bharatiya Sakshya Adhiniyam, 2023",
      shortCode: "BSA",
      year: 2023,
      status: "IN_FORCE",
      replacesCode: "Indian Evidence Act (1872)",
      jurisdiction: "India",
      summary: "Law of evidence in India effective 1 July 2024, replacing the Indian Evidence Act, 1872, elevating electronic and digital records to primary evidence.",
      legalSourceId: bnsSource.id,
    },
  });

  await prisma.statutoryProvision.upsert({
    where: { statuteId_sectionNumber: { statuteId: bsaStatute.id, sectionNumber: "Section 63" } },
    update: {},
    create: {
      statuteId: bsaStatute.id,
      sectionNumber: "Section 63",
      title: "Admissibility of electronic records",
      officialText: "Any information contained in an electronic record which is printed on paper, stored, recorded or copied in optical or magnetic media or semiconductor memory shall be deemed to be a document.",
      simpleExplanation: "Governs admissibility of electronic evidence with a mandatory hash-verified certificate in the Schedule.",
      correspondingOld: "Indian Evidence Act Section 65B",
    },
  });

  const icaStatute = await prisma.statute.upsert({
    where: { shortCode: "ICA" },
    update: {},
    create: {
      name: "The Indian Contract Act, 1872",
      shortCode: "ICA",
      year: 1872,
      status: "IN_FORCE",
      jurisdiction: "India",
      summary: "Governs formation, performance, breach, indemnity, guarantee, bailment, pledge, and agency in India.",
    },
  });

  await prisma.statutoryProvision.upsert({
    where: { statuteId_sectionNumber: { statuteId: icaStatute.id, sectionNumber: "Section 10" } },
    update: {},
    create: {
      statuteId: icaStatute.id,
      sectionNumber: "Section 10",
      title: "What agreements are contracts",
      officialText: "All agreements are contracts if they are made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object, and are not hereby expressly declared to be void.",
      simpleExplanation: "Lists the five essential pillars required for an agreement to become a legally enforceable contract.",
    },
  });

  // 4. Law Programmes
  const ballb = await prisma.lawProgramme.upsert({
    where: { code: "BALLB" },
    update: {},
    create: {
      name: "BA LL.B. (Hons. / Integrated)",
      code: "BALLB",
      durationYears: 5,
      totalSemesters: 10,
      description: "Five-year integrated undergraduate degree combining Humanities/Social Sciences with core and elective Legal Studies.",
    },
  });
  const bballb = await prisma.lawProgramme.upsert({
    where: { code: "BBALLB" },
    update: {},
    create: {
      name: "BBA LL.B. (Hons. / Integrated)",
      code: "BBALLB",
      durationYears: 5,
      totalSemesters: 10,
      description: "Five-year integrated degree combining Business Administration, Management, and Corporate & Core Law.",
    },
  });
  await prisma.lawProgramme.upsert({
    where: { code: "BCOMLLB" },
    update: {},
    create: {
      name: "B.Com LL.B.",
      code: "BCOMLLB",
      durationYears: 5,
      totalSemesters: 10,
      description: "Five-year integrated programme uniting Commerce, Accounting, Taxation, and Legal Studies.",
    },
  });
  await prisma.lawProgramme.upsert({
    where: { code: "BSCLLB" },
    update: {},
    create: {
      name: "B.Sc LL.B.",
      code: "BSCLLB",
      durationYears: 5,
      totalSemesters: 10,
      description: "Five-year integrated programme combining Science, Technology/Forensics, and Law.",
    },
  });
  const llb3 = await prisma.lawProgramme.upsert({
    where: { code: "LLB3" },
    update: {},
    create: {
      name: "LL.B. (3-Year Graduate Entry)",
      code: "LLB3",
      durationYears: 3,
      totalSemesters: 6,
      description: "Three-year professional law degree for graduates from any recognised discipline.",
    },
  });

  // 5. Universities
  const nlsiu = await prisma.university.upsert({
    where: { name: "National Law School of India University (NLSIU)" },
    update: {},
    create: {
      name: "National Law School of India University (NLSIU)",
      shortName: "NLSIU Bengaluru",
      state: "Karnataka",
      type: "National Law University",
      websiteUrl: "https://www.nls.ac.in",
      isVerified: true,
    },
  });

  const duLaw = await prisma.university.upsert({
    where: { name: "Faculty of Law, University of Delhi" },
    update: {},
    create: {
      name: "Faculty of Law, University of Delhi",
      shortName: "DU Faculty of Law",
      state: "Delhi",
      type: "Central University",
      websiteUrl: "https://lawfaculty.du.ac.in",
      isVerified: true,
    },
  });

  const osmania = await prisma.university.upsert({
    where: { name: "Osmania University, Hyderabad" },
    update: {},
    create: {
      name: "Osmania University, Hyderabad",
      shortName: "Osmania University",
      state: "Telangana",
      type: "State University",
      websiteUrl: "https://www.osmania.ac.in",
      isVerified: true,
    },
  });

  const symbiosis = await prisma.university.upsert({
    where: { name: "Symbiosis Law School, Pune" },
    update: {},
    create: {
      name: "Symbiosis Law School, Pune",
      shortName: "SLS Pune",
      state: "Maharashtra",
      type: "Deemed University",
      websiteUrl: "https://www.symlaw.ac.in",
      isVerified: true,
    },
  });

  // 6. Academic Regulations (Full 5-Year BA LL.B. 10 Semesters + 3-Year LL.B. 6 Semesters)
  const regBallb = await prisma.academicRegulation.upsert({
    where: {
      universityId_programmeId_title: {
        universityId: nlsiu.id,
        programmeId: ballb.id,
        title: "2024-26 BCI Aligned BA LL.B. (Hons.) Curriculum",
      },
    },
    update: {},
    create: {
      title: "2024-26 BCI Aligned BA LL.B. (Hons.) Curriculum",
      effectiveFrom: "2024",
      universityId: nlsiu.id,
      programmeId: ballb.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  const regDuLlb = await prisma.academicRegulation.upsert({
    where: {
      universityId_programmeId_title: {
        universityId: duLaw.id,
        programmeId: llb3.id,
        title: "2024-26 Revised 3-Year LL.B. Curriculum (BNS/BNSS/BSA)",
      },
    },
    update: {},
    create: {
      title: "2024-26 Revised 3-Year LL.B. Curriculum (BNS/BNSS/BSA)",
      effectiveFrom: "2024",
      universityId: duLaw.id,
      programmeId: llb3.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  await prisma.academicRegulation.upsert({
    where: {
      universityId_programmeId_title: {
        universityId: osmania.id,
        programmeId: ballb.id,
        title: "2024-26 CBCS BA LL.B. Regulation",
      },
    },
    update: {},
    create: {
      title: "2024-26 CBCS BA LL.B. Regulation",
      effectiveFrom: "2024",
      universityId: osmania.id,
      programmeId: ballb.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  await prisma.academicRegulation.upsert({
    where: {
      universityId_programmeId_title: {
        universityId: symbiosis.id,
        programmeId: bballb.id,
        title: "2024-26 Integrated BBA LL.B. Regulation",
      },
    },
    update: {},
    create: {
      title: "2024-26 Integrated BBA LL.B. Regulation",
      effectiveFrom: "2024",
      universityId: symbiosis.id,
      programmeId: bballb.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  // Create 5 Years & 10 Semesters for BA LL.B.
  const yearLabels = ["First Year", "Second Year", "Third Year", "Fourth Year", "Fifth Year"];
  const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const baSemesters: Record<number, string> = {};

  for (let y = 1; y <= 5; y++) {
    const yr = await prisma.academicYear.upsert({
      where: { regulationId_yearNumber: { regulationId: regBallb.id, yearNumber: y } },
      update: {},
      create: { yearNumber: y, label: yearLabels[y - 1], regulationId: regBallb.id },
    });
    for (const sOffset of [0, 1]) {
      const semNum = (y - 1) * 2 + 1 + sOffset;
      const sem = await prisma.semester.upsert({
        where: { academicYearId_semesterNumber: { academicYearId: yr.id, semesterNumber: semNum } },
        update: {},
        create: {
          semesterNumber: semNum,
          label: `Semester ${roman[semNum - 1]}`,
          academicYearId: yr.id,
        },
      });
      baSemesters[semNum] = sem.id;
    }
  }

  // Create 3 Years & 6 Semesters for 3-Year LL.B.
  const llb3Semesters: Record<number, string> = {};
  for (let y = 1; y <= 3; y++) {
    const yr = await prisma.academicYear.upsert({
      where: { regulationId_yearNumber: { regulationId: regDuLlb.id, yearNumber: y } },
      update: {},
      create: { yearNumber: y, label: yearLabels[y - 1], regulationId: regDuLlb.id },
    });
    for (const sOffset of [0, 1]) {
      const semNum = (y - 1) * 2 + 1 + sOffset;
      const sem = await prisma.semester.upsert({
        where: { academicYearId_semesterNumber: { academicYearId: yr.id, semesterNumber: semNum } },
        update: {},
        create: {
          semesterNumber: semNum,
          label: `Term ${roman[semNum - 1]} (Semester ${roman[semNum - 1]})`,
          academicYearId: yr.id,
        },
      });
      llb3Semesters[semNum] = sem.id;
    }
  }

  // 7. Complete 10-Semester BA LL.B. Subjects & Lessons
  const fullCurriculum: { sem: number; subjects: SubjectSeed[] }[] = [
    {
      sem: 1,
      subjects: [
        {
          code: "LAW-101",
          title: "Law of Torts & Consumer Protection",
          credits: 4,
          description: "Civil wrongs, injuria sine damno, negligence, strict and absolute liability, defamation, and remedies under the Consumer Protection Act, 2019.",
          learningObjectives: "Distinguish tort from crime and contract, and apply Absolute Liability under M.C. Mehta.",
          unitTitle: "Unit I: Nature of Tortious Liability & Absolute Liability",
          unitSummary: "Foundational maxims, Rylands v. Fletcher, and M.C. Mehta doctrine.",
          chapterTitle: "Core Principles of Tort Law",
          lessonTitle: "Injuria Sine Damno vs Damnum Sine Injuria & Absolute Liability",
          lessonSlug: "what-is-a-tort-injuria-sine-damno",
          simpleNotes: "A tort is a civil wrong remedied by unliquidated damages. Law protects legal rights—not every financial loss. Injuria Sine Damno (violation of a legal right without financial loss) is actionable (Ashby v. White; Bhim Singh), whereas Damnum Sine Injuria (loss without legal injury, such as lawful competition) is not.",
          detailedNotes: "1. Injuria Sine Damno: Infringement of an absolute private right without pecuniary loss (Ashby v. White, 1703; Bhim Singh v. State of J&K, 1985).\n2. Damnum Sine Injuria: Actual damage without infringement of legal right (Gloucester Grammar School Case, 1410).\n3. Absolute Liability (M.C. Mehta v. UOI, 1987): Hazardous enterprises owe an absolute, non-delegable duty without any Rylands v. Fletcher exceptions.",
          practicalExamples: "Opening a competing café across the street is Damnum Sine Injuria. A hazardous chemical leak injuring nearby residents triggers Absolute Liability.",
          keyProvisions: "Consumer Protection Act, 2019; Article 21 & Article 32 Constitution of India.",
          revisionSummary: "• Injuria Sine Damno = Actionable.\n• Damnum Sine Injuria = Not actionable.\n• M.C. Mehta = Absolute Liability with zero exceptions.",
          flashcards: [
            { q: "What does Injuria Sine Damno mean?", a: "Violation of a legal right without actual pecuniary damage—actionable per se." },
            { q: "Are Rylands v. Fletcher defences available in M.C. Mehta Absolute Liability?", a: "No. Absolute liability admits no exceptions." },
          ],
        },
        {
          code: "LAW-102",
          title: "Law of Contract – I (General Principles)",
          credits: 4,
          description: "Offer, acceptance, consideration, capacity to contract, free consent, void agreements, and damages under the Indian Contract Act, 1872.",
          learningObjectives: "Analyse contract formation and compute damages under Sections 73–75.",
          unitTitle: "Unit I: Formation, Consideration & Capacity",
          unitSummary: "Sections 2 to 25 of the Indian Contract Act, 1872.",
          chapterTitle: "Agreement vs Contract & Minor's Agreements",
          lessonTitle: "Essential Elements of Contract & Mohori Bibee Doctrine",
          lessonSlug: "agreement-vs-contract-mohori-bibee",
          simpleNotes: "Every contract is an agreement enforceable by law (Section 2(h)). Domestic arrangements lack legal intention (Balfour v. Balfour). Under Section 11, a minor's agreement is completely void ab initio (Mohori Bibee v. Dharmodas Ghose, 1903).",
          detailedNotes: "Section 10 requires free consent, competent parties, lawful consideration, and lawful object. In Mohori Bibee (1903), the Privy Council held that a minor is incompetent to contract and hence Sections 64 and 65 do not apply.",
          practicalExamples: "A 17-year-old mortgaging property for a loan cannot be sued for specific performance or contract enforcement.",
          keyProvisions: "Sections 2(e), 2(h), 10, 11, 25, 68, and 73 of the Indian Contract Act, 1872.",
          revisionSummary: "• Contract = Agreement + Enforceability (Sec 2(h)).\n• Minor's Agreement = Void ab initio.",
        },
        {
          code: "ENG-103",
          title: "English & Legal Language",
          credits: 4,
          description: "Legal vocabulary, Latin maxims, comprehension of judicial opinions, précis writing, and legal essay composition.",
          learningObjectives: "Master essential legal maxims and structured legal writing.",
          unitTitle: "Unit I: Legal Maxims & Comprehension",
          unitSummary: "Common law maxims and statutory drafting style.",
          chapterTitle: "Foundational Legal Maxims",
          lessonTitle: "Essential Latin Maxims in Indian Courts",
          lessonSlug: "essential-latin-maxims-indian-courts",
          simpleNotes: "Indian courts frequently use concise Latin phrases such as Audi Alteram Partem (hear the other side), Nemo Judex in Causa Sua (no one should be a judge in their own cause), and Ubi Jus Ibi Remedium (where there is a right, there is a remedy).",
          detailedNotes: "Understanding Latin maxims unlocks constitutional, administrative, and tortious jurisprudence. Audi Alteram Partem forms the core of Natural Justice alongside the rule against bias.",
          practicalExamples: "Before cancelling a student's admission, a university must give notice and an opportunity of hearing (Audi Alteram Partem).",
          keyProvisions: "Principles of Natural Justice; Article 14 Constitution of India.",
          revisionSummary: "Audi Alteram Partem = Fair hearing. Nemo Judex = Rule against bias.",
        },
      ],
    },
    {
      sem: 2,
      subjects: [
        {
          code: "LAW-201",
          title: "Constitutional Law – I (Fundamental Rights)",
          credits: 5,
          description: "Preamble, State (Art. 12), Judicial Review (Art. 13), Equality (Arts. 14–18), Freedoms (Art. 19), Life & Liberty (Art. 21), and Writs (Art. 32).",
          learningObjectives: "Interpret Part III rights using landmark Supreme Court doctrines.",
          unitTitle: "Unit I: Right to Equality & Personal Liberty",
          unitSummary: "Articles 14, 19, and 21 — The Golden Triangle.",
          chapterTitle: "Article 14 & Article 21 Jurisprudence",
          lessonTitle: "Article 14 Reasonable Classification & Article 21 Golden Triangle",
          lessonSlug: "article-21-maneka-gandhi-puttaswamy",
          simpleNotes: "Article 14 forbids arbitrary discrimination. Article 21 guarantees that life and personal liberty can only be restricted by a fair, just, and reasonable procedure (Maneka Gandhi, 1978), and includes the Fundamental Right to Privacy (Puttaswamy, 2017).",
          detailedNotes: "1. Anwar Ali Sarkar (1952): Intelligible Differentia + Rational Nexus.\n2. E.P. Royappa (1974): Arbitrariness is the sworn enemy of equality.\n3. Maneka Gandhi (1978): Overruled A.K. Gopalan; linked Arts. 14, 19, and 21.\n4. Puttaswamy (2017): 9-judge bench affirmed Privacy + 4-part Proportionality Test.",
          practicalExamples: "Impounding a passport without reasons or hearing violates Article 21.",
          keyProvisions: "Articles 12, 13, 14, 19, 21, and 32 of the Constitution of India.",
          revisionSummary: "Golden Triangle = Arts. 14 + 19 + 21. Puttaswamy = Privacy + Proportionality.",
        },
        {
          code: "LAW-202",
          title: "Law of Contract – II (Special Contracts)",
          credits: 4,
          description: "Indemnity, Guarantee, Bailment, Pledge, Agency (ICA 1872), Sale of Goods Act, 1930, and Indian Partnership Act, 1932.",
          learningObjectives: "Distinguish indemnity from guarantee and analyse agency authority.",
          unitTitle: "Unit I: Indemnity, Guarantee & Bailment",
          unitSummary: "Sections 124 to 181 of the Indian Contract Act, 1872.",
          chapterTitle: "Indemnity vs Guarantee",
          lessonTitle: "Contracts of Indemnity & Continuing Guarantee",
          lessonSlug: "contracts-of-indemnity-and-guarantee",
          simpleNotes: "Indemnity (Sec. 124) has two parties where one promises to save the other from loss. Guarantee (Sec. 126) has three parties (Surety, Principal Debtor, Creditor) where the surety's liability is secondary and co-extensive with the debtor (Sec. 128).",
          detailedNotes: "Under Section 128, the liability of the surety is co-extensive with that of the principal debtor unless otherwise provided by contract. Variance in terms without surety's consent discharges the surety (Section 133).",
          practicalExamples: "An insurance policy (other than life) is an indemnity contract; a bank loan guarantor executes a contract of guarantee.",
          keyProvisions: "Sections 124, 126, 128, 133, 148, and 182 of the Indian Contract Act, 1872.",
          revisionSummary: "Indemnity = 2 parties, primary liability. Guarantee = 3 parties, secondary co-extensive liability.",
        },
        {
          code: "LAW-203",
          title: "Jurisprudence & Legal Method",
          credits: 4,
          description: "Schools of jurisprudence (Natural, Analytical, Historical, Sociological), Hohfeldian jural relations, possession, ownership, and precedent.",
          learningObjectives: "Critically compare Austin, Hart, Kelsen, and Dworkin.",
          unitTitle: "Unit I: Schools of Jurisprudence",
          unitSummary: "Analytical positivism vs Natural Law.",
          chapterTitle: "Austin, Hart & Kelsen",
          lessonTitle: "Legal Positivism: Austin's Command Theory vs Hart's Rules",
          lessonSlug: "legal-positivism-austin-vs-hart",
          simpleNotes: "John Austin defined law as the 'command of the sovereign backed by sanction'. H.L.A. Hart refined this by explaining law as a union of Primary Rules (obligations) and Secondary Rules (recognition, change, adjudication).",
          detailedNotes: "Hart's Rule of Recognition solves Austin's inability to explain constitutional continuity and power-conferring rules. In India, the Constitution acts as the ultimate Rule of Recognition.",
          practicalExamples: "Contract law confers power on private individuals to create binding obligations—something Austin's command theory struggles to explain.",
          keyProvisions: "Article 141 of the Constitution of India (Binding Precedent).",
          revisionSummary: "Austin = Command + Sovereign + Sanction. Hart = Primary + Secondary Rules.",
        },
      ],
    },
    {
      sem: 3,
      subjects: [
        {
          code: "LAW-301",
          title: "Criminal Law – I (Bharatiya Nyaya Sanhita, 2023)",
          credits: 4,
          description: "Actus reus, mens rea, punishments including community service, general exceptions, and offences against human body under BNS 2023 (with IPC mapping).",
          learningObjectives: "Apply BNS 2023 provisions accurately while distinguishing historical IPC 1860.",
          unitTitle: "Unit I: Transition from IPC 1860 to BNS 2023",
          unitSummary: "Savings clause, new offences, and culpable homicide vs murder.",
          chapterTitle: "Core Principles of Criminal Liability under BNS 2023",
          lessonTitle: "IPC 1860 vs BNS 2023: Key Transitions & Section 103",
          lessonSlug: "ipc-1860-vs-bns-2023-transition",
          simpleNotes: "Effective 1 July 2024, BNS 2023 replaced IPC 1860. Pre-1 July 2024 offences continue under IPC 1860 (Section 358 BNS). BNS introduces Community Service (Sec. 4(f)) and Organised Crime (Sec. 111).",
          detailedNotes: "Section 100–103 of BNS govern culpable homicide and murder (formerly IPC 299–302). Article 20(1) prohibits retrospective application of new criminal penalties.",
          practicalExamples: "An offence committed in August 2024 is charged under BNS Section 103, whereas a May 2024 offence remains under IPC Section 302.",
          keyProvisions: "Sections 4, 100, 101, 103, 111, and 358 of BNS 2023; Article 20(1) Constitution.",
          revisionSummary: "Effective 1 July 2024. Pre-July 2024 = IPC. Post-July 2024 = BNS.",
        },
        {
          code: "LAW-302",
          title: "Constitutional Law – II (Federalism & Organs of State)",
          credits: 4,
          description: "Union & State Executives, Parliament, Supreme Court & High Courts, Legislative Relations (7th Schedule), Emergency, and Amendment (Art. 368).",
          learningObjectives: "Apply Basic Structure Doctrine and Centre-State legislative lists.",
          unitTitle: "Unit I: Basic Structure & Federalism",
          unitSummary: "Article 368, Seventh Schedule, and Article 356.",
          chapterTitle: "Amending Power & Basic Structure",
          lessonTitle: "Kesavananda Bharati & S.R. Bommai: Basic Structure & Federalism",
          lessonSlug: "kesavananda-bharati-basic-structure",
          simpleNotes: "Parliament can amend the Constitution under Article 368, but cannot destroy its Basic Structure (Kesavananda Bharati, 1973). Secularism and Federalism are part of the Basic Structure (S.R. Bommai, 1994).",
          detailedNotes: "A 13-judge bench in Kesavananda Bharati (7:6) balanced parliamentary constituent power with constitutional supremacy. S.R. Bommai subjected Presidential Proclamations under Art. 356 to judicial review.",
          practicalExamples: "Any constitutional amendment attempting to abolish judicial review under Articles 32/226 would be struck down as violating the Basic Structure.",
          keyProvisions: "Articles 245, 246, 352, 356, 368, and Seventh Schedule of the Constitution.",
          revisionSummary: "Kesavananda Bharati (1973) = Basic Structure limit on Art. 368.",
        },
        {
          code: "LAW-303",
          title: "Family Law – I (Hindu Law)",
          credits: 4,
          description: "Hindu Marriage Act 1955, Hindu Succession Act 1956 (2005 Coparcenary Amendment), Adoption & Maintenance, and Guardianship.",
          learningObjectives: "Analyse valid marriage, divorce grounds, and daughters' coparcenary rights.",
          unitTitle: "Unit I: Marriage, Divorce & Coparcenary",
          unitSummary: "Hindu Marriage Act 1955 and Vineeta Sharma v. Rakesh Sharma (2020).",
          chapterTitle: "Daughters as Coparceners",
          lessonTitle: "Coparcenary Rights of Daughters (Section 6 HSA & Vineeta Sharma)",
          lessonSlug: "hindu-law-coparcenary-vineeta-sharma",
          simpleNotes: "After the 2005 Amendment to Section 6 of the Hindu Succession Act, a daughter is a coparcener by birth in the exact same manner as a son—even if her father passed away before 9 September 2005 (Vineeta Sharma, 2020).",
          detailedNotes: "In Vineeta Sharma v. Rakesh Sharma (2020) 9 SCC 1, a 3-judge Supreme Court bench settled conflicting precedent, holding that coparcenary is conferred by birth and does not depend on the father being alive in 2005.",
          practicalExamples: "A daughter born in 1980 can claim equal coparcenary partition share in ancestral joint-family property.",
          keyProvisions: "Section 6 of the Hindu Succession Act, 1956 (as amended in 2005); Sections 5, 13 HMA 1955.",
          revisionSummary: "Vineeta Sharma (2020) = Daughter is coparcener by birth regardless of father's date of death.",
        },
      ],
    },
    {
      sem: 4,
      subjects: [
        {
          code: "LAW-401",
          title: "Criminal Law – II (Bharatiya Nagarik Suraksha Sanhita, 2023)",
          credits: 4,
          description: "Criminal courts, arrest safeguards, FIR/e-FIR, investigation, bail, charge, trial procedures, and appeals under BNSS 2023 (with CrPC 1973 comparison).",
          learningObjectives: "Map investigation, bail, and trial timelines under BNSS 2023.",
          unitTitle: "Unit I: Arrest, FIR & Investigation under BNSS 2023",
          unitSummary: "Section 173 e-FIR, Zero FIR, and Arnesh Kumar / Section 35 BNSS arrest rules.",
          chapterTitle: "Pre-Trial Criminal Procedure",
          lessonTitle: "Zero FIR, e-FIR & Arrest Safeguards under BNSS 2023",
          lessonSlug: "bnss-2023-fir-and-arrest-safeguards",
          simpleNotes: "BNSS Section 173 mandates registration of Zero FIR regardless of jurisdiction and allows e-FIRs (to be signed within 3 days). Section 35 BNSS codifies strict arrest necessity checks for offences punishable up to 7 years.",
          detailedNotes: "BNSS replaces CrPC 1973 for post-1 July 2024 proceedings, adding mandatory audio-video recording of search and seizure (Sec. 105) and forensic inspection for offences punishable with 7+ years (Sec. 176(3)).",
          practicalExamples: "A theft occurring during train travel can be reported via Zero FIR at the destination station under Sec. 173 BNSS.",
          keyProvisions: "Sections 35, 105, 173, 176, 480–483 of BNSS 2023; Arnesh Kumar v. State of Bihar (2014).",
          revisionSummary: "BNSS Sec. 173 = Zero FIR & e-FIR. Sec. 105 = Video search recording.",
        },
        {
          code: "LAW-402",
          title: "Property Law (Transfer of Property Act, 1882)",
          credits: 4,
          description: "Transfer inter vivos, rule against perpetuity, vested vs contingent interest, sale, mortgage, lease, exchange, and gift.",
          learningObjectives: "Distinguish sale, mortgage, lease, and licence under TPA 1882.",
          unitTitle: "Unit I: General Principles of Transfer & Mortgages",
          unitSummary: "Sections 5–53A and Mortgages (Section 58).",
          chapterTitle: "Doctrine of Part Performance & Lis Pendens",
          lessonTitle: "Lis Pendens (Sec. 52) & Part Performance (Sec. 53A)",
          lessonSlug: "tpa-lis-pendens-part-performance",
          simpleNotes: "Under Section 52 (Lis Pendens), property subject to a pending court suit cannot be transferred to defeat the outcome of the suit. Section 53A protects a transferee who takes possession under an unregistered written contract and performs their part.",
          detailedNotes: "Section 52 rests on public policy (Bellamy v. Sabine) that litigation should not be rendered infructuous by pendente lite transfers.",
          practicalExamples: "If A sells disputed land to C while B's title suit against A is pending, C is bound by the court's final decree.",
          keyProvisions: "Sections 5, 14, 52, 53A, 54, 58, and 105 of the Transfer of Property Act, 1882.",
          revisionSummary: "Sec. 52 = Lis Pendens. Sec. 53A = Shield of Part Performance.",
        },
        {
          code: "LAW-403",
          title: "Company Law (Companies Act, 2013)",
          credits: 4,
          description: "Corporate personality, lifting the corporate veil, MOA & AOA, prospectus, shares, directors' duties, and oppression & mismanagement.",
          learningObjectives: "Apply Salomon's corporate personality and statutory veil-lifting.",
          unitTitle: "Unit I: Corporate Personality & Governance",
          unitSummary: "Salomon v. Salomon & Co., Directors' Fiduciary Duties (Sec. 166).",
          chapterTitle: "Separate Legal Entity",
          lessonTitle: "Separate Legal Personality & Lifting the Corporate Veil",
          lessonSlug: "company-law-corporate-veil",
          simpleNotes: "A company is a separate legal person distinct from its shareholders (Salomon v. Salomon, 1897). However, courts lift the corporate veil when the company is used for fraud, tax evasion, or enemy character.",
          detailedNotes: "Section 166 of the Companies Act, 2013 codifies directors' duties: act in good faith, exercise due care, and avoid conflicts of interest.",
          practicalExamples: "If a promoter incorporates a shell company solely to evade statutory labour liabilities, courts may pierce the corporate veil.",
          keyProvisions: "Sections 2(20), 9, 166, 241–242 of the Companies Act, 2013.",
          revisionSummary: "Salomon = Separate entity. Fraud/tax evasion = Lifting corporate veil.",
        },
      ],
    },
    {
      sem: 5,
      subjects: [
        {
          code: "LAW-501",
          title: "Law of Evidence (Bharatiya Sakshya Adhiniyam, 2023)",
          credits: 4,
          description: "Relevancy of facts, admissions, confessions, dying declarations, electronic evidence (Sec. 63), burden of proof, and estoppel under BSA 2023.",
          learningObjectives: "Apply BSA 2023 admissibility rules including electronic records.",
          unitTitle: "Unit I: Relevancy & Electronic Evidence under BSA 2023",
          unitSummary: "Res gestae, confessions, and Section 63 BSA.",
          chapterTitle: "Electronic Evidence & Dying Declaration",
          lessonTitle: "BSA Section 63 (Electronic Records) & Confessions",
          lessonSlug: "bsa-2023-electronic-evidence-sec-63",
          simpleNotes: "BSA 2023 replaced the Indian Evidence Act, 1872. Section 63 BSA (replacing Sec. 65B IEA) treats electronic/digital records as documents admissible with a Schedule certificate signed by the device controller and an expert.",
          detailedNotes: "In Arjun Panditrao Khotkar (2020), the Supreme Court held the certificate requirement mandatory when producing secondary electronic evidence.",
          practicalExamples: "CCTV footage or WhatsApp chats submitted in court require a Section 63 BSA certificate.",
          keyProvisions: "Sections 4, 22–24, 26, and 63 of the Bharatiya Sakshya Adhiniyam, 2023.",
          revisionSummary: "BSA Sec. 63 = Electronic Evidence (formerly IEA Sec. 65B).",
        },
        {
          code: "LAW-502",
          title: "Code of Civil Procedure, 1908 & Limitation Act, 1963",
          credits: 4,
          description: "Jurisdiction of civil courts (Sec. 9), res judicata (Sec. 11), pleadings, summons, temporary injunctions (Order 39), execution, and appeals.",
          learningObjectives: "Determine civil court jurisdiction and apply res judicata.",
          unitTitle: "Unit I: Jurisdiction, Res Sub Judice & Res Judicata",
          unitSummary: "Sections 9, 10, 11, and Order 39 CPC.",
          chapterTitle: "Res Judicata & Civil Jurisdiction",
          lessonTitle: "Section 9 Jurisdiction & Section 11 Res Judicata",
          lessonSlug: "cpc-section-9-and-res-judicata",
          simpleNotes: "Under Section 9 CPC, civil courts can try all suits of a civil nature unless expressly or impliedly barred. Section 11 (Res Judicata) prevents parties from re-litigating a matter already finally decided by a competent court.",
          detailedNotes: "Section 11 rests on three maxims: Nemo debet bis vexari pro una et eadem causa, Interest reipublicae ut sit finis litium, and Res judicata pro veritate occipitur.",
          practicalExamples: "If a property title suit between A and B is finally decided on merits, A cannot file a fresh suit on the same issue.",
          keyProvisions: "Sections 9, 10, 11, 15–20, and Order 39 Rules 1–2 CPC, 1908.",
          revisionSummary: "Sec. 9 = Civil jurisdiction. Sec. 10 = Stay of parallel suit. Sec. 11 = Bar on re-litigation.",
        },
        {
          code: "LAW-503",
          title: "Labour & Industrial Law – I",
          credits: 4,
          description: "Industrial Relations Code, 2020, Trade Unions, Industrial Disputes, Strikes, Lockouts, Retrenchment, and Standing Orders.",
          learningObjectives: "Analyse lawful strikes, retrenchment compensation, and industrial adjudication.",
          unitTitle: "Unit I: Industrial Disputes & Retrenchment",
          unitSummary: "Definition of Industry (Bangalore Water Supply) and Retrenchment.",
          chapterTitle: "Concept of Industry & Workman",
          lessonTitle: "Triple Test of Industry & Retrenchment Safeguards",
          lessonSlug: "labour-law-triple-test-industry",
          simpleNotes: "In Bangalore Water Supply (1978), the Supreme Court laid down the 'Triple Test' for an 'industry': systematic activity, cooperation between employer and employee, and production/distribution of goods or services.",
          detailedNotes: "Retrenchment requires prior notice and compensation to protect workers against arbitrary termination.",
          practicalExamples: "A municipal water utility satisfying the triple test falls within industrial dispute protections.",
          keyProvisions: "Industrial Disputes Act, 1947 / Industrial Relations Code, 2020.",
          revisionSummary: "Bangalore Water Supply (1978) = Triple Test of Industry.",
        },
      ],
    },
    {
      sem: 6,
      subjects: [
        {
          code: "LAW-601",
          title: "Intellectual Property Rights (Patents, Copyright & Trademarks)",
          credits: 4,
          description: "Patents Act 1970, Copyright Act 1957, Trade Marks Act 1999, Geographical Indications, and TRIPS compliance.",
          learningObjectives: "Evaluate patentability criteria, fair dealing, and trademark infringement.",
          unitTitle: "Unit I: Patents, Copyright & Trademarks in India",
          unitSummary: "Novelty, Section 3(d) Patents Act, and Fair Dealing.",
          chapterTitle: "Patentability & Evergreening",
          lessonTitle: "Section 3(d) Patents Act (Novartis) & Copyright Fair Dealing",
          lessonSlug: "ipr-novartis-sec-3d-and-copyright",
          simpleNotes: "India's Section 3(d) of the Patents Act prevents 'evergreening'—minor modifications of known drugs cannot be patented without enhanced therapeutic efficacy (Novartis v. Union of India, 2013).",
          detailedNotes: "Copyright protects expression, not ideas (R.G. Anand v. Delux Films, 1978). Section 52 Copyright Act permits fair dealing for research, criticism, and education.",
          practicalExamples: "Photocopying academic extracts for classroom instruction falls within educational fair dealing (DU Photocopy Case).",
          keyProvisions: "Section 3(d) Patents Act, 1970; Section 52 Copyright Act, 1957; Section 29 Trade Marks Act, 1999.",
          revisionSummary: "Novartis (2013) = Anti-evergreening under Sec. 3(d). R.G. Anand = Idea-Expression dichotomy.",
        },
        {
          code: "LAW-602",
          title: "Alternative Dispute Resolution (Arbitration & Mediation)",
          credits: 4,
          description: "Arbitration and Conciliation Act 1996, Mediation Act 2023, Lok Adalats under Legal Services Authorities Act 1987.",
          learningObjectives: "Draft arbitration clauses and analyse Section 34 setting-aside grounds.",
          unitTitle: "Unit I: Domestic Arbitration & Mediation Act, 2023",
          unitSummary: "Kompetenz-Kompetenz (Sec. 16) and Setting Aside Awards (Sec. 34).",
          chapterTitle: "Arbitral Autonomy & Judicial Intervention",
          lessonTitle: "Arbitration Act Sections 8, 11, 16 & 34 Overview",
          lessonSlug: "adr-arbitration-act-core-sections",
          simpleNotes: "Under Section 16 (Kompetenz-Kompetenz), an arbitral tribunal can rule on its own jurisdiction. Courts must refer parties with a valid arbitration agreement to arbitration (Sec. 8), and can set aside awards only on narrow grounds (Sec. 34).",
          detailedNotes: "The Mediation Act, 2023 institutionalises pre-litigation mediation and enforces mediated settlement agreements like court decrees.",
          practicalExamples: "If a commercial contract contains an arbitration clause, a party filing a civil suit will be referred to arbitration under Sec. 8.",
          keyProvisions: "Sections 7, 8, 11, 16, 34 of the Arbitration and Conciliation Act, 1996; Mediation Act, 2023.",
          revisionSummary: "Sec. 16 = Kompetenz-Kompetenz. Sec. 34 = Narrow setting-aside grounds.",
        },
        {
          code: "LAW-603",
          title: "Taxation Law (Direct Tax & GST)",
          credits: 4,
          description: "Income Tax Act 1961 (Heads of Income, Residential Status), Constitutional Taxing Powers (Art. 265), and Goods & Services Tax (GST).",
          learningObjectives: "Distinguish tax evasion from tax planning and understand GST federalism.",
          unitTitle: "Unit I: Constitutional Basis & Income Tax",
          unitSummary: "Article 265, Residential Status, and Five Heads of Income.",
          chapterTitle: "Taxation Principles",
          lessonTitle: "Article 265 & Five Heads of Income",
          lessonSlug: "taxation-article-265-and-heads",
          simpleNotes: "Article 265 states that 'no tax shall be levied or collected except by authority of law'. Income is taxed under five heads: Salary, House Property, Business/Profession, Capital Gains, and Other Sources.",
          detailedNotes: "In Vodafone International Holdings (2012), the Supreme Court distinguished legitimate tax planning from colourable tax evasion.",
          practicalExamples: "An executive notification cannot impose a new tax without legislative backing under Article 265.",
          keyProvisions: "Articles 246A, 265, 279A Constitution of India; Section 14 Income Tax Act, 1961.",
          revisionSummary: "Art. 265 = No tax without authority of law. Art. 279A = GST Council.",
        },
      ],
    },
    {
      sem: 7,
      subjects: [
        {
          code: "LAW-701",
          title: "Drafting, Pleading & Conveyancing",
          credits: 4,
          description: "Civil plaints, written statements, criminal complaints, bail applications, writ petitions (Art. 226/32), legal notices, and sale/lease deeds.",
          learningObjectives: "Draft court-ready pleadings following Order VI CPC.",
          unitTitle: "Unit I: Fundamental Rules of Pleadings",
          unitSummary: "Order VI Rule 2 CPC — Plead material facts, not law or evidence.",
          chapterTitle: "Principles of Pleading",
          lessonTitle: "Order VI CPC & Structure of Civil Plaints and Writs",
          lessonSlug: "drafting-order-6-cpc-rules",
          simpleNotes: "The golden rule of pleading (Order VI Rule 2 CPC) is: state material facts concisely, never state law or evidence. Every pleading must end with a Verification Clause.",
          detailedNotes: "Conveyancing covers non-litigation instruments such as Sale Deeds, Gift Deeds, Mortgages, and Power of Attorney.",
          practicalExamples: "In a suit for breach of contract, plead the date of contract, consideration, and breach—not the legal commentary on Section 73.",
          keyProvisions: "Order VI, Order VII, Order VIII of the Code of Civil Procedure, 1908.",
          revisionSummary: "Plead material facts only (Order VI Rule 2). Verify all pleadings.",
        },
        {
          code: "LAW-702",
          title: "Professional Ethics & Bar-Bench Relations",
          credits: 4,
          description: "Advocates Act 1961, Bar Council of India Rules, Contempt of Courts Act 1971, and duties toward Court, Client, and Opponents.",
          learningObjectives: "Apply BCI disciplinary standards and contempt law.",
          unitTitle: "Unit I: Advocates Act, 1961 & BCI Rules",
          unitSummary: "Seven Lamps of Advocacy and Contempt of Court.",
          chapterTitle: "Duties of an Advocate",
          lessonTitle: "Duties to Court & Client under BCI Rules",
          lessonSlug: "professional-ethics-bci-rules",
          simpleNotes: "An advocate is an officer of the court first. Under BCI Rules, lawyers cannot solicit work or advertise, cannot charge contingent fees, and must maintain strict client confidentiality.",
          detailedNotes: "Section 35 of the Advocates Act empowers State Bar Councils to punish professional or other misconduct.",
          practicalExamples: "An advocate appearing before a judge must disclose binding adverse precedent if known.",
          keyProvisions: "Sections 24, 35, 49 of the Advocates Act, 1961; Contempt of Courts Act, 1971.",
          revisionSummary: "Officer of the Court > Duty to Client > No contingent fees or advertising.",
        },
      ],
    },
    {
      sem: 8,
      subjects: [
        {
          code: "LAW-801",
          title: "Moot Court & Pre-Trial Preparation",
          credits: 4,
          description: "Memorial drafting, issue framing, compendium preparation, oral advocacy, and mock trial examination-in-chief and cross-examination.",
          learningObjectives: "Prepare balanced Petitioner/Respondent memorials and handle Bench questions.",
          unitTitle: "Unit I: Moot Memorials & Oral Advocacy",
          unitSummary: "Statement of Jurisdiction, Issues Raised, Summary of Arguments, and Prayer.",
          chapterTitle: "Advocacy & Bench Management",
          lessonTitle: "Structuring Moot Memorials & Answering Judicial Questions",
          lessonSlug: "moot-court-memorials-and-oral-advocacy",
          simpleNotes: "A moot memorial follows a strict order: Cover Page, Table of Contents, Index of Authorities, Statement of Jurisdiction, Statement of Facts, Issues Raised, Summary of Arguments, Arguments Advanced, and Prayer.",
          detailedNotes: "When a judge interrupts with a question, pause, answer 'Yes/No, Your Lordship' directly, and pivot back to your roadmap.",
          practicalExamples: "Never evade a Bench hypothetical—concede gracefully if needed and distinguish on facts.",
          keyProvisions: "High Court & Supreme Court Rules on Appellate Practice.",
          revisionSummary: "Answer Bench questions directly first, then cite authority.",
        },
        {
          code: "LAW-802",
          title: "Insolvency & Bankruptcy Code, 2016 & Competition Law",
          credits: 4,
          description: "CIRP under IBC 2016, Committee of Creditors, NCLT/NCLAT, anti-competitive agreements (Sec. 3), and abuse of dominance (Sec. 4 Competition Act).",
          learningObjectives: "Understand creditor-in-control resolution under IBC 2016.",
          unitTitle: "Unit I: Corporate Insolvency Resolution Process (CIRP)",
          unitSummary: "Financial vs Operational Creditors and Swiss Ribbons.",
          chapterTitle: "IBC Core Architecture",
          lessonTitle: "CIRP Timeline, Moratorium (Sec. 14) & Waterfall (Sec. 53)",
          lessonSlug: "ibc-2016-cirp-moratorium-waterfall",
          simpleNotes: "Once NCLT admits an insolvency application, a Moratorium (Section 14) freezes all suits and recovery against the corporate debtor while a Resolution Professional manages the company for 180–330 days.",
          detailedNotes: "In Swiss Ribbons v. Union of India (2019), the Supreme Court upheld the constitutional validity of the IBC and the distinction between Financial and Operational Creditors.",
          practicalExamples: "A bank owed ₹1 Crore+ on a defaulted loan can initiate CIRP under Section 7 IBC before the NCLT.",
          keyProvisions: "Sections 7, 9, 14, 29A, 30, and 53 of the Insolvency and Bankruptcy Code, 2016.",
          revisionSummary: "Sec. 14 = Moratorium. Sec. 29A = Disqualification of defaulting promoters.",
        },
      ],
    },
    {
      sem: 9,
      subjects: [
        {
          code: "LAW-901",
          title: "Constitutional Litigation & Writ Practice",
          credits: 4,
          description: "Five constitutional writs, Public Interest Litigation (PIL), locus standi relaxation, Special Leave Petitions (Art. 136), and Review/Curative petitions.",
          learningObjectives: "Draft and argue Article 32/226 writ petitions and Art. 136 SLPs.",
          unitTitle: "Unit I: Writ Jurisdiction & Article 136 SLP",
          unitSummary: "Comparing Art. 32 (Supreme Court) and Art. 226 (High Courts).",
          chapterTitle: "High Court vs Supreme Court Writ Scope",
          lessonTitle: "Article 32 vs Article 226 & Five Prerogative Writs",
          lessonSlug: "constitutional-litigation-art-32-vs-226",
          simpleNotes: "Article 32 only enforces Fundamental Rights and is itself a Fundamental Right. Article 226 before High Courts is wider—it enforces both Fundamental Rights and any other legal right.",
          detailedNotes: "The five writs are Habeas Corpus (unlawful detention), Mandamus (public duty), Prohibition (preventing excess jurisdiction), Certiorari (quashing unlawful orders), and Quo Warranto (challenging public office title).",
          practicalExamples: "A challenge to a purely statutory tax notice without Fundamental Right violation should be filed under Art. 226, not Art. 32.",
          keyProvisions: "Articles 32, 136, 137, 226, and 227 of the Constitution of India.",
          revisionSummary: "Art. 226 > Art. 32 in scope (covers Fundamental + Legal rights).",
        },
        {
          code: "LAW-902",
          title: "White Collar Crimes & Securities Law (PMLA & SEBI)",
          credits: 4,
          description: "Prevention of Money Laundering Act 2002, Prevention of Corruption Act, SEBI Insider Trading & LODR Regulations.",
          learningObjectives: "Understand proceeds of crime under PMLA and insider trading prohibitions.",
          unitTitle: "Unit I: PMLA & Capital Markets Compliance",
          unitSummary: "Vijay Madanlal Choudhary (2022) and SEBI Regulations.",
          chapterTitle: "Money Laundering & Scheduled Offences",
          lessonTitle: "PMLA Framework & Proceeds of Crime",
          lessonSlug: "white-collar-crimes-pmla-overview",
          simpleNotes: "Under Section 3 of PMLA, money laundering requires a 'scheduled predicate offence' generating 'proceeds of crime', followed by concealment, possession, acquisition, or use projecting it as untainted property.",
          detailedNotes: "Vijay Madanlal Choudhary v. Union of India (2022) examined ECIR, arrest powers, and Section 45 twin bail conditions.",
          practicalExamples: "Without a scheduled predicate offence, PMLA proceedings cannot stand independently.",
          keyProvisions: "Sections 3, 19, 45, and 50 of the Prevention of Money Laundering Act, 2002.",
          revisionSummary: "Predicate Offence + Proceeds of Crime + Projection as Untainted = Sec. 3 PMLA.",
        },
      ],
    },
    {
      sem: 10,
      subjects: [
        {
          code: "LAW-1001",
          title: "Clinical Legal Aid & Access to Justice",
          credits: 4,
          description: "Article 39A free legal aid, NALSA & State Legal Services Authorities, Lok Adalats, and community legal literacy.",
          learningObjectives: "Design legal aid clinics and advise indigent litigants on statutory entitlements.",
          unitTitle: "Unit I: Constitutional Mandate of Legal Aid",
          unitSummary: "Article 39A, Hussainara Khatoon, and NALSA Act, 1987.",
          chapterTitle: "Free Legal Aid in India",
          lessonTitle: "Article 39A & Legal Services Authorities Act, 1987",
          lessonSlug: "clinical-legal-aid-art-39a",
          simpleNotes: "Article 39A directs the State to provide free legal aid so justice is not denied due to poverty. Under Section 12 of the Legal Services Authorities Act, women, children, SC/ST members, and persons below income thresholds qualify for free legal aid.",
          detailedNotes: "In Hussainara Khatoon (1979) and Khatri (1981), the Supreme Court elevated free legal aid to an essential ingredient of fair procedure under Article 21.",
          practicalExamples: "An indigent accused unable to engage counsel must be provided a legal-aid advocate at State expense.",
          keyProvisions: "Articles 21 and 39A Constitution of India; Section 12 Legal Services Authorities Act, 1987.",
          revisionSummary: "Legal Aid = Art. 39A + Art. 21 right to fair trial.",
        },
        {
          code: "LAW-1002",
          title: "Judicial Services & Bar Examination Capstone",
          credits: 4,
          description: "Integrated revision across Constitutional, Criminal (BNS/BNSS/BSA), Civil (CPC/Contract/TPA/Evidence), and Bare Act indexing for AIBE & PCS-J.",
          learningObjectives: "Synthesise substantive and procedural law for AIBE and Judicial Services.",
          unitTitle: "Unit I: Integrated Problem-Solving & Judgment Writing",
          unitSummary: "Cross-statute problem solving and Bare Act navigation.",
          chapterTitle: "Capstone Legal Synthesis",
          lessonTitle: "AIBE & Judiciary Preparation Strategy: Bare Act Mastery",
          lessonSlug: "capstone-aibe-and-judiciary-strategy",
          simpleNotes: "Success in AIBE and State Judiciary exams depends on mastering Bare Act structure—knowing which Part/Chapter contains a rule—combined with landmark Constitution Bench ratios.",
          detailedNotes: "Separate university exam writing (doctrinal essays) from Judiciary Mains (judgment writing, framing issues/charges) and AIBE (accurate Bare Act lookup).",
          practicalExamples: "In a criminal judgment-writing problem, frame charges under BNS 2023, evaluate witness credibility under BSA 2023, and pass sentence under BNSS 2023.",
          keyProvisions: "Constitution of India; BNS/BNSS/BSA 2023; CPC 1908; ICA 1872.",
          revisionSummary: "Master Bare Act indexes + Landmark Ratios + Clean Issue/Charge Framing.",
        },
      ],
    },
  ];

  for (const semGroup of fullCurriculum) {
    const semId = baSemesters[semGroup.sem];
    if (!semId) continue;
    for (const sub of semGroup.subjects) {
      await seedSubjectTree(semId, sub);
    }
  }

  // Also map core subjects to 3-Year LL.B. Semesters I–VI so 3-Year LL.B. students get a complete 6-semester curriculum
  const llb3Map: Record<number, number[]> = {
    1: [1, 2],
    2: [3],
    3: [4],
    4: [5],
    5: [6, 7],
    6: [8, 9, 10],
  };
  for (const [llbSemStr, baSemList] of Object.entries(llb3Map)) {
    const llbSemId = llb3Semesters[Number(llbSemStr)];
    if (!llbSemId) continue;
    for (const baSemNum of baSemList) {
      const group = fullCurriculum.find((g) => g.sem === baSemNum);
      if (!group) continue;
      for (const sub of group.subjects.slice(0, 2)) {
        await seedSubjectTree(llbSemId, {
          ...sub,
          code: `LLB-${sub.code}`,
          lessonSlug: `llb3-${sub.lessonSlug}`,
        });
      }
    }
  }

  // 8. Law School Foundation Lessons (8 beginner lessons)
  const foundationLessons = [
    {
      order: 1,
      title: "What is Law? Understanding Rules, Justice & Society",
      slug: "foundation-what-is-law",
      simpleNotes: "Law is the shared rulebook backed by State authority that lets society resolve disputes peacefully without force.",
      detailedNotes: "In India, law derives supremacy from the Constitution of India and balances individual liberty with social order.",
      practicalExamples: "Buying a ticket, renting a flat, or crossing a traffic signal all involve legal rights and duties.",
      keyProvisions: "Preamble & Article 13 of the Constitution of India.",
      revisionSummary: "Law = State-backed rules + Enforceable rights & duties.",
    },
    {
      order: 2,
      title: "Indian Legal System & Sources of Law",
      slug: "foundation-sources-of-indian-law",
      simpleNotes: "Indian law flows from four primary sources: (1) The Constitution, (2) Legislation/Statutes, (3) Judicial Precedents, and (4) Valid Custom.",
      detailedNotes: "Under Article 141, Supreme Court law binds all Indian courts. Delegated legislation is framed under statutory authority.",
      practicalExamples: "Right to Privacy became binding law nationwide via Supreme Court precedent in Puttaswamy (2017).",
      keyProvisions: "Articles 13, 141, 245, 246 of the Constitution of India.",
      revisionSummary: "Constitution > Statutes > Precedents (Art. 141) > Custom.",
    },
    {
      order: 3,
      title: "Civil Law vs Criminal Law: The Core Difference",
      slug: "foundation-civil-vs-criminal-law",
      simpleNotes: "Civil law resolves private disputes for compensation or rights (Plaintiff vs Defendant). Criminal law prosecutes offences against society for punishment (State vs Accused).",
      detailedNotes: "Standard of proof: Preponderance of probabilities (Civil) vs Beyond reasonable doubt (Criminal).",
      practicalExamples: "A negligent road accident can trigger both a criminal prosecution (rash driving) and a civil compensation claim.",
      keyProvisions: "CPC 1908; BNS 2023 & BNSS 2023.",
      revisionSummary: "Civil = Compensation & Probabilities. Criminal = Punishment & Beyond Reasonable Doubt.",
    },
    {
      order: 4,
      title: "Courts & Judicial Hierarchy in India",
      slug: "foundation-judicial-hierarchy",
      simpleNotes: "India has a single integrated judiciary: District & Sessions Courts at the base, High Courts in States, and the Supreme Court of India at the apex.",
      detailedNotes: "High Courts issue writs under Art. 226 (Fundamental + Legal rights), while the Supreme Court issues writs under Art. 32 (Fundamental Rights).",
      practicalExamples: "Murder trials are heard by a Sessions Judge, not a Magistrate, with appeal to the High Court.",
      keyProvisions: "Articles 32, 124, 136, 141, 214, 226 of the Constitution of India.",
      revisionSummary: "Supreme Court -> High Courts -> District & Sessions / Magistrate Courts.",
    },
    {
      order: 5,
      title: "Acts, Sections, Articles, Clauses & How to Read a Bare Act",
      slug: "foundation-how-to-read-bare-acts",
      simpleNotes: "A Bare Act is the exact enacted text of a law. The Constitution uses 'Articles'; statutes use 'Sections', Sub-sections (1), Clauses (a), and Provisos.",
      detailedNotes: "Always check Commencement Date, Definitions (Sec. 2), Ingredients, Provisos (exceptions), and Explanations.",
      practicalExamples: "BNS 2023 commenced on 1 July 2024—always check offence date before choosing IPC vs BNS.",
      keyProvisions: "General Clauses Act, 1897.",
      revisionSummary: "Constitution = Articles. Statutes = Sections -> Sub-sections -> Clauses -> Provisos.",
    },
    {
      order: 6,
      title: "How to Read Legal Judgments & Write University Exam Answers",
      slug: "foundation-read-judgments-and-exam-answers",
      simpleNotes: "Use FIRAC (Facts, Issues, Rule, Application, Conclusion) to brief judgments, and IRAC to write high-scoring university exam answers.",
      detailedNotes: "Separate Ratio Decidendi (binding rule) from Obiter Dicta (persuasive observations) and cite exact sections.",
      practicalExamples: "In a 10-mark contract problem, state Issue, cite Sec. 11 ICA & Mohori Bibee, apply, and conclude.",
      keyProvisions: "IRAC / FIRAC Legal Method.",
      revisionSummary: "Judgments = Ratio vs Obiter. Exams = Issue, Rule, Application, Conclusion.",
    },
  ];

  for (const fl of foundationLessons) {
    await prisma.lesson.upsert({
      where: { slug: fl.slug },
      update: {},
      create: {
        lessonNumber: fl.order,
        title: fl.title,
        slug: fl.slug,
        estimatedMins: 20,
        simpleNotes: fl.simpleNotes,
        detailedNotes: fl.detailedNotes,
        practicalExamples: fl.practicalExamples,
        keyProvisions: fl.keyProvisions,
        revisionSummary: fl.revisionSummary,
        isFoundation: true,
        foundationOrder: fl.order,
        isPublished: true,
      },
    });
  }

  // 9. Landmark Judgments
  const constiSubject = await prisma.subject.findFirst({ where: { code: "LAW-201" } });
  const tortsSubject = await prisma.subject.findFirst({ where: { code: "LAW-101" } });
  const contractSubject = await prisma.subject.findFirst({ where: { code: "LAW-102" } });

  const judgmentsData = [
    {
      caseName: "Kesavananda Bharati v. State of Kerala",
      slug: "kesavananda-bharati-v-state-of-kerala",
      court: "Supreme Court of India",
      judgmentDate: "1973-04-24",
      year: 1973,
      primaryCitation: "(1973) 4 SCC 225 / AIR 1973 SC 1461",
      backgroundFacts: "Swami Kesavananda Bharati challenged Kerala land reform laws and constitutional amendments limiting judicial review, heard by a 13-judge Constitution Bench.",
      legalIssues: "Whether Parliament's amending power under Article 368 is unlimited or subject to implied limitations.",
      argumentsSummary: "Petitioners argued Fundamental Rights and essential constitutional identity cannot be abrogated; the Union argued Art. 368 power is plenary.",
      relevantProvisions: "Articles 13, 25, 26, and 368 of the Constitution of India.",
      courtDecision: "By a 7:6 majority, Parliament may amend any part of the Constitution provided it does not alter or destroy its Basic Structure.",
      ratioDecidendi: "Article 368 does not empower Parliament to abrogate the Basic Structure or essential features of the Constitution.",
      obiterDicta: "Judges provided illustrative lists of basic features (supremacy of Constitution, federalism, secularism, judicial review).",
      legalPrinciples: "Basic Structure Doctrine; Judicial Review; Constitutional Supremacy.",
      importance: "Cornerstone of Indian constitutionalism.",
      examRelevance: "High Priority — Constitutional Law I & II, Judiciary & AIBE.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject?.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "Maneka Gandhi v. Union of India",
      slug: "maneka-gandhi-v-union-of-india",
      court: "Supreme Court of India",
      judgmentDate: "1978-01-25",
      year: 1978,
      primaryCitation: "(1978) 1 SCC 248 / AIR 1978 SC 597",
      backgroundFacts: "Maneka Gandhi's passport was impounded under Section 10(3)(c) of the Passports Act, 1967 without reasons or prior hearing.",
      legalIssues: "Whether 'procedure established by law' under Article 21 must be fair, just, and reasonable.",
      argumentsSummary: "Petitioner invoked natural justice and Arts. 14, 19, 21; State relied on A.K. Gopalan.",
      relevantProvisions: "Articles 14, 19, 21 of the Constitution of India.",
      courtDecision: "7-judge bench overruled Gopalan's silo theory and established the Golden Triangle.",
      ratioDecidendi: "Articles 14, 19, and 21 form an interconnected Golden Triangle; procedure under Art. 21 must be fair, just, and reasonable.",
      obiterDicta: "Right to travel abroad is included in personal liberty.",
      legalPrinciples: "Golden Triangle; Substantive Due Process; Audi Alteram Partem.",
      importance: "Expanded Article 21 into the primary source of implied rights.",
      examRelevance: "Core Landmark — Constitutional Law I, Administrative Law.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject?.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "Justice K.S. Puttaswamy (Retd.) v. Union of India",
      slug: "justice-ks-puttaswamy-v-union-of-india",
      court: "Supreme Court of India",
      judgmentDate: "2017-08-24",
      year: 2017,
      primaryCitation: "(2017) 10 SCC 1",
      backgroundFacts: "Challenge to Aadhaar biometric collection on grounds of violating privacy.",
      legalIssues: "Whether the Constitution guarantees a fundamental right to privacy.",
      argumentsSummary: "Union cited M.P. Sharma and Kharak Singh; Petitioners argued privacy is intrinsic to dignity.",
      relevantProvisions: "Articles 14, 19, 21 of the Constitution of India.",
      courtDecision: "9-judge bench unanimously affirmed Privacy as a Fundamental Right under Article 21.",
      ratioDecidendi: "Privacy is a fundamental right; State restrictions must satisfy legality, legitimate aim, proportionality, and procedural safeguards.",
      obiterDicta: "Called for a comprehensive data protection framework.",
      legalPrinciples: "Right to Privacy; Proportionality Test; Informational Self-Determination.",
      importance: "Foundation of India's digital privacy jurisprudence.",
      examRelevance: "High Priority — Constitutional Law & IT Law.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject?.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "M.C. Mehta v. Union of India (Oleum Gas Leak Case)",
      slug: "mc-mehta-v-union-of-india-oleum",
      court: "Supreme Court of India",
      judgmentDate: "1986-12-20",
      year: 1986,
      primaryCitation: "(1987) 1 SCC 395 / AIR 1987 SC 1086",
      backgroundFacts: "Oleum gas leaked from Shriram Foods and Fertilizers Industries in Delhi.",
      legalIssues: "Measure of liability for hazardous or inherently dangerous enterprises.",
      argumentsSummary: "Enterprise claimed strict liability exceptions under Rylands v. Fletcher.",
      relevantProvisions: "Articles 21 and 32 of the Constitution of India.",
      courtDecision: "5-judge bench formulated indigenous Absolute Liability with zero exceptions.",
      ratioDecidendi: "Hazardous enterprises are strictly and absolutely liable to compensate harm without any Rylands v. Fletcher exceptions.",
      obiterDicta: "Compensation correlates to enterprise magnitude and capacity.",
      legalPrinciples: "Absolute Liability; Polluter Pays.",
      importance: "Replaced colonial exceptions for industrial disasters.",
      examRelevance: "Core Landmark — Law of Torts, Environmental Law.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: tortsSubject?.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "Mohori Bibee v. Dharmodas Ghose",
      slug: "mohori-bibee-v-dharmodas-ghose",
      court: "Privy Council",
      judgmentDate: "1903-03-04",
      year: 1903,
      primaryCitation: "(1903) ILR 30 Cal 539 (PC)",
      backgroundFacts: "A minor mortgaged property to a moneylender whose agent knew of his minority.",
      legalIssues: "Whether a minor's agreement is voidable or void ab initio under Section 11 ICA.",
      argumentsSummary: "Moneylender sought restitution under Sections 64/65.",
      relevantProvisions: "Sections 10, 11, 64, 65, 68 Indian Contract Act, 1872.",
      courtDecision: "Held a minor's agreement is absolutely void ab initio.",
      ratioDecidendi: "A minor cannot contract under Section 11; hence Sections 64 and 65 do not apply.",
      obiterDicta: "No equitable restitution absent minor's fraud.",
      legalPrinciples: "Contractual Capacity; Void Ab Initio.",
      importance: "Foundational authority on minor's agreements in India.",
      examRelevance: "Core Landmark — Law of Contract I.",
      subjectId: contractSubject?.id,
    },
    {
      caseName: "Navtej Singh Johar v. Union of India",
      slug: "navtej-singh-johar-v-union-of-india",
      court: "Supreme Court of India",
      judgmentDate: "2018-09-06",
      year: 2018,
      primaryCitation: "(2018) 10 SCC 1",
      backgroundFacts: "Constitutional challenge to Section 377 IPC insofar as it criminalised consensual same-sex acts between adults.",
      legalIssues: "Whether Section 377 IPC violated Articles 14, 15, 19, and 21.",
      argumentsSummary: "Petitioners invoked constitutional morality, dignity, and privacy.",
      relevantProvisions: "Articles 14, 15, 19(1)(a), and 21 of the Constitution of India.",
      courtDecision: "5-judge bench unanimously read down Section 377 IPC to decriminalise consensual adult acts.",
      ratioDecidendi: "Constitutional morality prevails over social morality; sexual orientation is protected under Articles 14, 15, and 21.",
      obiterDicta: "Transformative constitutionalism requires continuous inclusion.",
      legalPrinciples: "Constitutional Morality; Non-Discrimination; Human Dignity.",
      importance: "Landmark affirmation of LGBTQ+ equality and constitutional morality.",
      examRelevance: "High Priority — Constitutional Law I.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject?.id,
      legalSourceId: sciSource.id,
    },
  ];

  for (const j of judgmentsData) {
    await prisma.judgment.upsert({ where: { slug: j.slug }, update: {}, create: j });
  }

  // 10. Question Banks & Examinations
  if (constiSubject) {
    const existingBank = await prisma.questionBank.findFirst({ where: { subjectId: constiSubject.id } });
    if (!existingBank) {
      const cb = await prisma.questionBank.create({
        data: { title: "Constitutional Law I — Unit & Mock Bank", subjectId: constiSubject.id },
      });
      await prisma.question.createMany({
        data: [
          {
            questionBankId: cb.id,
            questionType: "MCQ",
            marks: 2,
            prompt: "Which judgment propounded that equality under Article 14 is antithetical to arbitrariness?",
            optionsJson: JSON.stringify([
              "State of West Bengal v. Anwar Ali Sarkar",
              "E.P. Royappa v. State of Tamil Nadu",
              "A.K. Gopalan v. State of Madras",
              "Shankari Prasad v. Union of India",
            ]),
            correctOption: 1,
            modelAnswer: "E.P. Royappa v. State of Tamil Nadu (1974)",
            explanation: "Justice Bhagwati held in E.P. Royappa that equality and arbitrariness are sworn enemies.",
            isSamplePyq: false,
            difficulty: "MEDIUM",
          },
          {
            questionBankId: cb.id,
            questionType: "MCQ",
            marks: 2,
            prompt: "Which Articles form the 'Golden Triangle' in Maneka Gandhi v. Union of India?",
            optionsJson: JSON.stringify(["Articles 12, 13, 32", "Articles 14, 19, 21", "Articles 15, 16, 17", "Articles 20, 21, 22"]),
            correctOption: 1,
            modelAnswer: "Articles 14, 19, and 21",
            explanation: "Maneka Gandhi (1978) linked Articles 14, 19, and 21 into a unified reasonableness test.",
            isSamplePyq: false,
            difficulty: "EASY",
          },
          {
            questionBankId: cb.id,
            questionType: "MCQ",
            marks: 2,
            prompt: "How many judges sat on the Bench in Justice K.S. Puttaswamy v. Union of India (2017)?",
            optionsJson: JSON.stringify(["5 Judges", "7 Judges", "9 Judges", "13 Judges"]),
            correctOption: 2,
            modelAnswer: "9 Judges",
            explanation: "A 9-judge Constitution Bench unanimously affirmed Privacy as a Fundamental Right.",
            isSamplePyq: false,
            difficulty: "EASY",
          },
          {
            questionBankId: cb.id,
            questionType: "MCQ",
            marks: 2,
            prompt: "What was the majority ratio in Kesavananda Bharati v. State of Kerala (1973)?",
            optionsJson: JSON.stringify(["6:5", "7:6", "9:4", "11:2"]),
            correctOption: 1,
            modelAnswer: "7:6",
            explanation: "The 13-judge bench decided by a 7:6 majority.",
            isSamplePyq: false,
            difficulty: "MEDIUM",
          },
        ],
      });

      await prisma.examination.create({
        data: {
          title: "Constitutional Law I — Unit Assessment",
          mode: "UNIT_TEST",
          durationMins: 15,
          totalMarks: 8,
          isSamplePaper: false,
          subjectId: constiSubject.id,
          semesterId: baSemesters[2],
          isPublished: true,
        },
      });
    }
  }

  if (tortsSubject) {
    const existingTortsBank = await prisma.questionBank.findFirst({ where: { subjectId: tortsSubject.id } });
    if (!existingTortsBank) {
      const tb = await prisma.questionBank.create({
        data: { title: "Law of Torts — Core Assessment Bank", subjectId: tortsSubject.id },
      });
      await prisma.question.createMany({
        data: [
          {
            questionBankId: tb.id,
            questionType: "MCQ",
            marks: 2,
            prompt: "The maxim 'Injuria Sine Damno' is illustrated by which classic case?",
            optionsJson: JSON.stringify(["Gloucester Grammar School Case", "Ashby v. White", "Mogul Steamship Co.", "Rylands v. Fletcher"]),
            correctOption: 1,
            modelAnswer: "Ashby v. White (1703)",
            explanation: "Violation of the plaintiff's legal right to vote was actionable even without financial damage.",
            isSamplePyq: false,
            difficulty: "EASY",
          },
          {
            questionBankId: tb.id,
            questionType: "MCQ",
            marks: 2,
            prompt: "Under Absolute Liability (M.C. Mehta, 1987), which defence is available to a hazardous enterprise?",
            optionsJson: JSON.stringify(["Act of God", "Act of Third Party", "Plaintiff's Fault", "None — no exceptions apply"]),
            correctOption: 3,
            modelAnswer: "None — no exceptions apply",
            explanation: "M.C. Mehta excluded all Rylands v. Fletcher exceptions.",
            isSamplePyq: false,
            difficulty: "MEDIUM",
          },
        ],
      });

      await prisma.examination.create({
        data: {
          title: "Law of Torts — Practice Assessment",
          mode: "PRACTICE",
          durationMins: 10,
          totalMarks: 4,
          isSamplePaper: false,
          subjectId: tortsSubject.id,
          semesterId: baSemesters[1],
          isPublished: true,
        },
      });
    }
  }

  // 11. Moot Court Scenarios & Drafting Templates
  const existingMoot = await prisma.mootScenario.count();
  if (existingMoot === 0) {
    await prisma.mootScenario.createMany({
      data: [
        {
          title: "Aarav Verma v. Union of India (Constitutional Law & Digital Privacy)",
          areaOfLaw: "Constitutional Law & Digital Privacy",
          difficulty: "INTERMEDIATE",
          facts: "EDUCATIONAL SIMULATION: The State of Indraprastha notified Automated Facial Recognition Rules via executive order without a parent statute, mandating continuous scanning across public metro stations with 5-year biometric retention. Aarav Verma petitions the Supreme Court under Article 32.",
          legalIssues: "1. Maintainability under Article 32.\n2. Whether executive surveillance rules without parent statutory backing satisfy the Puttaswamy proportionality test under Article 21.",
          petitionerBrief: "Challenge lack of 'Legality' (no enacted statute) and disproportionate 5-year retention under Puttaswamy (2017).",
          respondentBrief: "Argue public order and security as legitimate aims and contend transit logs are minimally intrusive.",
          relevantAuthorities: "Article 21, Article 32; Justice K.S. Puttaswamy v. UOI (2017) 10 SCC 1; Maneka Gandhi v. UOI (1978) 1 SCC 248.",
          isSimulation: true,
        },
        {
          title: "Meera Logistics Pvt. Ltd. v. GreenChem Industries (Absolute Liability)",
          areaOfLaw: "Law of Torts & Environmental Liability",
          difficulty: "BEGINNER",
          facts: "EDUCATIONAL SIMULATION: GreenChem Industries stored industrial ammonia. During an unprecedented cloudburst, a storage valve ruptured and toxic fumes damaged Meera Logistics' warehouse and injured workers.",
          legalIssues: "Whether GreenChem can invoke 'Act of God' under Rylands v. Fletcher or is governed by Absolute Liability under M.C. Mehta.",
          petitionerBrief: "Apply M.C. Mehta v. UOI (1987) — zero exceptions apply to hazardous enterprises.",
          respondentBrief: "Argue reasonable care and attempt to distinguish storage from active manufacture.",
          relevantAuthorities: "M.C. Mehta v. UOI (1987) 1 SCC 395; Rylands v. Fletcher (1868).",
          isSimulation: true,
        },
      ],
    });
  }

  const existingDrafts = await prisma.draftingTemplate.count();
  if (existingDrafts === 0) {
    await prisma.draftingTemplate.createMany({
      data: [
        {
          title: "Legal Notice (Pre-Litigation / Section 80 CPC)",
          category: "LEGAL_NOTICE",
          description: "Formal pre-litigation notice setting out material facts, statutory breach, and a 15-day cure period.",
          structureGuide: "1. Date & Mode\n2. Addressee\n3. 'Under instructions from my client...'\n4. Chronological Facts\n5. Statutory Breach\n6. Specific Demand & Timeframe\n7. Advocate Signature",
          starterTemplate: "LEGAL NOTICE\n\nDate: [DD/MM/YYYY]\nTo,\n[Recipient Name & Address]\n\nSubject: Legal Notice for [Breach of Contract / Deficiency in Service]\n\nSir/Madam,\n\nUnder instructions from and on behalf of my client, [Client Name], I hereby serve upon you the following Legal Notice:\n\n1. That my client...\n\nYou are hereby called upon to [remedy/pay] within 15 days of receipt hereof, failing which my client shall initiate appropriate legal proceedings at your risk as to costs.\n\n[Advocate Name]",
        },
        {
          title: "Writ Petition under Article 226 (High Court)",
          category: "WRIT_PETITION",
          description: "High Court Writ Petition with Cause Title, Facts, Grounds, and Prayer.",
          structureGuide: "1. Court Heading & Cause Title\n2. Jurisdiction\n3. Material Facts\n4. Questions of Law\n5. Grounds (A, B, C...)\n6. Prayer\n7. Verification",
          starterTemplate: "IN THE HIGH COURT OF [STATE] AT [CITY]\nWRIT PETITION (CIVIL) NO. ____ OF 2026\n\nIN THE MATTER OF:\n[Petitioner Name] ... Petitioner\nVERSUS\n[State / Authority] ... Respondent\n\nPETITION UNDER ARTICLE 226 OF THE CONSTITUTION OF INDIA\n\nMOST RESPECTFULLY SHOWETH:\n1. That the Petitioner is a citizen of India...\n\nGROUNDS:\nA. Because the impugned action violates Article 14...\n\nPRAYER:\nIt is therefore most respectfully prayed that this Hon'ble Court may be pleased to issue a Writ of Mandamus/Certiorari...",
        },
        {
          title: "Structured Case Brief (FIRAC Format)",
          category: "CASE_BRIEF",
          description: "Standard law school case brief format for Supreme Court and High Court judgments.",
          structureGuide: "1. Citation & Court\n2. Facts\n3. Issues\n4. Ratio Decidendi\n5. Obiter Dicta & Significance",
          starterTemplate: "CASE BRIEF\n\nCase Name:\nCitation:\nCourt & Bench:\n\n1. Material Facts:\n\n2. Legal Issues:\n\n3. Decision & Ratio Decidendi:\n\n4. Obiter Dicta & Significance:",
        },
      ],
    });
  }

  // 12. Career Opportunities & Legal Updates
  const existingCareer = await prisma.careerOpportunity.count();
  if (existingCareer === 0) {
    await prisma.careerOpportunity.createMany({
      data: [
        {
          title: "Judicial Clerkship & Research Assistantship",
          organization: "High Court Chambers — Constitutional & Civil Bench",
          category: "JUDICIARY",
          location: "New Delhi / Hybrid",
          stipend: "₹25,000 / month",
          deadline: "2027-01-31",
          description: "Assist with case-law research, bench memos, and statutory comparisons (BNS/BNSS/BSA).",
          isSample: false,
        },
        {
          title: "Corporate & M&A Legal Internship",
          organization: "Corporate Law Practice Group",
          category: "CORPORATE",
          location: "Mumbai / Bengaluru",
          stipend: "₹15,000 / month",
          deadline: "2027-02-15",
          description: "Due diligence, contract review under Indian Contract Act & Companies Act, 2013.",
          isSample: false,
        },
        {
          title: "Trial & Appellate Litigation Chambers Internship",
          organization: "Chambers of Senior Advocate",
          category: "LITIGATION",
          location: "Hyderabad / Chennai",
          stipend: "₹10,000 / month",
          deadline: "2027-02-28",
          description: "Courtroom observation, drafting plaints, written statements, and writ petitions.",
          isSample: false,
        },
      ],
    });
  }

  const existingUpdates = await prisma.legalUpdate.count();
  if (existingUpdates === 0) {
    await prisma.legalUpdate.createMany({
      data: [
        {
          title: "Case of the Week: Proportionality Standard under Puttaswamy (2017)",
          category: "CONSTITUTIONAL",
          summary: "A structured breakdown of the 4-prong proportionality test (Legality, Legitimate Aim, Suitability/Necessity, Balancing) used by Indian Constitutional Courts.",
          publicationDate: "2026-12-10",
          sourceName: "Supreme Court of India — Official Judgments",
          sourceUrl: "https://main.sci.gov.in/judgments",
          issuingAuthority: "Supreme Court of India",
          jurisdiction: "India",
          relatedSubject: "Constitutional Law I",
          isCaseOfTheWeek: true,
        },
        {
          title: "Criminal Law Transition Reference: BNS 2023, BNSS 2023 & BSA 2023",
          category: "LEGISLATION",
          summary: "Reference guide distinguishing pre-1 July 2024 offences (IPC, CrPC, IEA) from post-1 July 2024 offences under the three Sanhitas.",
          publicationDate: "2026-12-05",
          sourceName: "India Code / Ministry of Law and Justice",
          sourceUrl: "https://www.indiacode.nic.in/",
          issuingAuthority: "Parliament of India",
          jurisdiction: "India",
          relatedSubject: "Criminal Law",
          isCaseOfTheWeek: false,
        },
        {
          title: "Daily Legal Term: Ratio Decidendi vs Obiter Dicta",
          category: "TERMINOLOGY",
          summary: "Ratio Decidendi is the binding legal principle necessary to decide the dispute; Obiter Dicta are incidental observations—persuasive, not binding under Art. 141.",
          publicationDate: "2026-12-12",
          sourceName: "NyayaSetu Legal Glossary",
          sourceUrl: "https://main.sci.gov.in/",
          issuingAuthority: "Editorial Academic Board",
          jurisdiction: "India",
          relatedSubject: "Jurisprudence & Legal Method",
          isCaseOfTheWeek: false,
        },
      ],
    });
  }

  // 13. Accounts (Student, Faculty, Admin)
  const studentHash = await bcrypt.hash("Student@123", 10);
  const facultyHash = await bcrypt.hash("Faculty@123", 10);
  const adminHash = await bcrypt.hash("Admin@123", 10);

  const year1 = await prisma.academicYear.findFirst({ where: { regulationId: regBallb.id, yearNumber: 1 } });

  const studentUser = await prisma.user.upsert({
    where: { email: "student@nyayasetu.in" },
    update: {},
    create: {
      email: "student@nyayasetu.in",
      passwordHash: studentHash,
      fullName: "Ananya Sharma",
      phone: "+91 98765 43210",
      emailVerified: true,
      roleId: studentRole.id,
    },
  });

  await prisma.userProfile.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      programmeId: ballb.id,
      universityId: nlsiu.id,
      regulationId: regBallb.id,
      academicYearId: year1?.id,
      semesterId: baSemesters[1],
      learningPreferences: "Case-based learning, Visual flowcharts, Daily 60-min revision",
      preferredLanguage: "en",
      onboardingCompleted: true,
      dailyStudyGoalMins: 90,
      currentStreakDays: 6,
    },
  });

  await prisma.user.upsert({
    where: { email: "faculty@nyayasetu.in" },
    update: {},
    create: {
      email: "faculty@nyayasetu.in",
      passwordHash: facultyHash,
      fullName: "Prof. Raghavendra Rao",
      emailVerified: true,
      roleId: facultyRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@nyayasetu.in" },
    update: {},
    create: {
      email: "admin@nyayasetu.in",
      passwordHash: adminHash,
      fullName: "Dr. Meenakshi Iyer",
      emailVerified: true,
      roleId: adminRole.id,
    },
  });

  await runCurriculumExpansion(prisma);

  console.log("NyayaSetu production curriculum seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
