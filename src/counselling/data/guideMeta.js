// The v3 board's guide metadata, verbatim: GMETA (the eleven guide cards'
// copy) and gcInfo's kicker/icon table. The four India slugs are the real
// CMS guides' slugs; the seven abroad slugs are chapters of the one real
// "study-abroad" guide (see abroadGuides.js BOARD_SLUG_TO_KEY/CHAPTER_MATCH).
export const GMETA = [
  { slug: "middle-school", region: "india", title: "Middle School Guide (Classes 6–8)", blurb: "Know yourself, build good habits and start exploring careers — no pressure to decide yet.", audience: "Class 6–8", accent: "teal", readMin: 5 },
  { slug: "secondary-school", region: "india", title: "Class 9 & 10 Guide: Boards, Skills & Choosing a Stream", blurb: "Build a strong base, prepare for boards smartly and pick the right stream after Class 10.", audience: "Class 9–10", accent: "orange", readMin: 5 },
  { slug: "class-11-12", region: "india", title: "Class 11 & 12 Guide: Streams, Entrance Exams & Next Steps", blurb: "Your stream explained, key entrance exams, colleges in India and how to plan for after Class 12.", audience: "Class 11–12", accent: "green", readMin: 5 },
  { slug: "undergraduate", region: "india", title: "Undergraduate (UG) Guide: Courses, Exams & Careers", blurb: "UG degrees after Class 12, entrance exams, admissions, college types and what comes after graduation.", audience: "Undergraduate", accent: "teal", readMin: 5 },
  { slug: "abroad-basics", region: "abroad", stage: "Getting started", title: "Study Abroad: The Basics for Indian Students", blurb: "What studying abroad means, who can go, study levels and the full journey in one page.", audience: "Study Abroad · Basics", accent: "violet", readMin: 3 },
  { slug: "abroad-country", region: "abroad", stage: "Getting started", title: "Choosing a Country & University Abroad", blurb: "Compare popular destinations, types of universities, rankings vs accreditation and how to verify a university.", audience: "Study Abroad · Planning", accent: "violet", readMin: 3 },
  { slug: "abroad-after-12", region: "abroad", stage: "After Class 12", title: "Study Abroad After Class 12: Bachelor's Options by Stream", blurb: "Bachelor's courses abroad for Science, Commerce and Arts students, entry tests and foundation routes.", audience: "Study Abroad · After Class 12", accent: "violet", readMin: 3 },
  { slug: "abroad-after-ug", region: "abroad", stage: "After Graduation", title: "Master's Abroad After Graduation: Courses, Tests & Profile", blurb: "MS, MSc, MBA and other PG options abroad by degree, with GRE/GMAT, work experience and profile tips.", audience: "Study Abroad · After Graduation", accent: "violet", readMin: 3 },
  { slug: "abroad-apply", region: "abroad", stage: "Apply & Visa", title: "Study Abroad Applications: Tests, Documents & Timeline", blurb: "Which tests you may need, the documents to prepare, intakes and a month-by-month application timeline.", audience: "Study Abroad · Apply & Visa", accent: "violet", readMin: 3 },
  { slug: "abroad-cost", region: "abroad", stage: "Apply & Visa", title: "Cost of Studying Abroad, Scholarships & Education Loans", blurb: "What you'll pay for, types of scholarships, how loans work and simple budgeting tips.", audience: "Study Abroad · Apply & Visa", accent: "violet", readMin: 2 },
  { slug: "abroad-visa", region: "abroad", stage: "Apply & Visa", title: "Student Visa, Pre-Departure & Working Abroad", blurb: "Student visa steps, what to do before you fly, part-time work rules and post-study work options.", audience: "Study Abroad · Apply & Visa", accent: "violet", readMin: 2 },
];

// gcInfo(g): slug → [kicker, icon]
export const GC_KICKER = { "middle-school": ["For Class 6–8", "bulb"], "secondary-school": ["For Class 9–10", "target"], "class-11-12": ["For Class 11–12", "compass"], "undergraduate": ["For college students", "award"], "abroad-basics": ["The basics", "compass"], "abroad-country": ["Countries & universities", "globe"], "abroad-after-12": ["After Class 12", "book"], "abroad-after-ug": ["After graduation", "award"], "abroad-apply": ["Applications", "clipboard"], "abroad-cost": ["Costs & scholarships", "coins"], "abroad-visa": ["Visa & moving", "plane"] };

// The board's mapSlug: careerPath.js names guides the CMS does not have.
const SLUG_MAP = { "class-10": "secondary-school", "after-12-science": "class-11-12", "after-12-commerce": "class-11-12", "after-12-arts": "class-11-12", "study-in-india": "undergraduate" };
export const mapSlug = (slug) => SLUG_MAP[slug] || slug;
