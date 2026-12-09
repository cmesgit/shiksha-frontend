// Short, Shiksha-style Study Abroad guides (3–5 min reads), condensed from
// "abroad admission.docx", "abroad2.0.docx" and "abroad3.docx".
// Principle carried over from the source docs: requirements, fees, tests and
// visa rules differ by country, university and programme — always point the
// student to the official university / government source.

const ch = (title, blocks) => ({ title, subs: [{ title: "", blocks }] });
const CHECK = { t: "tip", title: "Always check the official source", body: "Rules, fees and test requirements change and differ by country, university and course. Confirm on the university's website and the country's official student-visa site." };

const BASICS = {
  slug: "abroad-basics", region: "abroad", format: "article", updated: "November 2026", highlights: ["Study abroad after Class 12, after graduation, or later", "Pick your course and university first, country second", "A foreign degree doesn't guarantee a job or residence", "Plan 12–18 months ahead"], stage: "Getting started",
  title: "Study Abroad: The Basics for Indian Students",
  blurb: "What studying abroad means, who can go, study levels and the full journey in one page.",
  audience: "Study Abroad · Basics", accent: "violet", readMin: 3,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "Studying abroad means doing your course in another country — after Class 12, after graduation, or later for research or a career switch." },
      { t: "table", rows: [
        ["Level", "Typical duration", "When students go"],
        ["Foundation / pathway", "6 months–1 year", "Before a bachelor's, if extra preparation is needed"],
        ["Associate degree", "About 2 years", "Community colleges (e.g. USA), then transfer"],
        ["Bachelor's", "3–4 years", "After Class 12"],
        ["Master's", "1–2 years", "After a bachelor's degree"],
        ["MBA", "1–2 years", "Usually after some work experience"],
        ["PhD", "3–6+ years", "Research careers"],
        ["Diploma / certificate", "Varies", "Short, job-focused study"]
      ] }
    ]),
    ch("Why Students Go Abroad", [
      { t: "cards", cols: 2, items: [
        { icon: "book", title: "Specialised courses", body: "Fields like AI, fintech, sustainability or design that are rarer at home." },
        { icon: "flask", title: "Research", body: "Labs, research centres and doctoral programmes." },
        { icon: "briefcase", title: "Industry exposure", body: "Internships, co-op and work placements where allowed." },
        { icon: "globe", title: "Global outlook", body: "International classmates, cultures and networks." },
        { icon: "user", title: "Personal growth", body: "Independence, adaptability and confidence." }
      ] },
      { t: "tip", title: "Keep expectations real", body: "A foreign degree does not automatically guarantee a job or permanent residence. Plan for skills, costs and career goals." }
    ]),
    ch("The Study Abroad Journey", [
      { t: "steps", items: [
        { title: "Know your goal", body: "Course, career and budget first — country second." },
        { title: "Shortlist country & university", body: "Check recognition, fees, intakes and work rules." },
        { title: "Check eligibility & tests", body: "Academic marks, English test, SAT/GRE/GMAT if required." },
        { title: "Prepare documents", body: "Transcripts, SOP, LORs, CV, portfolio if needed." },
        { title: "Apply & get offers", body: "Track deadlines and decisions." },
        { title: "Plan money", body: "Tuition, living costs, scholarships and loans." },
        { title: "Student visa", body: "Apply after you accept an offer and pay any deposit." },
        { title: "Pre-departure", body: "Accommodation, insurance, travel, forex." }
      ] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Can I study abroad right after Class 10?", a: "Some countries offer school-level or pre-university options, but most Indian students go after Class 12 or after graduation." },
        { q: "Is studying abroad only for toppers?", a: "No. Universities look at marks, test scores, essays and fit. There are options for many profiles and budgets." },
        { q: "Which is more important — country or university?", a: "The course and university matter most. A strong course in the right university beats a famous country." }
      ] },
      CHECK
    ])
  ],
  activities: []
};

const AFTER12 = {
  slug: "abroad-after-12", region: "abroad", format: "article", updated: "November 2026", highlights: ["A bachelor's abroad takes 3–4 years", "Your Class 12 subjects decide your options", "Foundation and pathway years can bridge gaps", "For MBBS abroad, follow NMC rules and qualify NEET"], stage: "After Class 12",
  title: "Study Abroad After Class 12: Bachelor's Options by Stream",
  blurb: "Bachelor's courses abroad for Science, Commerce and Arts students, entry tests and foundation routes.",
  audience: "Study Abroad · After Class 12", accent: "violet", readMin: 3,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "After Class 12 you can apply for a bachelor's (3–4 years) abroad. Your Class 12 subjects decide which courses you're eligible for." },
      { t: "table", rows: [
        ["Particular", "Details"],
        ["Eligibility", "Class 12 pass; some courses need specific subjects (e.g. Maths)"],
        ["Duration", "Often 3 years (UK, Australia), 4 years (USA, Canada, Scotland)"],
        ["English test", "IELTS, TOEFL, PTE or Duolingo — as accepted by the university"],
        ["Other tests", "SAT/ACT for some US universities; UCAT for some medical courses"],
        ["Apply via", "UCAS (UK); Common App or direct (USA); direct elsewhere"]
      ] }
    ]),
    ch("Options by Stream", [
      { t: "table", rows: [
        ["Your Class 12", "Courses to explore abroad"],
        ["Science with Maths (PCM)", "Engineering, Computer Science, AI, Data Science, Cybersecurity, Maths, Physics, Architecture"],
        ["Science with Biology (PCB)", "Biology, Biotechnology, Biomedical Science, Nursing, Physiotherapy, Pharmacy, Public Health"],
        ["Commerce", "Business, Accounting & Finance, Economics, Management, Marketing, Business Analytics"],
        ["Arts / Humanities", "Psychology, Media & Communication, Law, International Relations, Design, Liberal Arts"]
      ] },
      { t: "tip", title: "Missing a subject?", body: "Some courses need Maths or another subject. A foundation or pathway year can sometimes bridge the gap — check each course's requirement." }
    ]),
    ch("Foundation & Pathway Routes", [
      { t: "take", text: "If your marks or subjects don't meet direct entry, a foundation or pathway programme can lead into year 1 (or year 2) of a degree." },
      { t: "list", items: ["Foundation year: 6 months–1 year of preparation, common in UK and Australia", "Pathway / international year one: run with a partner university", "Community college (USA): 2-year associate degree, then transfer to a university", "Diploma → degree: some colleges allow credit transfer into a bachelor's"] }
    ]),
    ch("Medicine Abroad — Read This First", [
      { t: "take", text: "If you plan to practise medicine in India after an MBBS abroad, follow National Medical Commission (NMC) rules from the start." },
      { t: "list", items: ["Qualify NEET UG before going", "Check the course meets NMC requirements (duration, language, internship)", "You'll need to clear the licensing exam to practise in India", "Verify the university on official lists — avoid unrecognised colleges"] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Is SAT compulsory for the USA?", a: "Not always. Many US universities are test-optional, but some require or recommend SAT/ACT. Check each university." },
        { q: "When should I start preparing?", a: "Ideally in Class 11 — shortlisting, tests and essays take 12–18 months." },
        { q: "Can Commerce or Arts students study tech abroad?", a: "Some programmes like information systems or business analytics accept them; pure computer science often needs Maths." }
      ] },
      CHECK
    ])
  ],
  activities: []
};

const AFTERUG = {
  slug: "abroad-after-ug", region: "abroad", format: "article", updated: "November 2026", highlights: ["A master's abroad takes 1–2 years", "GRE/GMAT are needed for some programmes only", "Your SOP, LORs and experience matter", "3-year degrees are accepted in many countries"], stage: "After Graduation",
  title: "Master's Abroad After Graduation: Courses, Tests & Profile",
  blurb: "MS, MSc, MBA and other PG options abroad by degree, with GRE/GMAT, work experience and profile tips.",
  audience: "Study Abroad · After Graduation", accent: "violet", readMin: 3,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "A master's abroad usually takes 1–2 years. Universities look at your degree, grades, tests, SOP, LORs and experience." },
      { t: "table", rows: [
        ["Particular", "Details"],
        ["Eligibility", "Recognised bachelor's in a related field (3 or 4 years — check)"],
        ["Duration", "1 year (many UK/Ireland/Australia taught master's) to 2 years (USA, Canada, Germany)"],
        ["Tests", "English test + GRE (many MS) / GMAT (most MBAs) — where required"],
        ["Experience", "Usually needed for MBA; helpful for some other master's"]
      ] }
    ]),
    ch("Options by Your Degree", [
      { t: "table", rows: [
        ["Your bachelor's", "Master's to explore"],
        ["B.Tech / BE", "MS/MEng in CS, AI, Data Science, Electrical, Mechanical, Civil; MBA later"],
        ["B.Sc", "MSc in your science, Data Science, Biotech, Environmental Science"],
        ["BCA", "MS in CS, IT, Software Engineering, Data Analytics"],
        ["B.Com / BBA", "MSc Finance, Accounting, Business Analytics, Management (MiM), MBA"],
        ["BA", "MA/MSc in Psychology, Economics, International Relations, Media, Public Policy"],
        ["B.Pharm", "MS in Pharmaceutical Sciences, Regulatory Affairs, Public Health"],
        ["LLB", "LLM (specialised law), sometimes leading to foreign bar routes"],
        ["MBBS / health", "MPH, MSc in clinical specialisms; practising needs that country's licence"]
      ] },
      { t: "tip", title: "Changing fields?", body: "Possible in many programmes (e.g. engineering → MBA or analytics). You may need prerequisite subjects or a bridging course." }
    ]),
    ch("Build a Strong Profile", [
      { t: "cards", cols: 2, items: [
        { icon: "chart", title: "Grades", body: "CGPA matters; explain any backlogs honestly." },
        { icon: "clipboard", title: "Test scores", body: "GRE/GMAT and English scores, if required." },
        { icon: "pen", title: "SOP", body: "Why this course, why now, and your career goal." },
        { icon: "message", title: "LORs", body: "From professors or managers who know your work." },
        { icon: "briefcase", title: "Experience", body: "Internships, projects, research or full-time work." },
        { icon: "award", title: "Extras", body: "Publications, certifications, competitions." }
      ] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Is my 3-year degree accepted for a master's?", a: "In the UK, Australia and many others, yes. Some US and European programmes prefer 4 years — check each course." },
        { q: "Should I work first?", a: "For an MBA, yes (often 2+ years). For MS or MSc, going straight is common; experience still helps." },
        { q: "Is GRE required everywhere?", a: "No. Many universities have made it optional; UK and Australia rarely ask for it." }
      ] },
      CHECK
    ])
  ],
  activities: []
};

const COUNTRY = {
  slug: "abroad-country", region: "abroad", format: "article", updated: "November 2026", highlights: ["Choose course and university before country", "Rankings and accreditation are different things", "Verify a university on official lists", "Compare cost, work rules and lifestyle"], stage: "Getting started",
  title: "Choosing a Country & University Abroad",
  blurb: "Compare popular destinations, types of universities, rankings vs accreditation and how to verify a university.",
  audience: "Study Abroad · Planning", accent: "violet", readMin: 3,
  chapters: [
    ch("Popular Destinations", [
      { t: "take", text: "Choose the course and university first, then compare countries on cost, work rules and lifestyle." },
      { t: "table", rows: [
        ["Country", "Known for", "Check carefully"],
        ["USA", "Research, technology, business, liberal arts", "Big variation in fees and admissions"],
        ["UK", "Business, finance, law, humanities, engineering", "Short 1-year master's; course-specific rules"],
        ["Canada", "Business, technology, engineering, applied programmes", "Province and institution rules, costs"],
        ["Australia", "Business, engineering, health, technology", "Tuition, living costs, visa rules"],
        ["Germany", "Engineering, technology, research", "Course language; low tuition at many public universities"],
        ["Ireland", "Technology, business, pharma, healthcare", "Course-specific entry and visa rules"],
        ["Netherlands", "Business, engineering, applied sciences", "Research vs applied-sciences universities"],
        ["France / Italy", "Business, design, architecture, engineering", "Language and admission structure"],
        ["Singapore / UAE", "Business, finance, technology", "Competitive entry; check branch-campus recognition"]
      ] }
    ]),
    ch("Types of Universities", [
      { t: "table", rows: [
        ["Type", "Best for"],
        ["Research university", "Strong academics, research, PhD routes"],
        ["Public university", "Broad programmes, often lower fees"],
        ["Private university", "Varies — check quality individually"],
        ["University of applied sciences", "Practical, career-focused learning (e.g. Germany, Netherlands)"],
        ["College / polytechnic", "Diplomas, co-op, applied degrees (e.g. Canada)"],
        ["Community college", "Affordable 2-year start, then transfer (USA)"],
        ["Liberal arts college", "Small classes, broad undergraduate study"]
      ] }
    ]),
    ch("Rankings vs Accreditation", [
      { t: "compare", head: ["Ranking", "Accreditation"], rows: [
        ["Compares universities using a method", "Checks quality against standards"],
        ["Gives a number/position", "Gives a recognised status"],
        ["Different lists, different results", "Needed for recognition and licences"],
        ["Look at subject rankings too", "Programme accreditation matters for professions"]
      ] },
      { t: "h", text: "Verify a university in 4 checks" },
      { t: "list", items: ["Listed by the country's official education or quality body", "Course has needed professional accreditation (engineering, nursing, etc.)", "If it's a branch campus, check it is approved in that country", "For use in India, check recognition rules (e.g. AIU equivalence, NMC for medicine)"] }
    ]),
    ch("Compare Your Shortlist", [
      { t: "table", rows: [
        ["Factor", "Question to ask"],
        ["Course", "Does it offer my exact course or specialisation?"],
        ["Eligibility", "Does my Class 12 / degree meet the entry rules?"],
        ["Tests", "Which English or entrance tests are needed?"],
        ["Cost", "Annual tuition + living cost?"],
        ["Scholarships", "What's available for international students?"],
        ["Work", "Can I work part-time and after graduation?"],
        ["Life", "Is the city, climate and support right for me?"]
      ] },
      CHECK
    ])
  ],
  activities: []
};

const APPLY = {
  slug: "abroad-apply", region: "abroad", format: "article", updated: "November 2026", highlights: ["Check which tests your course actually needs", "Main intakes: Fall (Sep) and Spring (Jan–Feb)", "Plan 12–18 months before your intake", "Apply to 5–8 universities"], stage: "Apply & Visa",
  title: "Study Abroad Applications: Tests, Documents & Timeline",
  blurb: "Which tests you may need, the documents to prepare, intakes and a month-by-month application timeline.",
  audience: "Study Abroad · Apply & Visa", accent: "violet", readMin: 3,
  chapters: [
    ch("Tests You May Need", [
      { t: "take", text: "Not every student needs every test. Check what your course says: required, accepted, or not required." },
      { t: "table", rows: [
        ["Test", "Used for"],
        ["IELTS / TOEFL / PTE / Duolingo", "English proficiency — most universities"],
        ["SAT / ACT", "Bachelor's in some US universities"],
        ["GRE", "Many MS/MSc and PhD programmes"],
        ["GMAT", "MBA and many business master's"],
        ["UCAT / MCAT", "Medicine in some countries"],
        ["LSAT", "Law in some countries (e.g. USA)"]
      ] }
    ]),
    ch("Documents Checklist", [
      { t: "list", items: ["Passport (valid for your whole stay)", "Marksheets, transcripts and degree certificates", "English test score; SAT/GRE/GMAT if required", "Statement of Purpose / personal statement", "2–3 recommendation letters (LORs)", "CV / resume", "Portfolio (design, architecture, arts)", "Work-experience letters (if any)", "Financial documents (often for visa)"] },
      { t: "tip", title: "SOP tip", body: "Be specific: what you studied, what you want to learn, why this university, and where it leads. Avoid templates." }
    ]),
    ch("Intakes & Timeline", [
      { t: "table", rows: [
        ["Intake", "Common in"],
        ["Fall / September", "Main intake in USA, UK, Canada, Ireland, Europe"],
        ["Spring / January–February", "Second intake in USA, Canada, UK, Australia"],
        ["Summer / May", "Limited courses in some countries"]
      ] },
      { t: "steps", title: "Plan backwards from your intake", items: [
        { title: "12–18 months before", body: "Research courses, countries and budget." },
        { title: "10–12 months before", body: "Take English and other required tests." },
        { title: "8–10 months before", body: "Shortlist, write SOP, request LORs." },
        { title: "6–9 months before", body: "Submit applications and scholarship forms." },
        { title: "3–6 months before", body: "Accept an offer, arrange funds, apply for visa." },
        { title: "1–2 months before", body: "Book accommodation, travel and insurance." }
      ] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "How many universities should I apply to?", a: "Usually 5–8: a few ambitious, a few good matches and a couple of safer options." },
        { q: "Do I apply through one portal?", a: "Depends. UK bachelor's use UCAS; the USA uses Common App or university portals; most others are direct." }
      ] },
      CHECK
    ])
  ],
  activities: []
};

const COST = {
  slug: "abroad-cost", region: "abroad", format: "article", updated: "November 2026", highlights: ["Total cost = tuition + living + one-time costs", "Apply for scholarships early", "Compare loans on interest, collateral and repayment", "Keep a 10–15% buffer"], stage: "Apply & Visa",
  title: "Cost of Studying Abroad, Scholarships & Education Loans",
  blurb: "What you'll pay for, types of scholarships, how loans work and simple budgeting tips.",
  audience: "Study Abroad · Apply & Visa", accent: "violet", readMin: 2,
  chapters: [
    ch("What It Costs", [
      { t: "take", text: "Total cost = tuition + living costs + one-time costs. Living costs depend a lot on the city." },
      { t: "table", rows: [
        ["Cost", "Includes"],
        ["Tuition", "Course fee per year — varies widely by country and course"],
        ["Living", "Rent, food, transport, phone, books"],
        ["One-time", "Applications, tests, visa fee, flights, deposits"],
        ["Insurance", "Health insurance — often compulsory"],
        ["Proof of funds", "Money you must show for the visa"]
      ] }
    ]),
    ch("Scholarships", [
      { t: "cards", cols: 2, items: [
        { icon: "award", title: "Merit-based", body: "For strong grades, scores or achievements." },
        { icon: "heart", title: "Need-based", body: "Based on family finances." },
        { icon: "globe", title: "Government", body: "Offered by countries for international students." },
        { icon: "layers", title: "University", body: "Fee waivers, bursaries and assistantships." },
        { icon: "briefcase", title: "External", body: "Foundations, trusts and companies." }
      ] },
      { t: "tip", title: "Apply early", body: "Many scholarships close before or with the admission deadline." }
    ]),
    ch("Education Loans & Budgeting", [
      { t: "list", items: ["Indian banks and NBFCs offer study-abroad loans; compare interest, collateral and repayment", "Most need an admission letter and a co-applicant (usually a parent)", "Part-time work helps with living costs — don't count on it for tuition", "Keep a 10–15% buffer for unexpected costs"] },
      CHECK
    ])
  ],
  activities: []
};

const VISA = {
  slug: "abroad-visa", region: "abroad", format: "article", updated: "November 2026", highlights: ["Apply for the student visa after accepting an offer", "Use only official government visa websites", "Part-time work is limited by visa rules", "Post-study work options vary by country"], stage: "Apply & Visa",
  title: "Student Visa, Pre-Departure & Working Abroad",
  blurb: "Student visa steps, what to do before you fly, part-time work rules and post-study work options.",
  audience: "Study Abroad · Apply & Visa", accent: "violet", readMin: 2,
  chapters: [
    ch("Student Visa Steps", [
      { t: "take", text: "You apply for a student visa after getting an offer. Each country has its own form, fees and rules." },
      { t: "steps", items: [
        { title: "Accept your offer", body: "Get the official document (e.g. I-20 for USA, CAS for UK, CoE for Australia, LOA for Canada)." },
        { title: "Show funds", body: "Bank statements, loan letter or scholarship proof." },
        { title: "Apply online & pay fee", body: "On the official government visa website only." },
        { title: "Biometrics / interview", body: "Book an appointment if required." },
        { title: "Get decision", body: "Then book travel." }
      ] }
    ]),
    ch("Before You Fly", [
      { t: "list", items: ["Book accommodation (university hostel or private)", "Buy health insurance", "Carry original documents + digital copies", "Forex card and some local currency", "Register with the university's international office", "Learn basic local rules and emergency numbers"] }
    ]),
    ch("Working While Studying & After", [
      { t: "take", text: "Most countries allow limited part-time work during term and more in holidays — within set hours." },
      { t: "table", rows: [
        ["Option", "What it means"],
        ["Part-time work", "Limited weekly hours during studies, as allowed by the visa"],
        ["Internship / co-op", "Work built into the course in some programmes"],
        ["Post-study work", "Some countries let graduates stay and work for a period"],
        ["Long-term", "Work visas or residency have separate, stricter rules"]
      ] },
      CHECK
    ])
  ],
  activities: []
};

export const ABROAD_GUIDES = [BASICS, AFTER12, AFTERUG, COUNTRY, APPLY, COST, VISA];
export default ABROAD_GUIDES;
