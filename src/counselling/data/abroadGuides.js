// Shared by StudyAbroadPage (Guides tab) and MyPathPage (the abroad report's
// "Abroad guides to read next"). Moved out of StudyAbroadPage so both read
// one copy — see that file's header for why each card points at a chapter.

export const GUIDE_SLUG = "study-abroad";

// Board card → real chapter, verified by reading the chapter's own section
// titles against the board's bullets (not guessed from the phase title):
//   The basics            → ch.1  — 1.1-1.12 is a near-exact outline match
//   Countries & unis       → ch.5  — 5.4 Accreditation, 5.34 Official Sources
//                             match the bullets better than ch.4 (country
//                             factors alone)
//   After Class 12         → ch.10 — 10.4-10.8 bachelor's types, 10.20-10.21
//                             foundation/pathway years, 10.34-36 by stream
//   After graduation       → ch.6  — 6.15 tests, 6.19 SOP, 6.20 LOR, 6.17
//                             work experience: the exact fields the board's
//                             bullets name, absent from ch.10's PG section
//   Applications           → ch.7  (the handbook's own Application Process;
//   Costs & scholarships   → ch.8   ch.15/ch.16 are the subject-catalogue's
//                             near-duplicate of the same two topics — the
//                             source docx repeats this pair, see the import
//                             memory. ch.7/ch.8 are the generalist originals)
//   Visa & moving           → ch.9  — only one visa chapter exists
export const CHAPTER_MATCH = {
  basics: "1-understanding-study-abroad",
  countries: "5-university-college-selection",
  after12: "10-study-levels-educational-pathways",
  afterGrad: "6-eligibility-admission-requirements",
  applications: "7-application-process",
  costs: "8-scholarships-financial-planning",
  visa: "9-student-visa-immigration-process",
};

export const STEP_GROUPS = [
  {
    step: 1,
    label: "Getting started",
    sub: "New to the idea? Begin here.",
    cards: [
      {
        key: "basics",
        icon: "info",
        tag: "The basics",
        title: "Study Abroad: The Basics for Indian Students",
        desc: "What studying abroad means, who can go, study levels and the full journey in one page.",
        bullets: [
          "Study abroad after Class 12, after graduation, or later",
          "Pick your course and university first, country second",
          "A foreign degree doesn’t guarantee a job or residence",
        ],
      },
      {
        key: "countries",
        icon: "globe",
        tag: "Countries & universities",
        title: "Choosing a Country & University Abroad",
        desc: "Compare popular destinations, types of universities, rankings vs accreditation and how to verify a university.",
        bullets: [
          "Choose course and university before country",
          "Rankings and accreditation are different things",
          "Verify a university on official lists",
        ],
      },
    ],
  },
  {
    step: 2,
    label: "Your route",
    sub: "Pick the guide for where you are now.",
    cards: [
      {
        key: "after12",
        icon: "book",
        tag: "After Class 12",
        title: "Study Abroad After Class 12: Bachelor’s Options by Stream",
        desc: "Bachelor’s courses abroad for Science, Commerce and Arts students, entry tests and foundation routes.",
        bullets: [
          "A bachelor’s abroad takes 3–4 years",
          "Your Class 12 subjects decide your options",
          "Foundation and pathway years can bridge gaps",
        ],
      },
      {
        key: "afterGrad",
        icon: "graduation-cap",
        tag: "After graduation",
        title: "Master’s Abroad After Graduation: Courses, Tests & Profile",
        desc: "MS, MSc, MBA and other PG options abroad by degree, with GRE/GMAT, work experience and profile tips.",
        bullets: [
          "A master’s abroad takes 1–2 years",
          "GRE/GMAT are needed for some programmes only",
          "Your SOP, LORs and experience matter",
        ],
      },
    ],
  },
  {
    step: 3,
    label: "Apply & go",
    sub: "Tests, money and visas, step by step.",
    cards: [
      {
        key: "applications",
        icon: "file-text",
        tag: "Applications",
        title: "Study Abroad Applications: Tests, Documents & Timeline",
        desc: "Which tests you may need, the documents to prepare, intakes and a month-by-month application timeline.",
        bullets: [
          "Check which tests your course actually needs",
          "Main intakes: Fall (Sep) and Spring (Jan–Feb)",
          "Plan 12–18 months before your intake",
        ],
      },
      {
        key: "costs",
        icon: "calculator",
        tag: "Costs & scholarships",
        title: "Cost of Studying Abroad, Scholarships & Education Loans",
        desc: "What you’ll pay for, types of scholarships, how loans work and simple budgeting tips.",
        bullets: [
          "Total cost = tuition + living + one-time costs",
          "Apply for scholarships early",
          "Compare loans on interest, collateral and repayment",
        ],
      },
      {
        key: "visa",
        icon: "backpack",
        tag: "Visa & moving",
        title: "Student Visa, Pre-Departure & Working Abroad",
        desc: "Student visa steps, what to do before you fly, part-time work rules and post-study work options.",
        bullets: [
          "Apply for the student visa after accepting an offer",
          "Use only official government visa websites",
          "Part-time work is limited by visa rules",
        ],
      },
    ],
  },
];

// The v3 board names the seven mini-guides by slug (its GMETA) and picks
// three per level for the report. Board slug → our card key above.
export const BOARD_SLUG_TO_KEY = {
  "abroad-basics": "basics",
  "abroad-country": "countries",
  "abroad-after-12": "after12",
  "abroad-after-ug": "afterGrad",
  "abroad-apply": "applications",
  "abroad-cost": "costs",
  "abroad-visa": "visa",
};

// The board's own badge line per guide (GMETA `audience`), verbatim.
const BOARD_AUDIENCE = {
  basics: "Study Abroad · Basics",
  countries: "Study Abroad · Planning",
  after12: "Study Abroad · After Class 12",
  afterGrad: "Study Abroad · After Graduation",
  applications: "Study Abroad · Apply & Visa",
  costs: "Study Abroad · Apply & Visa",
  visa: "Study Abroad · Apply & Visa",
};

export const ABROAD_GUIDE_CARDS = Object.fromEntries(
  STEP_GROUPS.flatMap((g) => g.cards.map((c) => [c.key, { ...c, step: g.step, audience: BOARD_AUDIENCE[c.key] }]))
);

