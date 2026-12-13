import { PrismaClient } from "@prisma/client";

interface UnitExpansion {
  subjectCode: string;
  units: {
    unitNumber: number;
    title: string;
    summary: string;
    chapterTitle: string;
    lessons: {
      lessonNumber: number;
      title: string;
      slug: string;
      simpleNotes: string;
      detailedNotes: string;
      practicalExamples: string;
      keyProvisions: string;
      revisionSummary: string;
    }[];
  }[];
}

const EXPANSIONS: UnitExpansion[] = [
  {
    subjectCode: "LAW-101",
    units: [
      {
        unitNumber: 2,
        title: "Unit II: General Defences & Vicarious Liability",
        summary: "Volenti non fit injuria, Act of God, Inevitable Accident, Statutory Authority, Master-Servant & State Liability.",
        chapterTitle: "Defences & Vicarious Liability",
        lessons: [
          {
            lessonNumber: 1,
            title: "Volenti Non Fit Injuria, Act of God & Statutory Authority",
            slug: "torts-unit2-general-defences",
            simpleNotes: "If you voluntarily consent to a known risk (like watching a cricket match or signing up for a contact sport), you cannot sue for ordinary injuries arising from that risk (Volenti non fit injuria). Other key defences include Act of God (Vis Major — extraordinary natural events), Inevitable Accident, and Statutory Authority.",
            detailedNotes: "1. Volenti non fit injuria requires free consent and full knowledge of the risk (Hall v. Brooklands Auto Racing Club). Exception: Rescue cases (Haynes v. Harwood, 1935) — a rescuer who acts out of moral/legal duty is not barred by volenti.\n2. Act of God (Nichols v. Marsland, 1876): Extraordinary, unforeseeable natural forces.\n3. Statutory Authority (Vaughan v. Taff Vale Railway Co.): Acts expressly authorised by Parliament do not give rise to tortious liability if performed without negligence.",
            practicalExamples: "A spectator hit by a six hit into the stands cannot sue the cricket stadium. However, a bystander injured while rescuing a child from a runaway horse can recover damages.",
            keyProvisions: "Maxim: Volenti non fit injuria; Scienti non est volenti (mere knowledge is not consent).",
            revisionSummary: "• Volenti = Free consent + knowledge (Rescue cases excluded).\n• Act of God = Unprecedented natural event.\n• Statutory Authority = Parliamentary mandate.",
          },
          {
            lessonNumber: 2,
            title: "Vicarious Liability: Master-Servant & State Liability (Art. 300)",
            slug: "torts-unit2-vicarious-liability",
            simpleNotes: "Under Vicarious Liability (Qui facit per alium facit per se — he who acts through another acts himself), an employer is liable for torts committed by an employee 'in the course of employment'. For the Indian State, Article 300 and Supreme Court rulings distinguish sovereign from non-sovereign functions, while awarding public-law compensation for Fundamental Right violations.",
            detailedNotes: "1. Master-Servant: Control & Integration tests distinguish servant from independent contractor. Course of employment includes authorised acts done in an unauthorised/negligent manner (Century Insurance Co. v. Northern Ireland Road Transport Board).\n2. State Liability in India: Kasturi Lal v. State of UP (1965) recognised sovereign immunity for police custody, whereas N. Nagendra Rao v. State of AP (1994) and Rudul Sah v. State of Bihar (1983) narrowed sovereign immunity to core sovereign acts and awarded constitutional compensation under Arts. 32/226.",
            practicalExamples: "If a delivery company's driver causes an accident while delivering parcels, the company is vicariously liable even if the driver was speeding against company rules.",
            keyProvisions: "Article 300 of the Constitution of India; Qui facit per alium facit per se; Respondeat Superior.",
            revisionSummary: "• Employer liable for employee's torts in course of employment.\n• N. Nagendra Rao (1994) curtailed sovereign immunity for commercial/welfare acts.",
          },
        ],
      },
      {
        unitNumber: 3,
        title: "Unit III: Negligence, Res Ipsa Loquitur & Contributory Negligence",
        summary: "Duty of care (Donoghue v. Stevenson), breach, causation, remoteness of damage, and nervous shock.",
        chapterTitle: "Law of Negligence",
        lessons: [
          {
            lessonNumber: 1,
            title: "Duty of Care, Neighbour Principle & Res Ipsa Loquitur",
            slug: "torts-unit3-negligence-donoghue",
            simpleNotes: "Negligence has three elements: (1) Duty of care owed to the plaintiff, (2) Breach of that duty, and (3) Resulting damage. In Donoghue v. Stevenson (1932), Lord Atkin laid down the 'Neighbour Principle': you must take reasonable care to avoid acts that you can reasonably foresee would injure your neighbour.",
            detailedNotes: "1. Duty of Care: Donoghue v. Stevenson (1932) AC 562.\n2. Standard of Care: Reasonable prudent person (Blyth v. Birmingham Waterworks).\n3. Res Ipsa Loquitur ('the thing speaks for itself'): Shifts evidentiary burden where the instrument causing harm was under defendant's exclusive control and the accident would not ordinarily occur without negligence (Municipal Corporation of Delhi v. Subhagwanti, 1966 — clock tower collapse).",
            practicalExamples: "If a surgeon leaves a surgical sponge inside a patient's abdomen, Res Ipsa Loquitur applies—the patient need not prove exact internal steps of negligence.",
            keyProvisions: "Neighbour Principle (Donoghue v. Stevenson); MCD v. Subhagwanti (AIR 1966 SC 1750).",
            revisionSummary: "• Negligence = Duty + Breach + Foreseeable Damage.\n• Res Ipsa Loquitur = Facts speak for themselves.",
          },
        ],
      },
      {
        unitNumber: 4,
        title: "Unit IV: Specific Torts — Defamation, Nuisance & Trespass",
        summary: "Libel vs Slander, defences to defamation, public vs private nuisance, assault, battery, and false imprisonment.",
        chapterTitle: "Defamation, Nuisance & Trespass to Person",
        lessons: [
          {
            lessonNumber: 1,
            title: "Defamation (Libel vs Slander) & Nuisance",
            slug: "torts-unit4-defamation-nuisance",
            simpleNotes: "Defamation is publishing a false statement that lowers a person's reputation in the eyes of right-thinking members of society. Libel is in permanent form (print, online post, video); Slander is transient (spoken words). Nuisance is unlawful interference with a person's use or enjoyment of land.",
            detailedNotes: "1. Essentials of Defamation: (a) Statement must be defamatory, (b) Refer to plaintiff, (c) Published to a third party. Defences: Justification (Truth), Fair Comment on matter of public interest, Privilege (Absolute & Qualified).\n2. Nuisance: Public Nuisance (crime + special damage tort, Sec. 270 BNS) vs Private Nuisance (unreasonable interference with enjoyment of land — noise, smoke, vibrations).",
            practicalExamples: "Writing a false accusation of theft against a colleague in a WhatsApp group is Libel (permanent electronic publication).",
            keyProvisions: "Section 356 BNS 2023 (Criminal Defamation, formerly Sec. 499 IPC); Section 91 CPC (Public Nuisance).",
            revisionSummary: "• Defamation = False + Publication + Reputation harm.\n• Defences = Truth, Fair Comment, Privilege.",
          },
        ],
      },
      {
        unitNumber: 5,
        title: "Unit V: Consumer Protection Act, 2019",
        summary: "Definition of Consumer, Deficiency in Service, Product Liability, E-Commerce, CCPA, and Three-Tier Commissions.",
        chapterTitle: "Consumer Protection Framework",
        lessons: [
          {
            lessonNumber: 1,
            title: "Consumer Rights, Product Liability & Three-Tier Redressal",
            slug: "torts-unit5-consumer-protection-2019",
            simpleNotes: "The Consumer Protection Act, 2019 protects buyers of goods and services (including online e-commerce) against unfair trade practices, misleading ads, and defective products. Complaints can be filed in District, State, or National Consumer Commissions depending on the value paid.",
            detailedNotes: "1. Consumer (Sec. 2(7)): Includes offline & online buyers; excludes purchases for commercial purpose (except self-employment).\n2. Product Liability (Secs. 82–87): Holds product manufacturers, service providers, and sellers strictly liable for harm caused by defective products.\n3. Pecuniary Jurisdiction (2021 Rules): District Commission (up to ₹50 lakh), State Commission (₹50 lakh – ₹2 crore), National Commission (above ₹2 crore).",
            practicalExamples: "If a defective pressure cooker explodes and injures a buyer, the manufacturer faces product liability action before the District Consumer Commission.",
            keyProvisions: "Sections 2(7), 10 (CCPA), 34, 47, 58, and 82–87 of the Consumer Protection Act, 2019.",
            revisionSummary: "• District (≤₹50L) -> State (₹50L–₹2Cr) -> NCDRC (>₹2Cr).\n• CPA 2019 covers e-commerce & product liability.",
          },
        ],
      },
    ],
  },
  {
    subjectCode: "LAW-102",
    units: [
      {
        unitNumber: 2,
        title: "Unit II: Consideration & Privity of Contract",
        summary: "Section 2(d), Past/Executed/Executory consideration, Privity of Contract (Tweddle v. Atkinson), and Section 25 exceptions.",
        chapterTitle: "Consideration & Exceptions",
        lessons: [
          {
            lessonNumber: 1,
            title: "Doctrine of Consideration, Privity & Section 25 Exceptions",
            slug: "contract-unit2-consideration-privity",
            simpleNotes: "Consideration means 'something in return' (quid pro quo). Generally, an agreement without consideration is void (Section 25). However, Indian law recognises three exceptions: (1) Written & registered agreement out of natural love and affection between near relatives, (2) Promise to compensate past voluntary service, and (3) Written promise to pay a time-barred debt.",
            detailedNotes: "In India, consideration may move from the promisee or any other person (Chinnaya v. Ramayya, 1882), unlike English law (Tweddle v. Atkinson). Under Section 25, adequacy of consideration is not required as long as consent is free.",
            practicalExamples: "An elder brother executes a registered written deed promising maintenance to his younger brother out of natural love and affection—this is enforceable under Sec. 25(1).",
            keyProvisions: "Sections 2(d) and 25 of the Indian Contract Act, 1872.",
            revisionSummary: "• Consideration can move from a third party in India (Chinnaya v. Ramayya).\n• Sec. 25 exceptions: Natural love, Past voluntary service, Time-barred debt.",
          },
        ],
      },
      {
        unitNumber: 3,
        title: "Unit III: Free Consent & Void Agreements",
        summary: "Coercion, Undue Influence, Fraud, Misrepresentation, Mistake, and Agreements in Restraint of Trade/Wagering.",
        chapterTitle: "Vitiating Factors & Void Agreements",
        lessons: [
          {
            lessonNumber: 1,
            title: "Coercion, Undue Influence, Fraud & Restraint of Trade",
            slug: "contract-unit3-free-consent-void",
            simpleNotes: "Consent is not free if caused by Coercion (Sec. 15), Undue Influence (Sec. 16 — dominating will), Fraud (Sec. 17 — intentional deceit), Misrepresentation (Sec. 18 — innocent false statement), or Mistake (Secs. 20–22). Agreements in restraint of trade are void under Section 27.",
            detailedNotes: "1. Voidable Contracts (Sec. 19/19A): Coercion, Undue Influence, Fraud, Misrepresentation make the contract voidable at the option of the aggrieved party.\n2. Bilateral Mistake of Fact (Sec. 20): Renders agreement void.\n3. Section 27: Agreements in restraint of trade are void (exception: sale of goodwill).",
            practicalExamples: "A doctor inducing an elderly patient in his care to gift property at a nominal price is presumed to exercise Undue Influence (Sec. 16).",
            keyProvisions: "Sections 13–23 and Sections 26–30 of the Indian Contract Act, 1872.",
            revisionSummary: "• Coercion/Fraud/Undue Influence = Voidable.\n• Bilateral Mistake / Restraint of Trade = Void.",
          },
        ],
      },
      {
        unitNumber: 4,
        title: "Unit IV: Performance, Frustration (Sec. 56) & Quasi-Contracts",
        summary: "Discharge of contracts, Doctrine of Frustration (Satyabrata Ghose), and Quasi-Contracts (Secs. 68–72).",
        chapterTitle: "Discharge & Frustration",
        lessons: [
          {
            lessonNumber: 1,
            title: "Doctrine of Supervening Impossibility / Frustration (Section 56)",
            slug: "contract-unit4-frustration-sec-56",
            simpleNotes: "If an unforeseen event after signing a contract makes performance physically or legally impossible—without either party's fault—the contract becomes void under Section 56 (Doctrine of Frustration). Mere commercial difficulty or higher prices does NOT excuse performance.",
            detailedNotes: "In Satyabrata Ghose v. Mugneeram Bangur (1954), the Supreme Court held Section 56 lays down a positive rule of law rather than relying on implied terms. Force majeure clauses (Sec. 32) operate within contract terms, while Sec. 56 operates outside them.",
            practicalExamples: "A contract to rent a specific concert hall for a wedding is frustrated if the hall burns down before the event.",
            keyProvisions: "Sections 32, 56, 62, and 68–72 of the Indian Contract Act, 1872.",
            revisionSummary: "• Sec. 56 = Supervening impossibility (Satyabrata Ghose).\n• Commercial hardship != Frustration.",
          },
        ],
      },
      {
        unitNumber: 5,
        title: "Unit V: Remedies for Breach of Contract (Secs. 73–75)",
        summary: "Ordinary & special damages (Hadley v. Baxendale), Liquidated Damages vs Penalty (Sec. 74), and Specific Relief.",
        chapterTitle: "Damages & Remedies",
        lessons: [
          {
            lessonNumber: 1,
            title: "Remoteness of Damage (Sec. 73) & Liquidated Damages (Sec. 74)",
            slug: "contract-unit5-damages-secs-73-74",
            simpleNotes: "Under Section 73, the injured party can recover compensation for loss that naturally arose from the breach, or was in the contemplation of both parties when contracting (Hadley v. Baxendale). Remote or indirect losses are not recoverable. Under Section 74, even if a contract fixes a penalty, courts award only reasonable compensation not exceeding that sum.",
            detailedNotes: "1. Hadley v. Baxendale (1854): Two limbs — ordinary natural damages and special damages communicated at contract formation.\n2. Section 74 (Fateh Chand v. Balkishan Dass; ONGC v. Saw Pipes): Indian law abolishes the English distinction between liquidated damages and penalty, allowing reasonable compensation up to the stipulated ceiling.",
            practicalExamples: "If a courier delays delivering a broken machine shaft without knowing the factory is shut down awaiting it, lost factory profits are too remote.",
            keyProvisions: "Sections 73, 74, 75 of the Indian Contract Act, 1872; Specific Relief Act, 1963.",
            revisionSummary: "• Sec. 73 = Natural & foreseeable loss (Hadley v. Baxendale).\n• Sec. 74 = Reasonable compensation up to stipulated cap.",
          },
        ],
      },
    ],
  },
  {
    subjectCode: "LAW-201",
    units: [
      {
        unitNumber: 2,
        title: "Unit II: Definition of 'State' (Art. 12) & Judicial Review (Art. 13)",
        summary: "Instrumentalities of State (Ajay Hasia / Pradeep Kumar Biswas), Doctrines of Eclipse, Severability, and Waiver.",
        chapterTitle: "Articles 12 & 13",
        lessons: [
          {
            lessonNumber: 1,
            title: "Article 12 ('Other Authorities') & Article 13 Judicial Review",
            slug: "consti-unit2-art-12-and-13",
            simpleNotes: "Fundamental Rights generally protect citizens against the 'State' (Article 12). Beyond Parliament and State Governments, 'other authorities' include bodies financially, functionally, and administratively dominated by the Government (Pradeep Kumar Biswas, 2002). Article 13 declares any law inconsistent with Fundamental Rights void.",
            detailedNotes: "1. Article 12 Tests: R.D. Shetty (1979), Ajay Hasia (1981), and Pradeep Kumar Biswas (2002) — financial, functional, and administrative control.\n2. Article 13 Doctrines: Doctrine of Severability (A.K. Gopalan / RMDC), Doctrine of Eclipse (Bhikaji Narain), and No Waiver of Fundamental Rights (Basheshar Nath).",
            practicalExamples: "A public sector undertaking like ONGC or CSIR is 'State' under Article 12; a purely private club without State control is not.",
            keyProvisions: "Articles 12 and 13 of the Constitution of India.",
            revisionSummary: "• Art. 12 = Functional, financial, administrative State control.\n• Art. 13 = Judicial review + Severability + Eclipse.",
          },
        ],
      },
      {
        unitNumber: 3,
        title: "Unit III: Six Fundamental Freedoms (Article 19)",
        summary: "Freedom of Speech & Expression, Press, Internet (Anuradha Bhasin), Assembly, Association, Movement, and Profession.",
        chapterTitle: "Article 19 & Reasonable Restrictions",
        lessons: [
          {
            lessonNumber: 1,
            title: "Article 19(1)(a) Speech & Reasonable Restrictions under 19(2)",
            slug: "consti-unit3-article-19-freedoms",
            simpleNotes: "Article 19(1)(a) guarantees freedom of speech and expression to citizens—including freedom of the press, right to know, and internet access (Anuradha Bhasin, 2020). However, it is not absolute: the State can impose reasonable restrictions only on the eight specific grounds listed in Article 19(2).",
            detailedNotes: "In Shreya Singhal v. Union of India (2015), the Supreme Court struck down Section 66A of the IT Act as vague and overbroad, distinguishing 'discussion', 'advocacy', and 'incitement'. Only incitement to violence/public disorder can be restricted under Art. 19(2).",
            practicalExamples: "Indefinite internet shutdowns without periodic review violate proportionality under Articles 19(1)(a) and 19(1)(g) (Anuradha Bhasin v. UOI, 2020).",
            keyProvisions: "Article 19(1)(a)–(g) and 19(2)–(6) of the Constitution of India.",
            revisionSummary: "• Shreya Singhal (2015) = Struck down Sec. 66A IT Act.\n• Anuradha Bhasin (2020) = Internet restrictions must satisfy proportionality.",
          },
        ],
      },
      {
        unitNumber: 4,
        title: "Unit IV: Rights of Accused & Preventive Detention (Arts. 20 & 22)",
        summary: "Ex-post facto laws, Double Jeopardy, Self-Incrimination (Selvi), and Arrest/Detention Safeguards.",
        chapterTitle: "Articles 20 & 22 Safeguards",
        lessons: [
          {
            lessonNumber: 1,
            title: "Article 20 Protections & Article 22 Arrest Safeguards",
            slug: "consti-unit4-arts-20-and-22",
            simpleNotes: "Article 20 gives three protections to accused persons: (1) No retrospective criminal punishment (Ex-post facto law), (2) No punishment twice for the same offence (Double Jeopardy), and (3) No forced self-incrimination (Right against narco-analysis/polygraph without consent — Selvi, 2010). Article 22 requires informing an arrested person of grounds and producing them before a Magistrate within 24 hours.",
            detailedNotes: "In Selvi v. State of Karnataka (2010) 7 SCC 263, involuntary narco-analysis, polygraph, and brain-mapping were held violative of Articles 20(3) and 21. D.K. Basu v. State of West Bengal (1997) laid down 11 mandatory arrest guidelines.",
            practicalExamples: "Police cannot compel an accused to undergo a lie-detector test without voluntary consent before a Magistrate.",
            keyProvisions: "Articles 20(1), 20(2), 20(3), and 22(1)–(5) of the Constitution of India.",
            revisionSummary: "• Art. 20(3) = No involuntary narco/polygraph (Selvi, 2010).\n• Art. 22 = 24-hour Magistrate production + legal counsel.",
          },
        ],
      },
      {
        unitNumber: 5,
        title: "Unit V: Secularism, Minority Rights & Constitutional Remedies (Arts. 25–32)",
        summary: "Essential Religious Practices, Minority Educational Institutions (Art. 30), and the Five Writs (Art. 32).",
        chapterTitle: "Arts. 25–30 & Article 32 Writs",
        lessons: [
          {
            lessonNumber: 1,
            title: "Freedom of Religion (Art. 25) & Writs under Article 32",
            slug: "consti-unit5-religion-and-writs",
            simpleNotes: "Article 25 guarantees freedom of conscience and religion subject to public order, morality, and health. Article 32—called the 'heart and soul of the Constitution' by Dr. B.R. Ambedkar—empowers citizens to directly move the Supreme Court for enforcement of Fundamental Rights through five writs.",
            detailedNotes: "The five prerogative writs: Habeas Corpus (produce illegally detained person), Mandamus (command public duty), Prohibition (stop inferior tribunal exceeding jurisdiction), Certiorari (quash illegal quasi-judicial order), and Quo Warranto (question authority to hold public office).",
            practicalExamples: "A Habeas Corpus petition can be filed by a relative when a person is unlawfully detained without Magistrate production.",
            keyProvisions: "Articles 25, 26, 29, 30, and 32 of the Constitution of India.",
            revisionSummary: "Art. 32 = 'Heart and Soul' (Ambedkar) + 5 Writs.",
          },
        ],
      },
    ],
  },
  {
    subjectCode: "LAW-301",
    units: [
      {
        unitNumber: 2,
        title: "Unit II: General Exceptions & Right of Private Defence (BNS Secs. 14–44)",
        summary: "Mistake of fact, Judicial acts, Accident, Necessity, Infancy, Unsoundness of mind (M'Naghten), Intoxication, and Private Defence.",
        chapterTitle: "General Exceptions under BNS 2023",
        lessons: [
          {
            lessonNumber: 1,
            title: "Insanity (Sec. 22 BNS), Intoxication & Right of Private Defence",
            slug: "bns-unit2-general-exceptions",
            simpleNotes: "BNS Chapter III (Sections 14–44, formerly IPC 76–106) excuses acts done without criminal intent, such as mistake of fact (not mistake of law), acts of children under 7 (doli incapax, Sec. 20), unsoundness of mind (Sec. 22 — legal insanity), and reasonable Right of Private Defence (Secs. 34–44).",
            detailedNotes: "Section 22 BNS (formerly IPC Sec. 84) requires 'legal insanity'—at the time of the act, the accused was incapable of knowing the nature of the act or that it was wrong/contrary to law (R. v. M'Naghten; Surendra Mishra v. State of Jharkhand).",
            practicalExamples: "A person who uses proportionate force to repel an imminent violent assault acts within the Right of Private Defence (Secs. 34–38 BNS).",
            keyProvisions: "Sections 14, 20, 22, 23, and 34–44 of BNS 2023 (formerly IPC 76, 82, 84, 85, 96–106).",
            revisionSummary: "• Mistake of fact = Excused; Mistake of law = Not excused.\n• Sec. 22 BNS = Legal insanity at time of offence.",
          },
        ],
      },
      {
        unitNumber: 3,
        title: "Unit III: Offences Against Human Body (BNS Secs. 100–146)",
        summary: "Culpable homicide (Sec. 100), Murder (Sec. 101/103), Exceptions to Murder, Dowry Death, Hurt & Grievous Hurt.",
        chapterTitle: "Culpable Homicide vs Murder",
        lessons: [
          {
            lessonNumber: 1,
            title: "Culpable Homicide (Sec. 100) vs Murder (Sec. 101 & 103 BNS)",
            slug: "bns-unit3-homicide-and-murder",
            simpleNotes: "Every murder is culpable homicide, but not every culpable homicide is murder. Culpable homicide (Sec. 100 BNS, formerly IPC 299) becomes Murder (Sec. 101 BNS, formerly IPC 300) when the degree of intention or probability of death is highest—unless one of the five exceptions (like grave and sudden provocation) reduces it back to culpable homicide not amounting to murder.",
            detailedNotes: "In Virsa Singh v. State of Punjab (1958), the Supreme Court laid down the 4-step test for Clause Thirdly (sufficient in ordinary course of nature to cause death). Section 103(2) BNS specifically addresses murder by a group of five or more persons on specified grounds.",
            practicalExamples: "A sudden quarrel without premeditation where a single blow is struck in heat of passion may fall under Exception 4 to Sec. 101 BNS.",
            keyProvisions: "Sections 100, 101, 103, and 105 of BNS 2023 (formerly IPC 299, 300, 302, 304).",
            revisionSummary: "• Virsa Singh (1958) = 4-part test for intentional bodily injury.\n• Sec. 103(2) BNS = Mob lynching provision.",
          },
        ],
      },
    ],
  },
];

export async function runCurriculumExpansion(prisma: PrismaClient) {
  // Ensure Osmania & Symbiosis regulations also have 5 Years & 10 Semesters for Onboarding
  const extraRegs = await prisma.academicRegulation.findMany({
    where: {
      academicYears: { none: {} },
    },
    include: { programme: true },
  });

  const yearLabels = ["First Year", "Second Year", "Third Year", "Fourth Year", "Fifth Year"];
  const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  for (const reg of extraRegs) {
    const yrs = reg.programme.durationYears || 5;
    for (let y = 1; y <= yrs; y++) {
      const yr = await prisma.academicYear.create({
        data: { yearNumber: y, label: yearLabels[y - 1], regulationId: reg.id },
      });
      for (const sOffset of [0, 1]) {
        const semNum = (y - 1) * 2 + 1 + sOffset;
        await prisma.semester.create({
          data: {
            semesterNumber: semNum,
            label: `Semester ${roman[semNum - 1]}`,
            academicYearId: yr.id,
          },
        });
      }
    }
  }

  // Expand Units & Lessons for core subjects across all matching codes (both BA LL.B. and LLB-prefixed)
  for (const exp of EXPANSIONS) {
    const subjects = await prisma.subject.findMany({
      where: {
        OR: [{ code: exp.subjectCode }, { code: `LLB-${exp.subjectCode}` }],
      },
    });

    for (const sub of subjects) {
      const prefix = sub.code.startsWith("LLB-") ? "llb3-" : "";
      for (const u of exp.units) {
        const existingUnit = await prisma.subjectUnit.findFirst({
          where: { subjectId: sub.id, unitNumber: u.unitNumber },
        });
        if (existingUnit) continue;

        const createdUnit = await prisma.subjectUnit.create({
          data: {
            unitNumber: u.unitNumber,
            title: u.title,
            summary: u.summary,
            subjectId: sub.id,
          },
        });

        const chapter = await prisma.chapter.create({
          data: {
            chapterNumber: 1,
            title: u.chapterTitle,
            unitId: createdUnit.id,
          },
        });

        for (const l of u.lessons) {
          await prisma.lesson.upsert({
            where: { slug: `${prefix}${l.slug}` },
            update: {},
            create: {
              lessonNumber: l.lessonNumber,
              title: l.title,
              slug: `${prefix}${l.slug}`,
              estimatedMins: 25,
              chapterId: chapter.id,
              simpleNotes: l.simpleNotes,
              detailedNotes: l.detailedNotes,
              practicalExamples: l.practicalExamples,
              keyProvisions: l.keyProvisions,
              revisionSummary: l.revisionSummary,
              isPublished: true,
            },
          });
        }
      }
    }
  }
}
