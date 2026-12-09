// PLACEMENT: src/counselling/wizardSteps.js   (NEW FILE — landing/frontend app)
//
// Workflow §6 — the profile wizard's question sets, as data.
//
// Seven levels with two or three steps each, ~20 distinct questions between
// them. Expressed declaratively so ProfileWizard.jsx stays a renderer: a
// reworded question or a reordered step is an edit here, not a change to
// component logic.
//
// Each field declares where its answer goes:
//   col: "<name>"  → a real CounselingIntake column (matching runs on these)
//   no col         → the level_answers JSON blob (free text the report reads
//                    back but nothing queries)
// See the model comment on level_answers for why that split exists.

// §6's 15 skills. The pre-v3 wizard offered 9; these six are new:
// Logical thinking, Analytical skills, Science, Teamwork, Drawing,
// Critical thinking, Time management.
export const SKILLS = [
  "Problem solving", "Creativity", "Communication", "Leadership",
  "Logical thinking", "Analytical skills", "Mathematics", "Science",
  "Programming", "Public speaking", "Teamwork", "Writing", "Drawing",
  "Critical thinking", "Time management",
];

export const LOCATIONS = [
  ["india", "India"],
  ["abroad", "Abroad"],
  ["unsure", "Not sure yet"],
];

export const HELP_OPTIONS = [
  "Choose a career path",
  "Switch my stream or course",
  "Prepare for entrance exams",
  "Shortlist colleges & courses",
  "Not sure — general guidance",
];

export const AUDIENCES = [
  ["self", "Myself"], ["child", "My child"],
  ["sibling", "My sibling"], ["other", "Someone else"],
];

export const LEVELS = [
  ["6-8", "Class 6–8"], ["9-10", "Class 9–10"], ["11-12", "Class 11–12"],
  ["diploma", "Diploma"], ["ug", "Undergraduate"],
  ["graduate", "Graduate"], ["working", "Working professional"],
];

// field: { key, label, type, options?, col?, placeholder?, max? }
// types: text | textarea | chips (multi) | one (single-select) | specs (live
//        Specialization chips — the matching vocabulary, loaded from the API)
// The v3 board's LEVEL_SETS — titles, questions, placeholders and options
// word for word (board "Career Counselling v3", read 2026-12-09). What is
// ours is the storage: `key` keeps the name earlier saves used wherever the
// board asks the same question, and `col` sends an answer to its real
// CounselingIntake column. `parentLabel` is the board's wording when the
// profile is for "My child".
const SPECS = { type: "specs", col: "career_interest_ids", max: 5 };
const SKILL_CHIPS = { type: "chips", options: SKILLS, col: "skills" };
const HIGHER_STUDIES = (label) => ({ title: "Higher studies, if that's the plan", fields: [
  { key: "study_destination", label, type: "one", options: ["India", "Abroad", "Open to both", "Not applicable"] },
  { key: "abroad_exam_status", label: "Study-abroad test readiness (if applicable)", type: "one", options: ["Not applicable", "Not started yet", "Preparing (GRE/GMAT/IELTS/TOEFL)", "Already have scores"] },
  { key: "abroad_country", label: "Target country (optional)", type: "text", placeholder: "e.g. USA, UK, Germany, Canada, Not sure yet" },
] });

export const LEVEL_SETS = {
  "6-8": [
    { title: "About your studies", fields: [
      { key: "board", label: "Board", type: "text", placeholder: "e.g. CBSE, ICSE, State" },
      { key: "medium", label: "Medium of instruction", type: "text", placeholder: "e.g. English, Hindi" },
      { key: "favourite_subjects", label: "Favourite subjects", parentLabel: "Your child's favourite subjects", type: "text", col: "favorite_subjects", placeholder: "e.g. Maths, Science, Art" },
    ] },
    { title: "Interests & activities", fields: [
      { key: "activities", label: "Activities and hobbies", parentLabel: "Your child's activities and hobbies", type: "text", placeholder: "e.g. drawing, cricket, coding" },
      { key: "clubs", label: "School competitions or clubs (optional)", parentLabel: "School competitions or clubs your child joins (optional)", type: "text", placeholder: "e.g. debate, quiz, science club" },
      { key: "learning_style", label: "Preferred learning style", parentLabel: "Your child's preferred learning style", type: "one", options: ["Visual", "Reading", "Hands-on", "Group discussion"] },
    ] },
    { title: "How you work", fields: [
      { key: "work_style", label: "Do you prefer working…", parentLabel: "Your child prefers working…", type: "one", options: ["Alone", "In a team", "Both equally"] },
      { key: "dream_job", label: "Dream job (optional)", parentLabel: "Your child's dream job (optional)", type: "text", placeholder: "What would you love to be?" },
      { key: "interests", label: "Directions to explore (pick any)", parentLabel: "Directions to explore for your child (pick any)", ...SPECS },
    ] },
  ],

  "9-10": [
    { title: "Interests & strengths", fields: [
      { key: "favourite_subjects", label: "Favourite subjects", type: "text", col: "favorite_subjects", placeholder: "e.g. Maths, Science, Social Studies" },
      { key: "interests", label: "Career interests (pick 1–5)", ...SPECS },
      { key: "preferred_stream", label: "Preferred stream after Class 10", type: "one", options: ["Science", "Commerce", "Arts (Humanities)", "Not sure yet"] },
    ] },
    { title: "Skills & goals", fields: [
      { key: "skills", label: "Skills and strengths", ...SKILL_CHIPS },
      { key: "work_style", label: "Preferred working style", type: "one", options: ["Alone", "In a team", "Both equally"] },
      { key: "goals_2y", label: "What are your goals for the next 2 years?", type: "textarea", col: "short_term_goals", placeholder: "e.g. Score well in boards and clear a stream I love" },
    ] },
    { title: "Preferences (optional)", fields: [
      { key: "budget", label: "Budget for further studies", type: "text", placeholder: "e.g. Any / Under ₹2L / Under ₹5L" },
      { key: "location", label: "Preferred location", type: "text", placeholder: "e.g. Home city, Metro, Anywhere in India, Abroad" },
    ] },
  ],

  "11-12": [
    { title: "Your stream & goals", fields: [
      { key: "current_stream", label: "Current stream", type: "one", options: ["Science (PCM)", "Science (PCB)", "Science (PCMB)", "Commerce", "Arts (Humanities)"] },
      { key: "preferred_degree", label: "Preferred degree", type: "text", placeholder: "e.g. B.Tech, MBBS, BBA, BA Psychology" },
      { key: "exams", label: "Entrance exams you're considering", type: "text", placeholder: "e.g. JEE Main, NEET, CUET, CLAT" },
    ] },
    { title: "Career direction", fields: [
      { key: "interests", label: "Career interests (pick 1–5)", ...SPECS },
      { key: "career_goals", label: "Career goals", type: "textarea", col: "long_term_goals", placeholder: "e.g. Product engineer at a tech company" },
      { key: "study_where", label: "Prefer to study in", type: "one", options: ["India", "Abroad", "Open to both"] },
    ] },
    { title: "Budget & language", fields: [
      { key: "budget", label: "Budget for further studies (optional)", type: "text", placeholder: "e.g. Any / Under ₹5L / Under ₹15L" },
      { key: "languages", label: "Languages you're comfortable being counselled in", type: "text", col: "languages", placeholder: "e.g. English, Hindi, Mizo" },
    ] },
  ],

  diploma: [
    { title: "Your programme", fields: [
      { key: "programme", label: "Current diploma / programme", type: "text", placeholder: "e.g. Diploma in Mechanical Engineering, Year 2" },
      { key: "skills", label: "Skills you've built", ...SKILL_CHIPS },
      { key: "projects", label: "Internships or projects (optional)", type: "text", placeholder: "Any hands-on experience" },
    ] },
    { title: "Direction", fields: [
      { key: "interests", label: "Industries of interest", ...SPECS },
      { key: "next_step", label: "What's next?", type: "one", options: ["Placement / job", "Higher studies", "Government job", "Start something of my own"] },
      { key: "goal_5y", label: "Where do you want to be in 3–5 years?", type: "textarea", col: "long_term_goals", placeholder: "Career goal in your own words" },
    ] },
  ],

  ug: [
    { title: "Your degree", fields: [
      { key: "degree", label: "Current degree & year", type: "text", placeholder: "e.g. B.Sc Computer Science, Year 3" },
      { key: "skills", label: "Skills", ...SKILL_CHIPS },
      { key: "projects", label: "Internships / projects (optional)", type: "text", placeholder: "What have you built or worked on?" },
    ] },
    { title: "Direction & preferences", fields: [
      { key: "interests", label: "Industries of interest", ...SPECS },
      { key: "next_step", label: "What's next?", type: "one", options: ["Placement / job", "Higher studies (MS / MBA / etc.)", "Government job", "Start something of my own"] },
      { key: "goal_5y", label: "Career goals", type: "textarea", col: "long_term_goals", placeholder: "Where do you want to be in 3–5 years?" },
    ] },
    HIGHER_STUDIES("For higher studies, are you looking at India, abroad, or both?"),
  ],

  graduate: [
    { title: "Your background", fields: [
      { key: "degree", label: "Degree", type: "text", placeholder: "e.g. B.Tech CSE, 2024" },
      { key: "experience", label: "Experience (if any)", type: "text", placeholder: "e.g. 6-month internship, 1 year job" },
      { key: "skills", label: "Skills", ...SKILL_CHIPS },
    ] },
    { title: "Goals", fields: [
      { key: "interests", label: "Career interests", ...SPECS },
      { key: "career_goals", label: "Career goals", type: "textarea", col: "long_term_goals", placeholder: "Job, Master's, MBA, career switch…" },
      { key: "expected_salary", label: "Expected salary (optional)", type: "text", placeholder: "e.g. ₹6–10 LPA" },
    ] },
    { title: "Preferences", fields: [
      { key: "location", label: "Preferred location", type: "text", placeholder: "e.g. Bangalore, Anywhere in India" },
      { key: "sector", label: "Sector preference", type: "one", options: ["Government", "Private", "Either"] },
    ] },
    HIGHER_STUDIES("For a Master's/PG, are you looking at India, abroad, or both?"),
  ],

  working: [
    { title: "Your work", fields: [
      { key: "role", label: "Current role", type: "text", placeholder: "e.g. Software Engineer II" },
      { key: "years", label: "Years of experience", type: "text", placeholder: "e.g. 4" },
      { key: "industry", label: "Industry", type: "text", col: "preferred_industry", placeholder: "e.g. Fintech, Healthcare, EdTech" },
    ] },
    { title: "Direction", fields: [
      { key: "switch_or_grow", label: "What are you optimising for?", type: "one", options: ["Promotion in current role", "Switch to a new role or industry", "Higher studies", "Start something of my own"] },
      { key: "leadership", label: "Leadership aspirations", type: "one", options: ["Individual contributor", "Team lead / manager", "Senior leadership", "Not sure yet"] },
      { key: "skills", label: "Skills you want to build", ...SKILL_CHIPS },
    ] },
  ],
};

/** Steps for a level, or [] when the level is unknown/not yet chosen. */
export function stepsFor(level) {
  return LEVEL_SETS[level] || [];
}
