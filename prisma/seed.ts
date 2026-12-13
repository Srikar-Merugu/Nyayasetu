import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NyayaSetu database...");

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
    await prisma.permission.upsert({
      where: { code: p.code },
      update: {},
      create: p,
    });
  }

  // 2. Legal Sources
  const coiSource = await prisma.legalSource.create({
    data: {
      title: "The Constitution of India (Official Text)",
      issuingAuthority: "Legislative Department, Ministry of Law and Justice, Government of India",
      sourceUrl: "https://legislative.gov.in/constitution-of-india/",
      publicationDate: "1950-01-26",
      lastVerifiedDate: "2026-01-15",
      jurisdiction: "India",
      reviewStatus: "VERIFIED",
    },
  });

  const bnsSource = await prisma.legalSource.create({
    data: {
      title: "The Bharatiya Nyaya Sanhita, 2023 (Act No. 45 of 2023)",
      issuingAuthority: "Parliament of India / Ministry of Law and Justice",
      sourceUrl: "https://www.indiacode.nic.in/",
      publicationDate: "2023-12-25",
      lastVerifiedDate: "2026-01-15",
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

  // 3. Statutes & Provisions (Explicitly distinguishing BNS/BNSS/BSA vs IPC/CrPC/IEA)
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

  await prisma.statutoryProvision.upsert({
    where: { statuteId_sectionNumber: { statuteId: coiStatute.id, sectionNumber: "Article 14" } },
    update: {},
    create: {
      statuteId: coiStatute.id,
      sectionNumber: "Article 14",
      title: "Equality before law",
      officialText: "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.",
      simpleExplanation: "Every person in India—citizen or non-citizen—is subject to the same ordinary laws, and equals must be treated equally without arbitrary discrimination.",
    },
  });

  await prisma.statutoryProvision.upsert({
    where: { statuteId_sectionNumber: { statuteId: coiStatute.id, sectionNumber: "Article 21" } },
    update: {},
    create: {
      statuteId: coiStatute.id,
      sectionNumber: "Article 21",
      title: "Protection of life and personal liberty",
      officialText: "No person shall be deprived of his life or personal liberty except according to procedure established by law.",
      simpleExplanation: "The State cannot take away your life or freedom unless it follows a fair, just, and reasonable legal procedure. Over time, the Supreme Court expanded this to include dignity, privacy, clean environment, and speedy trial.",
    },
  });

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
      summary: "Substantive criminal law of India effective 1 July 2024, replacing the Indian Penal Code, 1860 (which still applies to offences committed prior to 1 July 2024).",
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
      simpleExplanation: "Prescribes punishment for the offence of murder under the Bharatiya Nyaya Sanhita, 2023. Sub-section (2) also addresses mob lynching on specified grounds.",
      correspondingOld: "IPC Section 302 (applicable to pre-1 July 2024 offences)",
    },
  });

  await prisma.statute.upsert({
    where: { shortCode: "BNSS" },
    update: {},
    create: {
      name: "Bharatiya Nagarik Suraksha Sanhita, 2023",
      shortCode: "BNSS",
      year: 2023,
      status: "IN_FORCE",
      replacesCode: "CrPC (1973)",
      jurisdiction: "India",
      summary: "Procedural criminal law of India effective 1 July 2024, replacing the Code of Criminal Procedure, 1973, introducing e-FIR, audio-video recording of searches, and forensic mandates.",
      legalSourceId: bnsSource.id,
    },
  });

  await prisma.statute.upsert({
    where: { shortCode: "BSA" },
    update: {},
    create: {
      name: "Bharatiya Sakshya Adhiniyam, 2023",
      shortCode: "BSA",
      year: 2023,
      status: "IN_FORCE",
      replacesCode: "Indian Evidence Act (1872)",
      jurisdiction: "India",
      summary: "Law of evidence in India effective 1 July 2024, replacing the Indian Evidence Act, 1872, and modernising admissibility of electronic and digital records.",
      legalSourceId: bnsSource.id,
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

  const bcomllb = await prisma.lawProgramme.upsert({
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

  const bscllb = await prisma.lawProgramme.upsert({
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

  // 5. Universities (Clearly labelled as Sample Academic Structures)
  const nlsiu = await prisma.university.upsert({
    where: { name: "National Law School of India University (Sample Structure)" },
    update: {},
    create: {
      name: "National Law School of India University (Sample Structure)",
      shortName: "NLSIU Bengaluru",
      state: "Karnataka",
      type: "National Law University",
      websiteUrl: "https://www.nls.ac.in",
      isVerified: true,
    },
  });

  const duLaw = await prisma.university.upsert({
    where: { name: "Faculty of Law, University of Delhi (Sample Structure)" },
    update: {},
    create: {
      name: "Faculty of Law, University of Delhi (Sample Structure)",
      shortName: "DU Faculty of Law",
      state: "Delhi",
      type: "Central University",
      websiteUrl: "https://lawfaculty.du.ac.in",
      isVerified: true,
    },
  });

  const osmania = await prisma.university.upsert({
    where: { name: "Osmania University, Hyderabad (Sample Structure)" },
    update: {},
    create: {
      name: "Osmania University, Hyderabad (Sample Structure)",
      shortName: "Osmania University",
      state: "Telangana",
      type: "State University",
      websiteUrl: "https://www.osmania.ac.in",
      isVerified: true,
    },
  });

  const symbiosis = await prisma.university.upsert({
    where: { name: "Symbiosis Law School, Pune (Sample Structure)" },
    update: {},
    create: {
      name: "Symbiosis Law School, Pune (Sample Structure)",
      shortName: "SLS Pune",
      state: "Maharashtra",
      type: "Deemed University",
      websiteUrl: "https://www.symlaw.ac.in",
      isVerified: true,
    },
  });

  // 6. Academic Regulation, Years, Semesters for BA LL.B. (NLSIU Sample) & LL.B. 3-Year (DU Sample)
  const regBallb = await prisma.academicRegulation.create({
    data: {
      title: "2024-25 BCI Aligned Sample Curriculum (BA LL.B.)",
      effectiveFrom: "2024",
      universityId: nlsiu.id,
      programmeId: ballb.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  const regDuLlb = await prisma.academicRegulation.create({
    data: {
      title: "2024-25 Revised LL.B. Sample Curriculum (with BNS/BNSS/BSA)",
      effectiveFrom: "2024",
      universityId: duLaw.id,
      programmeId: llb3.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  // Also add regulations for Osmania & Symbiosis so onboarding dropdowns are rich
  await prisma.academicRegulation.create({
    data: {
      title: "2024-25 CBCS Sample Regulation (BA LL.B.)",
      effectiveFrom: "2024",
      universityId: osmania.id,
      programmeId: ballb.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  await prisma.academicRegulation.create({
    data: {
      title: "2024-25 Integrated BBA LL.B. Sample Regulation",
      effectiveFrom: "2024",
      universityId: symbiosis.id,
      programmeId: bballb.id,
      reviewStatus: "VERIFIED",
      isPublished: true,
    },
  });

  const year1 = await prisma.academicYear.create({
    data: { yearNumber: 1, label: "First Year", regulationId: regBallb.id },
  });
  const year2 = await prisma.academicYear.create({
    data: { yearNumber: 2, label: "Second Year", regulationId: regBallb.id },
  });

  const sem1 = await prisma.semester.create({
    data: { semesterNumber: 1, label: "Semester I", academicYearId: year1.id },
  });
  const sem2 = await prisma.semester.create({
    data: { semesterNumber: 2, label: "Semester II", academicYearId: year1.id },
  });
  const sem3 = await prisma.semester.create({
    data: { semesterNumber: 3, label: "Semester III", academicYearId: year2.id },
  });

  // DU LLB Year 1 / Sem 1
  const duYear1 = await prisma.academicYear.create({
    data: { yearNumber: 1, label: "First Year", regulationId: regDuLlb.id },
  });
  const duSem1 = await prisma.semester.create({
    data: { semesterNumber: 1, label: "Term I (Semester I)", academicYearId: duYear1.id },
  });

  // 7. Subjects, Units, Chapters, Lessons
  const tortsSubject = await prisma.subject.create({
    data: {
      code: "LAW-101",
      title: "Law of Torts & Consumer Protection",
      description: "Foundational civil wrongs, strict and absolute liability, negligence, defamation, and remedies under the Consumer Protection Act, 2019.",
      learningObjectives: "Understand civil liability principles, distinguish tort from crime and breach of contract, and apply Indian Supreme Court doctrines such as Absolute Liability.",
      credits: 4,
      semesterId: sem1.id,
    },
  });

  const contractSubject = await prisma.subject.create({
    data: {
      code: "LAW-102",
      title: "Law of Contract – I (General Principles)",
      description: "Formation of agreements, consideration, capacity to contract, free consent, void agreements, and remedies for breach under the Indian Contract Act, 1872.",
      learningObjectives: "Analyse offer and acceptance, evaluate enforceability of agreements, and compute damages under Sections 73–75.",
      credits: 4,
      semesterId: sem1.id,
    },
  });

  const constiSubject = await prisma.subject.create({
    data: {
      code: "LAW-201",
      title: "Constitutional Law – I (Fundamental Rights)",
      description: "Preamble, citizenship, definition of State (Art. 12), judicial review (Art. 13), Right to Equality (Arts. 14–18), Freedoms (Art. 19), Life & Personal Liberty (Art. 21), and Constitutional Remedies (Art. 32).",
      learningObjectives: "Interpret constitutional provisions through landmark Supreme Court judgments and apply the Basic Structure and Proportionality doctrines.",
      credits: 5,
      semesterId: sem2.id,
    },
  });

  const bnsSubject = await prisma.subject.create({
    data: {
      code: "LAW-301",
      title: "Criminal Law – I (Bharatiya Nyaya Sanhita, 2023)",
      description: "Elements of crime (actus reus and mens rea), general exceptions, punishments including community service, and offences against the human body under BNS 2023 (with IPC 1860 comparative mapping).",
      learningObjectives: "Apply BNS 2023 provisions to factual problems while accurately distinguishing historical IPC 1860 sections.",
      credits: 4,
      semesterId: sem3.id,
    },
  });

  // DU Sem 1 Subject
  await prisma.subject.create({
    data: {
      code: "LB-101",
      title: "Jurisprudence & Legal Method",
      description: "Nature and sources of law, schools of jurisprudence, legal concepts of rights, duties, possession, and ownership.",
      learningObjectives: "Critically examine Austin, Hart, Kelsen, Salmond, and Indian constitutional jurisprudence.",
      credits: 4,
      semesterId: duSem1.id,
    },
  });

  // Units, Chapters, Lessons for Law of Torts
  const tortsUnit1 = await prisma.subjectUnit.create({
    data: {
      unitNumber: 1,
      title: "Unit I: Nature, Definition & General Principles of Tortious Liability",
      summary: "Meaning of tort, injuria sine damno, damnum sine injuria, and distinction from crime and contract.",
      subjectId: tortsSubject.id,
    },
  });

  const tortsUnit2 = await prisma.subjectUnit.create({
    data: {
      unitNumber: 2,
      title: "Unit II: Negligence, Strict Liability & Absolute Liability",
      summary: "Duty of care, Donoghue v. Stevenson, Rylands v. Fletcher, and M.C. Mehta Absolute Liability doctrine.",
      subjectId: tortsSubject.id,
    },
  });

  const tortsCh1 = await prisma.chapter.create({
    data: { chapterNumber: 1, title: "Foundations of Tort Law", unitId: tortsUnit1.id },
  });
  const tortsCh2 = await prisma.chapter.create({
    data: { chapterNumber: 1, title: "Liability Without Fault in India", unitId: tortsUnit2.id },
  });

  const lessonTorts1 = await prisma.lesson.create({
    data: {
      lessonNumber: 1,
      title: "What is a Tort? Injuria Sine Damno vs Damnum Sine Injuria",
      slug: "what-is-a-tort-injuria-sine-damno",
      estimatedMins: 25,
      chapterId: tortsCh1.id,
      simpleNotes:
        "A tort is a civil wrong where one person's act or omission unfairly harms another person's legal rights, and the court orders compensation (damages). Importantly, law protects legal rights—not every financial loss. If your legal right is violated even without financial loss (Injuria Sine Damno), you can sue. If you suffer financial loss without any legal right being violated (Damnum Sine Injuria), you cannot sue.",
      detailedNotes:
        "Derived from the Latin 'tortum' (twisted or crooked), a tort is a civil wrong independent of contract, remediable by an action for unliquidated damages (Salmond). Two foundational maxims govern the threshold of tortious liability:\n\n1. Injuria Sine Damno (Injury without damage): Violation of an absolute legal right without actual pecuniary loss is actionable per se. Classic authority: Ashby v. White (1703), where a qualified voter was wrongfully prevented from casting his vote; even though his preferred candidate won, his legal right to vote was infringed. In India, Bhim Singh v. State of J&K (1985) awarded ₹50,000 exemplary damages for illegal detention of an MLA.\n\n2. Damnum Sine Injuria (Damage without legal injury): Actual harm or economic loss caused without infringement of a recognised legal right is not actionable. Classic authority: Gloucester Grammar School Case (1410), where a rival schoolmaster opened a competing school nearby, causing fee reductions. Lawful competition is not a legal wrong.",
      practicalExamples:
        "Example 1: You open a modern coffee shop across the street from an existing café, and their daily sales drop by 40%. Can the old café sue you? No—this is Damnum Sine Injuria (lawful competition).\nExample 2: A polling officer wrongly refuses to let an eligible citizen vote. Even if their candidate wins anyway, the citizen can sue for violation of a legal right (Injuria Sine Damno).",
      keyProvisions: "Article 300 of the Constitution of India (suits against State); Ubi jus ibi remedium (where there is a right, there is a remedy).",
      revisionSummary:
        "• Tort = Civil wrong + Unliquidated damages + Breach of duty fixed by law.\n• Injuria Sine Damno = Actionable (Ashby v. White; Bhim Singh).\n• Damnum Sine Injuria = Not actionable (Gloucester Grammar School).",
      flashcardsJson: JSON.stringify([
        { q: "What does 'Injuria Sine Damno' mean?", a: "Infringement of a legal right without actual financial/physical damage. It IS actionable." },
        { q: "Which Indian case applied Injuria Sine Damno for illegal detention?", a: "Bhim Singh v. State of J&K (1985) 4 SCC 677." },
      ]),
    },
  });

  await prisma.lesson.create({
    data: {
      lessonNumber: 1,
      title: "Strict Liability vs Absolute Liability (M.C. Mehta Doctrine)",
      slug: "strict-vs-absolute-liability-mc-mehta",
      estimatedMins: 30,
      chapterId: tortsCh2.id,
      simpleNotes:
        "Under English law (Rylands v. Fletcher), if you keep something dangerous on your land and it escapes, you are strictly liable—unless you prove an exception like Act of God or third-party sabotage. In India, after the Bhopal Gas Tragedy and Oleum Gas Leak, the Supreme Court created a stricter rule called 'Absolute Liability': hazardous enterprises have ZERO exceptions and must pay full compensation proportional to their capacity.",
      detailedNotes:
        "1. Strict Liability (Rylands v. Fletcher, 1868): Blackburn J. laid down that a person who for his own purposes brings on his lands and collects and keeps there anything likely to do mischief if it escapes, must keep it in at his peril. Exceptions: Act of God, Plaintiff's own fault, Consent, Statutory Authority, Act of Third Party.\n\n2. Absolute Liability (M.C. Mehta v. Union of India, 1987 AIR 1086): Chief Justice P.N. Bhagwati held that Indian courts are not bound by 19th-century English exceptions. Where an enterprise is engaged in a hazardous or inherently dangerous activity, it owes an absolute and non-delegable duty to the community. No exceptions under Rylands v. Fletcher apply, and the measure of compensation must be correlated to the magnitude and capacity of the enterprise.",
      practicalExamples:
        "If a chemical factory stores toxic oleum gas and a leak injures nearby residents—even if caused by an unforeseen equipment failure or external sabotage—the enterprise is absolutely liable under Indian law without any Rylands defences.",
      keyProvisions: "Article 21 & Article 32 of the Constitution of India; Environment (Protection) Act, 1986.",
      revisionSummary:
        "• Rylands v. Fletcher (1868) = Strict Liability WITH 5 exceptions.\n• M.C. Mehta v. UOI (1987) = Absolute Liability with NO exceptions.\n• Enterprise capacity determines compensation (deterrent effect).",
      flashcardsJson: JSON.stringify([
        { q: "Who authored the M.C. Mehta Absolute Liability judgment?", a: "Chief Justice P.N. Bhagwati (1987)." },
        { q: "Are Rylands v. Fletcher exceptions available in Absolute Liability?", a: "No. Absolute liability admits no exceptions." },
      ]),
    },
  });

  // Units, Chapters, Lessons for Constitutional Law I
  const constiUnit1 = await prisma.subjectUnit.create({
    data: {
      unitNumber: 1,
      title: "Unit I: Right to Equality & Fundamental Freedoms (Arts. 14–19)",
      summary: "Reasonable classification, arbitrariness doctrine, and six fundamental freedoms.",
      subjectId: constiSubject.id,
    },
  });
  const constiUnit2 = await prisma.subjectUnit.create({
    data: {
      unitNumber: 2,
      title: "Unit II: Right to Life, Personal Liberty & Privacy (Art. 21)",
      summary: "Evolution from A.K. Gopalan to Maneka Gandhi and Puttaswamy.",
      subjectId: constiSubject.id,
    },
  });
  const constiCh1 = await prisma.chapter.create({
    data: { chapterNumber: 1, title: "Article 14 & New Doctrine of Equality", unitId: constiUnit1.id },
  });
  const constiCh2 = await prisma.chapter.create({
    data: { chapterNumber: 1, title: "Procedure Established by Law vs Due Process", unitId: constiUnit2.id },
  });

  await prisma.lesson.create({
    data: {
      lessonNumber: 1,
      title: "Article 14: Reasonable Classification & Anti-Arbitrariness",
      slug: "article-14-equality-classification",
      estimatedMins: 25,
      chapterId: constiCh1.id,
      simpleNotes:
        "Article 14 does not mean everyone must be treated identically in all situations (for instance, children and adults, or different income brackets). It means equals must be treated equally. Any classification made by the government must have a clear, logical reason connected to the law's goal, and must never be arbitrary.",
      detailedNotes:
        "Article 14 guarantees 'equality before the law' (English origin, negative concept—no special privilege) and 'equal protection of the laws' (US 14th Amendment origin, positive concept—equal treatment in equal circumstances).\n\nTwo Tests under Article 14:\n1. Old Doctrine (Reasonable Classification – State of West Bengal v. Anwar Ali Sarkar, 1952): (a) Classification must be founded on an Intelligible Differentia; and (b) Differentia must have a Rational Nexus to the object sought to be achieved.\n2. New Doctrine (Non-Arbitrariness – E.P. Royappa v. State of Tamil Nadu, 1974): Equality is a dynamic concept; equality and arbitrariness are sworn enemies.",
      practicalExamples:
        "Charging higher income tax rates to higher earners is valid under Article 14 because income brackets form an intelligible differentia rationally connected to progressive taxation. However, cancelling a public tender arbitrarily to favour one bidder violates Article 14.",
      keyProvisions: "Article 14, Article 15, Article 16 of the Constitution of India.",
      revisionSummary:
        "• Two limbs: Equality before law + Equal protection of laws.\n• Anwar Ali Sarkar = Intelligible Differentia + Rational Nexus.\n• E.P. Royappa = Anti-Arbitrariness.",
    },
  });

  await prisma.lesson.create({
    data: {
      lessonNumber: 1,
      title: "Article 21: From A.K. Gopalan to Maneka Gandhi & Puttaswamy",
      slug: "article-21-maneka-gandhi-puttaswamy",
      estimatedMins: 35,
      chapterId: constiCh2.id,
      simpleNotes:
        "Originally in 1950 (A.K. Gopalan), the Supreme Court said Article 21 only protects you if the government acts without a valid written law. In 1978 (Maneka Gandhi), the Court transformed Article 21: any law restricting your life or liberty must itself be fair, just, and reasonable—not arbitrary. In 2017 (Puttaswamy), a 9-judge bench held that Privacy is a fundamental right under Article 21.",
      detailedNotes:
        "Article 21: 'No person shall be deprived of his life or personal liberty except according to procedure established by law.'\n\n1. A.K. Gopalan v. State of Madras (1950): Narrow textual interpretation; Articles 19, 21, and 22 were treated as mutually exclusive.\n2. Maneka Gandhi v. Union of India (1978): Overruled Gopalan. Held that Articles 14, 19, and 21 form a 'Golden Triangle'. Procedure established by law must be 'fair, just and reasonable', bringing substantive due process into Indian constitutional law.\n3. Justice K.S. Puttaswamy (Retd.) v. Union of India (2017): 9-judge bench unanimously affirmed Right to Privacy as an intrinsic part of Article 21 and laid down the proportionality standard (Legality, Legitimate Aim, Proportionality, Procedural Safeguards).",
      practicalExamples:
        "If a law authorises impounding a citizen's passport without giving them a fair hearing or reasons (as happened to Maneka Gandhi), it violates Article 21 even though a statute exists, because the procedure is unfair.",
      keyProvisions: "Articles 14, 19, 21, 32 of the Constitution of India.",
      revisionSummary:
        "• Golden Triangle = Arts. 14 + 19 + 21 (Maneka Gandhi, 1978).\n• Puttaswamy (2017) = Privacy is a Fundamental Right + 4-part Proportionality Test.",
    },
  });

  // Contract Unit & Lesson
  const contractUnit1 = await prisma.subjectUnit.create({
    data: {
      unitNumber: 1,
      title: "Unit I: Formation of Contract, Offer, Acceptance & Capacity",
      summary: "Sections 2 to 12 of the Indian Contract Act, 1872.",
      subjectId: contractSubject.id,
    },
  });
  const contractCh1 = await prisma.chapter.create({
    data: { chapterNumber: 1, title: "Intention to Create Legal Relations & Minor's Agreement", unitId: contractUnit1.id },
  });
  await prisma.lesson.create({
    data: {
      lessonNumber: 1,
      title: "Agreement vs Contract & Minor's Agreement (Mohori Bibee)",
      slug: "agreement-vs-contract-mohori-bibee",
      estimatedMins: 25,
      chapterId: contractCh1.id,
      simpleNotes:
        "Every contract is an agreement, but not every agreement is a contract. An agreement becomes a contract only when it is enforceable by law (Section 2(h)). For example, a husband promising his wife a monthly allowance during a normal domestic arrangement is a social agreement, not a contract. Also, in India, a minor's agreement is completely void from the beginning (void ab initio).",
      detailedNotes:
        "Section 10 of the Indian Contract Act, 1872 requires free consent, competent parties, lawful consideration, and lawful object.\n\n1. Balfour v. Balfour (1919): Domestic agreements lack intention to create legal relations.\n2. Mohori Bibee v. Dharmodas Ghose (1903, Privy Council): Under Section 11, a person below 18 is incompetent to contract. An agreement with a minor is void ab initio—not merely voidable.",
      practicalExamples:
        "If a 16-year-old takes a loan by mortgaging property, the lender cannot enforce the mortgage against the minor because the agreement never had legal existence.",
      keyProvisions: "Sections 2(e), 2(h), 10, 11, and 68 of the Indian Contract Act, 1872.",
      revisionSummary:
        "• Contract = Agreement + Enforceability by Law (Sec 2(h)).\n• Minor's agreement = Void ab initio (Mohori Bibee, 1903).",
    },
  });

  // BNS Unit & Lesson
  const bnsUnit1 = await prisma.subjectUnit.create({
    data: {
      unitNumber: 1,
      title: "Unit I: Transition from IPC 1860 to Bharatiya Nyaya Sanhita, 2023",
      summary: "Structural changes, new offences, and Section mapping.",
      subjectId: bnsSubject.id,
    },
  });
  const bnsCh1 = await prisma.chapter.create({
    data: { chapterNumber: 1, title: "Core Principles of Criminal Liability under BNS 2023", unitId: bnsUnit1.id },
  });
  await prisma.lesson.create({
    data: {
      lessonNumber: 1,
      title: "IPC 1860 vs BNS 2023: Key Transitions & Savings Clause",
      slug: "ipc-1860-vs-bns-2023-transition",
      estimatedMins: 30,
      chapterId: bnsCh1.id,
      simpleNotes:
        "On 1 July 2024, India replaced three colonial-era criminal laws: IPC (1860) became BNS (2023), CrPC (1973) became BNSS (2023), and Indian Evidence Act (1872) became BSA (2023). However, offences committed BEFORE 1 July 2024 continue to be tried under the old IPC/CrPC/IEA, so law students must understand both frameworks accurately.",
      detailedNotes:
        "The Bharatiya Nyaya Sanhita, 2023 (358 sections, streamlined from 511 sections in IPC) introduces community service as a formal punishment (Section 4(f)), defines organised crime (Section 111) and terrorist act (Section 113), and reorganises offences against women and children upfront.\n\nCrucial Legal Accuracy Note: Section 358 of BNS saves pending trials and pre-1 July 2024 offences under IPC, 1860. Never cite an IPC section as current substantive law for post-July 2024 offences, and never apply BNS retrospectively to pre-July 2024 offences (Article 20(1) of the Constitution).",
      practicalExamples:
        "If an alleged offence occurred in May 2024, the FIR and trial are governed by IPC/CrPC. If an offence occurred in August 2024, BNS/BNSS/BSA apply.",
      keyProvisions: "Section 4, Section 103, Section 111, Section 358 of BNS 2023; Article 20(1) Constitution of India.",
      revisionSummary:
        "• Effective date of BNS/BNSS/BSA: 1 July 2024.\n• Pre-1 July 2024 offences: IPC/CrPC/IEA still govern.\n• BNS introduces Community Service & Organised Crime.",
    },
  });

  // 8. Law School Foundation Lessons (Module One — for complete beginners)
  const foundationLessons = [
    {
      order: 1,
      title: "What is Law? Understanding Rules, Justice & Society",
      slug: "foundation-what-is-law",
      simpleNotes:
        "Think of law as the shared rulebook that allows millions of strangers to live, work, trade, and resolve disagreements peacefully without resorting to force. Unlike personal morals or social etiquette, law is backed by the authority of the State and enforced by courts.",
      detailedNotes:
        "Jurisprudentially, law is a system of rules created and enforced through social or governmental institutions to regulate behaviour. In India, law derives legitimacy from the Constitution of India. It balances individual liberty with collective order, provides predictable mechanisms for dispute resolution, and protects vulnerable groups.",
      practicalExamples:
        "When you buy a train ticket, board a bus, or rent a flat, invisible legal rules govern your rights (safe travel, peaceful possession) and duties (paying fare/rent).",
      keyProvisions: "Preamble & Article 13 of the Constitution of India.",
      revisionSummary: "Law = State-backed rules + Rights & Duties + Enforceable through Courts.",
    },
    {
      order: 2,
      title: "Indian Legal System & Sources of Law",
      slug: "foundation-sources-of-indian-law",
      simpleNotes:
        "Where does Indian law come from? Four main sources: (1) The Constitution (supreme law), (2) Legislation / Statutes passed by Parliament and State Legislatures, (3) Judicial Precedents (judgments of the Supreme Court and High Courts), and (4) Valid Custom.",
      detailedNotes:
        "India follows a predominantly Common Law system blended with codified statutes. Under Article 141, the law declared by the Supreme Court of India is binding on all courts within the territory of India. Subordinate legislation (rules, regulations, notifications) is made by the executive under authority delegated by Parliament.",
      practicalExamples:
        "Right to Privacy is not written word-for-word in Article 21, but became binding law across India via Supreme Court precedent in Puttaswamy (2017).",
      keyProvisions: "Articles 13, 141, 245, 246 of the Constitution of India.",
      revisionSummary: "Four Sources: Constitution > Statutes > Precedents (Art. 141) > Custom.",
    },
    {
      order: 3,
      title: "Civil Law vs Criminal Law: The Core Difference",
      slug: "foundation-civil-vs-criminal-law",
      simpleNotes:
        "Civil law settles private disputes between individuals or organisations (like breach of contract, property, or family matters) where the goal is compensation or restoring rights. Criminal law deals with offences against society as a whole (like theft or assault) where the State prosecutes the accused for punishment.",
      detailedNotes:
        "Key distinctions:\n1. Parties: Plaintiff vs Defendant (Civil) vs State vs Accused (Criminal).\n2. Standard of Proof: Preponderance of probabilities (Civil) vs Beyond reasonable doubt (Criminal).\n3. Outcome: Damages, injunction, specific performance (Civil) vs Imprisonment, fine, community service (Criminal).",
      practicalExamples:
        "If a reckless driver hits your car, the State may prosecute them under criminal law for rash driving, while you can simultaneously file a civil claim for compensation.",
      keyProvisions: "Code of Civil Procedure, 1908 (CPC); BNS 2023 & BNSS 2023.",
      revisionSummary: "Civil = Compensation & Preponderance of Probabilities. Criminal = Punishment & Beyond Reasonable Doubt.",
    },
    {
      order: 4,
      title: "Courts & Judicial Hierarchy in India",
      slug: "foundation-judicial-hierarchy",
      simpleNotes:
        "India has a single integrated judicial system shaped like a pyramid: District & Sessions Courts at the base, High Courts at the State level in the middle, and the Supreme Court of India at the apex in New Delhi.",
      detailedNotes:
        "• Supreme Court of India (Art. 124): Original, Appellate, and Advisory (Art. 143) jurisdiction, plus Writ jurisdiction under Art. 32.\n• High Courts (Art. 214): Writ jurisdiction under Art. 226 (broader than Art. 32, covering both fundamental and other legal rights) and supervisory jurisdiction (Art. 227).\n• District & Subordinate Courts: Civil Judges / District Judges for civil matters; Judicial Magistrates (JMFC/CJM) and Sessions Judges for criminal matters.",
      practicalExamples:
        "A criminal trial for murder is heard by a Court of Session (not a Magistrate), with appeal lying to the High Court.",
      keyProvisions: "Articles 32, 124, 136, 141, 214, 226 of the Constitution of India.",
      revisionSummary: "Integrated Pyramid: Supreme Court -> High Courts -> District & Sessions / Magistrate Courts.",
    },
    {
      order: 5,
      title: "Acts, Sections, Articles, Clauses & How to Read a Bare Act",
      slug: "foundation-how-to-read-bare-acts",
      simpleNotes:
        "A 'Bare Act' is the exact, unedited text of a law passed by Parliament. The Constitution has 'Articles', while other laws (like the Contract Act or BNS) have 'Sections'. Inside a section, you'll find Sub-sections (1), Clauses (a), and Provisos ('Provided that...').",
      detailedNotes:
        "Reading a Bare Act is the single most important skill in law school:\n1. Check the Short Title, Extent, and Commencement date.\n2. Read the Definitions section (usually Section 2) carefully.\n3. Break long sections into ingredients (who, what act, what mental state, what exception).\n4. Pay special attention to 'Provisos' (exceptions/conditions) and 'Explanations' (clarifications).",
      practicalExamples:
        "When reading 'Article 21', it is a single sentence—yet every word ('person', 'life', 'personal liberty', 'procedure established by law') has been interpreted in dozens of judgments.",
      keyProvisions: "General Clauses Act, 1897.",
      revisionSummary: "Constitution = Articles. Statutes = Sections -> Sub-sections -> Clauses -> Provisos.",
    },
    {
      order: 6,
      title: "How to Read Legal Judgments & Write University Exam Answers",
      slug: "foundation-read-judgments-and-exam-answers",
      simpleNotes:
        "Don't read a 200-page judgment like a novel! Use the FIRAC method: Facts, Issues, Rule of law, Application, Conclusion. Similarly, in university law exams, use IRAC (Issue, Rule, Application, Conclusion) with exact section numbers and landmark cases.",
      detailedNotes:
        "1. Reading Judgments: Identify (a) Citation & Bench strength, (b) Material Facts, (c) Questions of Law (Issues), (d) Ratio Decidendi (binding legal principle), and (e) Obiter Dicta (incidental observations).\n2. Writing University Answers: Start with a crisp introduction, cite exact statutory provisions, explain the ratio of 2–3 relevant cases, apply them to the problem question, and conclude clearly.",
      practicalExamples:
        "In a 10-mark problem question on a minor's contract, state the Issue, cite Section 11 of ICA 1872, cite Mohori Bibee v. Dharmodas Ghose (1903), apply it to the facts, and conclude.",
      keyProvisions: "IRAC / FIRAC Legal Method.",
      revisionSummary: "Judgments = Facts, Issues, Ratio, Obiter. Exam Answers = Issue, Rule, Application, Conclusion.",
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

  // 9. Case Law Library (Verified Landmark Indian Judgments)
  const judgmentsData = [
    {
      caseName: "Kesavananda Bharati v. State of Kerala",
      slug: "kesavananda-bharati-v-state-of-kerala",
      court: "Supreme Court of India",
      judgmentDate: "1973-04-24",
      year: 1973,
      primaryCitation: "(1973) 4 SCC 225 / AIR 1973 SC 1461",
      backgroundFacts:
        "Swami Kesavananda Bharati, head of the Edneer Mutt in Kerala, challenged Kerala land reform laws restricting management of religious property, leading a 13-judge Constitution Bench to examine the scope of Parliament's amending power under Article 368.",
      legalIssues:
        "Whether Parliament's power to amend the Constitution under Article 368 is unlimited, or subject to implied limitations.",
      argumentsSummary:
        "Petitioners argued that Fundamental Rights and essential constitutional features cannot be destroyed by amendment. The Union argued Parliament's constituent power under Article 368 is plenary.",
      relevantProvisions: "Articles 13, 25, 26, 31, and 368 of the Constitution of India.",
      courtDecision:
        "By a 7:6 majority, the Supreme Court held that Parliament can amend any part of the Constitution, including Fundamental Rights, provided it does not alter or destroy the 'Basic Structure' of the Constitution.",
      ratioDecidendi:
        "Article 368 does not empower Parliament to abrogate or destroy the Basic Structure or essential features of the Constitution (such as supremacy of the Constitution, judicial review, federalism, secularism, and democracy).",
      obiterDicta:
        "Various judges illustrated non-exhaustive lists of basic features without creating a closed list.",
      legalPrinciples: "Basic Structure Doctrine; Limits on Constituent Power; Judicial Review.",
      importance:
        "The single most important constitutional decision in Indian history, preserving constitutional supremacy against arbitrary constitutional amendments.",
      examRelevance: "High Priority — Constitutional Law I & II, Judiciary & AIBE.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "Maneka Gandhi v. Union of India",
      slug: "maneka-gandhi-v-union-of-india",
      court: "Supreme Court of India",
      judgmentDate: "1978-01-25",
      year: 1978,
      primaryCitation: "(1978) 1 SCC 248 / AIR 1978 SC 597",
      backgroundFacts:
        "Maneka Gandhi's passport was impounded by the Government of India under Section 10(3)(c) of the Passports Act, 1967 in 'public interest' without disclosing reasons or granting a prior hearing.",
      legalIssues:
        "Whether 'procedure established by law' under Article 21 means any enacted procedure or a fair, just, and reasonable procedure, and whether Articles 14, 19, and 21 are interconnected.",
      argumentsSummary:
        "Petitioner contended impounding without reasons violated natural justice and Articles 14, 19(1)(a)/(g), and 21. The State relied on A.K. Gopalan.",
      relevantProvisions: "Articles 14, 19, 21 of the Constitution of India; Section 10(3)(c), Passports Act, 1967.",
      courtDecision:
        "7-judge bench overruled A.K. Gopalan's compartmentalised reading and held that procedure under Article 21 must be right, just, and fair, not arbitrary, fanciful, or oppressive.",
      ratioDecidendi:
        "Articles 14, 19, and 21 are not mutually exclusive but form an interconnected 'Golden Triangle'. Any law depriving personal liberty must satisfy the test of reasonableness and natural justice.",
      obiterDicta: "Right to travel abroad is part of personal liberty under Article 21.",
      legalPrinciples: "Golden Triangle (Arts. 14-19-21); Substantive Due Process; Audi Alteram Partem.",
      importance:
        "Transformed Article 21 into the fountainhead of implied fundamental rights in India.",
      examRelevance: "Core Landmark — Constitutional Law I, Administrative Law.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "Justice K.S. Puttaswamy (Retd.) v. Union of India",
      slug: "justice-ks-puttaswamy-v-union-of-india",
      court: "Supreme Court of India",
      judgmentDate: "2017-08-24",
      year: 2017,
      primaryCitation: "(2017) 10 SCC 1",
      backgroundFacts:
        "Retired High Court Judge Justice K.S. Puttaswamy challenged the constitutional validity of the Aadhaar biometric scheme on the ground that it violated the fundamental right to privacy.",
      legalIssues:
        "Whether the Constitution of India guarantees a fundamental right to privacy under Article 21 and Part III.",
      argumentsSummary:
        "Union argued privacy was not an enumerated right and relied on M.P. Sharma (1954) and Kharak Singh (1962). Petitioners argued privacy is integral to dignity and liberty.",
      relevantProvisions: "Articles 14, 19, 21 of the Constitution of India.",
      courtDecision:
        "A 9-judge Constitution Bench unanimously held that the Right to Privacy is protected as an intrinsic part of the right to life and personal liberty under Article 21 and Part III.",
      ratioDecidendi:
        "Privacy is a constitutionally protected fundamental right. Any State invasion must satisfy a 4-fold proportionality test: legality (existence of law), legitimate state aim, proportionality, and procedural safeguards.",
      obiterDicta: "Observations on informational privacy and data protection framework.",
      legalPrinciples: "Fundamental Right to Privacy; Proportionality Standard; Informational Self-Determination.",
      importance:
        "Overruled M.P. Sharma and Kharak Singh and laid the constitutional foundation for India's data protection regime.",
      examRelevance: "High Priority — Constitutional Law, IT & Privacy Law.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: constiSubject.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "M.C. Mehta v. Union of India (Oleum Gas Leak Case)",
      slug: "mc-mehta-v-union-of-india-oleum",
      court: "Supreme Court of India",
      judgmentDate: "1986-12-20",
      year: 1986,
      primaryCitation: "(1987) 1 SCC 395 / AIR 1987 SC 1086",
      backgroundFacts:
        "Oleum gas leaked from Shriram Foods and Fertilizers Industries in Delhi, affecting workers and the public, shortly after the Bhopal Gas Tragedy.",
      legalIssues:
        "What is the measure of liability of an enterprise engaged in a hazardous or inherently dangerous industry?",
      argumentsSummary:
        "Shriram argued strict liability exceptions under Rylands v. Fletcher should apply.",
      relevantProvisions: "Articles 21 and 32 of the Constitution of India.",
      courtDecision:
        "5-judge bench formulated the indigenous Indian rule of 'Absolute Liability', holding hazardous enterprises strictly and non-delegably liable without any exceptions.",
      ratioDecidendi:
        "Where an enterprise is engaged in a hazardous or inherently dangerous activity and harm results to anyone on account of an accident, the enterprise is strictly and absolutely liable to compensate all affected persons without any exceptions.",
      obiterDicta: "Compensation must correlate to the magnitude and capacity of the enterprise.",
      legalPrinciples: "Absolute Liability; Polluter Pays; Deep Pocket Theory.",
      importance:
        "Replaced colonial Rylands v. Fletcher exceptions for hazardous industries in India.",
      examRelevance: "Core Landmark — Law of Torts, Environmental Law.",
      originalUrl: "https://main.sci.gov.in/judgments",
      subjectId: tortsSubject.id,
      legalSourceId: sciSource.id,
    },
    {
      caseName: "Mohori Bibee v. Dharmodas Ghose",
      slug: "mohori-bibee-v-dharmodas-ghose",
      court: "Privy Council",
      judgmentDate: "1903-03-04",
      year: 1903,
      primaryCitation: "(1903) ILR 30 Cal 539 (PC)",
      backgroundFacts:
        "Dharmodas Ghose, a minor, mortgaged his property to a moneylender (Brahmo Dutt) to secure a loan. The moneylender's agent knew he was a minor.",
      legalIssues:
        "Whether an agreement entered into by a minor is voidable or void ab initio under Section 11 of the Indian Contract Act, 1872.",
      argumentsSummary:
        "The moneylender argued the minor's contract was merely voidable or that restitution under Sections 64/65 should apply.",
      relevantProvisions: "Sections 10, 11, 64, 65, and 68 of the Indian Contract Act, 1872.",
      courtDecision:
        "The Privy Council held that a minor's agreement is absolutely void ab initio (void from the very beginning), not merely voidable.",
      ratioDecidendi:
        "Under Section 11 of the Indian Contract Act, 1872, a person incompetent to contract cannot make a contract at all; hence Sections 64 and 65 (which presuppose a contract) do not apply.",
      obiterDicta: "Equitable restitution does not compel a minor to repay money where there was no fraud by the minor.",
      legalPrinciples: "Capacity to Contract; Minor's Agreement Void Ab Initio.",
      importance:
        "Foundational authority on contractual capacity in India for over a century.",
      examRelevance: "Core Landmark — Law of Contract I.",
      subjectId: contractSubject.id,
    },
  ];

  for (const j of judgmentsData) {
    await prisma.judgment.upsert({
      where: { slug: j.slug },
      update: {},
      create: j,
    });
  }

  // 10. Question Banks & Sample Examinations
  const constiBank = await prisma.questionBank.create({
    data: {
      title: "Constitutional Law I — Core Question Bank (Sample Practice)",
      subjectId: constiSubject.id,
    },
  });

  await prisma.question.createMany({
    data: [
      {
        questionBankId: constiBank.id,
        unitId: constiUnit1.id,
        questionType: "MCQ",
        marks: 2,
        prompt: "Which Supreme Court judgment propounded the 'New Doctrine' that equality under Article 14 is antithetical to arbitrariness?",
        optionsJson: JSON.stringify([
          "State of West Bengal v. Anwar Ali Sarkar",
          "E.P. Royappa v. State of Tamil Nadu",
          "A.K. Gopalan v. State of Madras",
          "Shankari Prasad v. Union of India",
        ]),
        correctOption: 1,
        modelAnswer: "E.P. Royappa v. State of Tamil Nadu (1974)",
        explanation: "Justice P.N. Bhagwati in E.P. Royappa (1974) held that equality is a dynamic concept and 'equality and arbitrariness are sworn enemies'.",
        isSamplePyq: true,
        pyqLabel: "Sample Practice Question",
        difficulty: "MEDIUM",
      },
      {
        questionBankId: constiBank.id,
        unitId: constiUnit2.id,
        questionType: "MCQ",
        marks: 2,
        prompt: "Which three Articles of the Constitution of India are collectively referred to as the 'Golden Triangle' in Maneka Gandhi v. Union of India?",
        optionsJson: JSON.stringify([
          "Articles 12, 13, and 32",
          "Articles 14, 19, and 21",
          "Articles 15, 16, and 17",
          "Articles 20, 21, and 22",
        ]),
        correctOption: 1,
        modelAnswer: "Articles 14, 19, and 21",
        explanation: "In Maneka Gandhi (1978), the Supreme Court held that a law affecting personal liberty under Art. 21 must also satisfy Art. 19 and Art. 14.",
        isSamplePyq: true,
        pyqLabel: "Sample Practice Question",
        difficulty: "EASY",
      },
      {
        questionBankId: constiBank.id,
        unitId: constiUnit2.id,
        questionType: "MCQ",
        marks: 2,
        prompt: "How many judges constituted the Bench in Justice K.S. Puttaswamy (Retd.) v. Union of India (2017)?",
        optionsJson: JSON.stringify([
          "5 Judges",
          "7 Judges",
          "9 Judges",
          "13 Judges",
        ]),
        correctOption: 2,
        modelAnswer: "9 Judges",
        explanation: "A 9-judge Constitution Bench unanimously affirmed privacy as a fundamental right under Article 21.",
        isSamplePyq: true,
        pyqLabel: "Sample Practice Question",
        difficulty: "EASY",
      },
      {
        questionBankId: constiBank.id,
        unitId: constiUnit1.id,
        questionType: "MCQ",
        marks: 2,
        prompt: "In Kesavananda Bharati v. State of Kerala (1973), what was the majority ratio by which the Basic Structure Doctrine was laid down?",
        optionsJson: JSON.stringify([
          "6:5",
          "7:6",
          "9:4",
          "11:2",
        ]),
        correctOption: 1,
        modelAnswer: "7:6",
        explanation: "A 13-judge bench decided by a narrow 7:6 majority that Parliament cannot destroy the Basic Structure of the Constitution.",
        isSamplePyq: true,
        pyqLabel: "Sample Practice Question",
        difficulty: "MEDIUM",
      },
    ],
  });

  const tortsBank = await prisma.questionBank.create({
    data: {
      title: "Law of Torts — Core Question Bank (Sample Practice)",
      subjectId: tortsSubject.id,
    },
  });

  await prisma.question.createMany({
    data: [
      {
        questionBankId: tortsBank.id,
        unitId: tortsUnit1.id,
        questionType: "MCQ",
        marks: 2,
        prompt: "The maxim 'Injuria Sine Damno' is best illustrated by which of the following cases?",
        optionsJson: JSON.stringify([
          "Gloucester Grammar School Case",
          "Ashby v. White",
          "Mogul Steamship Co. v. McGregor Gow & Co.",
          "Rylands v. Fletcher",
        ]),
        correctOption: 1,
        modelAnswer: "Ashby v. White (1703)",
        explanation: "In Ashby v. White, the plaintiff's legal right to vote was violated even though he suffered no financial loss.",
        isSamplePyq: true,
        pyqLabel: "Sample Practice Question",
        difficulty: "EASY",
      },
      {
        questionBankId: tortsBank.id,
        unitId: tortsUnit2.id,
        questionType: "MCQ",
        marks: 2,
        prompt: "Under the Absolute Liability principle in M.C. Mehta v. Union of India (1987), which of the following defences is available to a hazardous enterprise?",
        optionsJson: JSON.stringify([
          "Act of God (Vis Major)",
          "Act of a Third Party",
          "Plaintiff's own fault",
          "None of the above — no exceptions apply",
        ]),
        correctOption: 3,
        modelAnswer: "None of the above — no exceptions apply",
        explanation: "M.C. Mehta deliberately excluded all Rylands v. Fletcher exceptions for hazardous industries.",
        isSamplePyq: true,
        pyqLabel: "Sample Practice Question",
        difficulty: "MEDIUM",
      },
    ],
  });

  await prisma.examination.create({
    data: {
      title: "Constitutional Law I — Unit Test (Sample Practice)",
      mode: "UNIT_TEST",
      durationMins: 15,
      totalMarks: 8,
      negativeMarking: 0,
      isSamplePaper: true,
      subjectId: constiSubject.id,
      semesterId: sem2.id,
      isPublished: true,
    },
  });

  await prisma.examination.create({
    data: {
      title: "Law of Torts — Practice Quiz (Sample)",
      mode: "PRACTICE",
      durationMins: 10,
      totalMarks: 4,
      negativeMarking: 0,
      isSamplePaper: true,
      subjectId: tortsSubject.id,
      semesterId: sem1.id,
      isPublished: true,
    },
  });

  // 11. Moot Court Scenarios & Drafting Templates
  await prisma.mootScenario.create({
    data: {
      title: "Aarav Verma v. Union of India (Educational Simulation — Digital Privacy & Surveillance)",
      areaOfLaw: "Constitutional Law & Digital Privacy",
      difficulty: "INTERMEDIATE",
      facts:
        "EDUCATIONAL SIMULATION: The State of Indraprastha enacted the Urban Safety Automated Facial Recognition Rules, 2026 under an executive notification without specific statutory backing, mandating continuous AI facial scanning in all public metro stations and retaining biometric logs for 5 years. Aarav Verma, a university student, challenges this before the Supreme Court under Article 32.",
      legalIssues:
        "1. Whether the writ petition under Article 32 is maintainable.\n2. Whether executive rules mandating mass facial recognition without a parent statutory law violate Article 21 under the Puttaswamy proportionality test.",
      petitionerBrief:
        "Argue that under Puttaswamy (2017), the first prong of proportionality is 'Legality' (existence of a valid enacted law, not mere executive rules), and 5-year retention fails necessity and proportionality.",
      respondentBrief:
        "Argue national security and public order as legitimate state aims, and contend that anonymised transit logs are minimally intrusive.",
      relevantAuthorities: "Article 21, Article 32; Justice K.S. Puttaswamy v. Union of India (2017) 10 SCC 1; Maneka Gandhi v. Union of India (1978) 1 SCC 248.",
      isSimulation: true,
    },
  });

  await prisma.mootScenario.create({
    data: {
      title: "Meera Logistics Pvt. Ltd. v. GreenChem Industries (Educational Simulation — Hazardous Escape)",
      areaOfLaw: "Law of Torts & Environmental Liability",
      difficulty: "BEGINNER",
      facts:
        "EDUCATIONAL SIMULATION: GreenChem Industries stored industrial ammonia in an industrial zone. During an unprecedented cloudburst (Act of God), a storage valve ruptured and ammonia fumes damaged Meera Logistics' adjacent warehouse and injured three workers.",
      legalIssues:
        "Whether GreenChem can claim the 'Act of God' defence under Rylands v. Fletcher, or is governed by Absolute Liability under M.C. Mehta.",
      petitionerBrief: "Rely on M.C. Mehta v. Union of India (1987) to establish that no Rylands exceptions apply to hazardous enterprises.",
      respondentBrief: "Argue reasonable care and attempt to distinguish industrial storage from inherently dangerous operations.",
      relevantAuthorities: "M.C. Mehta v. Union of India (1987); Rylands v. Fletcher (1868).",
      isSimulation: true,
    },
  });

  await prisma.draftingTemplate.createMany({
    data: [
      {
        title: "Legal Notice under Section 80 CPC / Consumer Dispute",
        category: "LEGAL_NOTICE",
        description: "Practice drafting a formal pre-litigation legal notice setting out material facts, legal breach, and a 15-day cure period.",
        structureGuide: "1. Sender & Advocate Details\n2. Date & Mode (Registered Post AD / Email)\n3. Recipient Details\n4. 'Under instructions from my client...'\n5. Chronological Facts\n6. Statutory Violation\n7. Specific Demand & Timeframe\n8. Signature",
        starterTemplate: "LEGAL NOTICE\n\nDate: [DD/MM/YYYY]\nTo,\n[Recipient Name & Address]\n\nSubject: Legal Notice for [Breach of Contract / Deficiency in Service]\n\nSir/Madam,\n\nUnder instructions from and on behalf of my client, [Client Name], I hereby serve upon you the following Legal Notice:\n\n1. That my client...\n2. That...\n\nYou are hereby called upon to [remedy/pay] within 15 days of receipt of this notice, failing which my client shall be constrained to initiate appropriate civil/consumer proceedings at your risk as to costs.\n\n[Advocate Name]\nEnrollment No. [Sample]",
      },
      {
        title: "Writ Petition Synopsis & Prayer (Article 226 / Article 32)",
        category: "WRIT_PETITION",
        description: "Structure a High Court Writ Petition under Article 226 with Synopsis, List of Dates, Grounds, and Prayer.",
        structureGuide: "1. Court Heading & Cause Title\n2. Synopsis & List of Dates\n3. Jurisdiction & Maintainability\n4. Facts of the Case\n5. Questions of Law\n6. Grounds (A, B, C...)\n7. Prayer Clause\n8. Verification Affidavit",
        starterTemplate: "IN THE HIGH COURT OF [STATE] AT [CITY]\nWRIT PETITION (CIVIL) NO. ____ OF 2026\n\nIN THE MATTER OF:\n[Petitioner Name] ... Petitioner\nVERSUS\n[State / Authority] ... Respondent\n\nPETITION UNDER ARTICLE 226 OF THE CONSTITUTION OF INDIA\n\nMOST RESPECTFULLY SHOWETH:\n1. That the Petitioner is a citizen of India...\n\nGROUNDS:\nA. Because the impugned action is arbitrary and violative of Article 14...\n\nPRAYER:\nIt is therefore most respectfully prayed that this Hon'ble Court may be pleased to issue a Writ of Mandamus/Certiorari...",
      },
      {
        title: "Structured Case Brief (FIRAC Format)",
        category: "CASE_BRIEF",
        description: "Standard law school case brief template for summarizing Supreme Court and High Court judgments.",
        structureGuide: "1. Case Name & Citation\n2. Court & Bench\n3. Material Facts\n4. Issues\n5. Ratio Decidendi\n6. Obiter Dicta\n7. Significance",
        starterTemplate: "CASE BRIEF\n\nCase Name:\nCitation:\nCourt & Bench:\n\n1. Material Facts:\n\n2. Legal Issues:\n\n3. Arguments of Parties:\n\n4. Decision & Ratio Decidendi:\n\n5. Obiter Dicta & Significance:",
      },
    ],
  });

  // 12. Career Opportunities (Clearly marked Sample)
  await prisma.careerOpportunity.createMany({
    data: [
      {
        title: "Judicial Clerkship & Research Assistantship (Sample Listing)",
        organization: "High Court Chambers — Constitutional & Civil Bench (Sample)",
        category: "JUDICIARY",
        location: "New Delhi / Hybrid",
        stipend: "₹25,000 / month (Sample)",
        deadline: "2027-01-31",
        description: "Sample educational listing: Assist with case-law research, bench memos, and statutory comparison (BNS/BNSS/BSA).",
        isSample: true,
      },
      {
        title: "Corporate & M&A Legal Internship (Sample Listing)",
        organization: "LexBridge Corporate Partners (Sample Firm)",
        category: "CORPORATE",
        location: "Mumbai / Bengaluru",
        stipend: "₹15,000 / month (Sample)",
        deadline: "2027-02-15",
        description: "Sample educational listing: Due diligence, contract review under Indian Contract Act & Companies Act, 2013.",
        isSample: true,
      },
      {
        title: "Trial & Appellate Litigation Chambers Internship (Sample Listing)",
        organization: "Chambers of Senior Advocate (Sample)",
        category: "LITIGATION",
        location: "Hyderabad / Chennai",
        stipend: "₹10,000 / month (Sample)",
        deadline: "2027-02-28",
        description: "Sample educational listing: Courtroom observation, drafting plaints, written statements, and writ petitions.",
        isSample: true,
      },
    ],
  });

  // 13. Legal Knowledge Hub Updates
  await prisma.legalUpdate.createMany({
    data: [
      {
        title: "Case of the Week: Understanding the Proportionality Standard under Puttaswamy (2017)",
        category: "CONSTITUTIONAL",
        summary: "A structured breakdown of the 4-prong proportionality test (Legality, Legitimate Aim, Suitability/Necessity, and Balancing) used by Indian Constitutional Courts to test State restrictions on Fundamental Rights.",
        publicationDate: "2026-12-10",
        sourceName: "Supreme Court of India — Official Judgments",
        sourceUrl: "https://main.sci.gov.in/judgments",
        issuingAuthority: "Supreme Court of India",
        jurisdiction: "India",
        relatedSubject: "Constitutional Law I",
        isCaseOfTheWeek: true,
      },
      {
        title: "Criminal Law Transition Guide: BNS 2023, BNSS 2023 & BSA 2023",
        category: "LEGISLATION",
        summary: "Reference guide for law students distinguishing pre-1 July 2024 offences (governed by IPC 1860, CrPC 1973, IEA 1872) from post-1 July 2024 offences governed by the three new Sanhitas.",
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
        summary: "Ratio Decidendi is the binding legal principle necessary to decide the dispute before the court. Obiter Dicta are observations made 'by the way'—persuasive, not binding under Article 141.",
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

  // 14. Users (Student, Faculty, Admin)
  const studentHash = await bcrypt.hash("Student@123", 10);
  const facultyHash = await bcrypt.hash("Faculty@123", 10);
  const adminHash = await bcrypt.hash("Admin@123", 10);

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
      academicYearId: year1.id,
      semesterId: sem1.id,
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
      fullName: "Dr. Meenakshi Iyer (Admin)",
      emailVerified: true,
      roleId: adminRole.id,
    },
  });

  // Seed initial student progress, study plan, assignment, notification, community post
  await prisma.studentProgress.upsert({
    where: { userId_lessonId: { userId: studentUser.id, lessonId: lessonTorts1.id } },
    update: {},
    create: {
      userId: studentUser.id,
      lessonId: lessonTorts1.id,
      status: "COMPLETED",
      timeSpentMins: 25,
      completedAt: new Date(),
    },
  });

  await prisma.studyPlan.createMany({
    data: [
      {
        userId: studentUser.id,
        title: "Revise Injuria Sine Damno & Ashby v. White",
        scheduledDate: "2026-12-13",
        durationMins: 30,
        taskType: "REVISION",
        status: "COMPLETED",
        subjectId: tortsSubject.id,
      },
      {
        userId: studentUser.id,
        title: "Complete Lesson: Strict vs Absolute Liability (M.C. Mehta)",
        scheduledDate: "2026-12-13",
        durationMins: 40,
        taskType: "LESSON",
        status: "PENDING",
        subjectId: tortsSubject.id,
      },
      {
        userId: studentUser.id,
        title: "Attempt Constitutional Law I Unit Practice Quiz",
        scheduledDate: "2026-12-14",
        durationMins: 20,
        taskType: "MOCK_TEST",
        status: "PENDING",
        subjectId: constiSubject.id,
      },
    ],
  });

  await prisma.assignment.create({
    data: {
      userId: studentUser.id,
      title: "Case Comment on M.C. Mehta v. Union of India (1987)",
      dueDate: "2026-12-20",
      status: "PENDING",
      subjectId: tortsSubject.id,
    },
  });

  await prisma.notification.create({
    data: {
      userId: studentUser.id,
      title: "Welcome to NyayaSetu",
      message: "Your Semester I academic workspace is ready. Start with Law School Foundation or your core subjects.",
      type: "SYSTEM",
    },
  });

  await prisma.communityPost.create({
    data: {
      userId: studentUser.id,
      title: "How to remember IPC vs BNS section mappings for Semester Exams?",
      content: "For criminal law answers, should we mention both BNS 2023 and the corresponding old IPC 1860 section? I found that writing the BNS section first with '(formerly IPC Sec. ...)' keeps answers crisp and accurate.",
      category: "SUBJECT_DISCUSSION",
      subjectId: bnsSubject.id,
      semesterId: sem3.id,
    },
  });

  console.log("NyayaSetu database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
