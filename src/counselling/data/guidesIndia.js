// Short, Shiksha-style India career guides (3–5 min reads), condensed from
// MIDDLE 2.0, HIGH SECONDARY SCHOOL 2.0 (9–10), HIGHER SECONDARY SCHOOL 2.0
// (11–12) and UG 2.0. Each chapter is one short page: a key takeaway, a few
// short sections, one table or card set, and FAQs where useful.

const ch = (title, blocks) => ({ title, subs: [{ title: "", blocks }] });

/* ───────────────────────── MIDDLE SCHOOL (6–8) ───────────────────────── */
const MIDDLE = {
  slug: "middle-school",
  format: "article", updated: "November 2026", highlights: ["Middle school is for exploring, not deciding", "Strengths include creative, personal, social and physical ones — not just marks", "Small daily study habits beat long cramming sessions", "Every subject connects to many careers"],
  region: "india",
  title: "Middle School Guide (Classes 6–8)",
  blurb: "Know yourself, build good habits and start exploring careers — no pressure to decide yet.",
  audience: "Class 6–8",
  accent: "teal",
  readMin: 5,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "Middle school is for exploring, not deciding. Discover what you enjoy, what you're good at, and the many careers out there." },
      { t: "table", rows: [
        ["What to focus on", "Why it matters"],
        ["Knowing yourself", "Your strengths and interests are clues to future paths"],
        ["Good study habits", "Habits built now make Classes 9–10 much easier"],
        ["Life skills", "Communication, teamwork and decisions help everywhere"],
        ["Trying new activities", "Clubs, sports and hobbies reveal hidden talents"],
        ["Exploring careers", "Learn what people do — you don't have to pick one"]
      ] },
      { t: "tip", title: "Remember", body: "Your interests and abilities will change as you grow. That's normal and expected." }
    ]),
    ch("Know Yourself", [
      { t: "take", text: "Strengths aren't only marks — they can be creative, personal, social or physical too." },
      { t: "cards", title: "5 types of strengths", cols: 2, items: [
        { icon: "book", title: "Academic", body: "Solving problems, writing, learning subjects." },
        { icon: "palette", title: "Creative", body: "Drawing, music, dance, new ideas." },
        { icon: "heart", title: "Personal", body: "Kindness, patience, honesty, confidence." },
        { icon: "users", title: "Social", body: "Communication, teamwork, leadership." },
        { icon: "activity", title: "Physical", body: "Sports, coordination, being active." }
      ] },
      { t: "h", text: "Ask yourself" },
      { t: "list", items: ["Which subjects and activities make me happy?", "What do teachers and friends say I'm good at?", "What would I like to try next?"] },
      { t: "h", text: "Set one small goal" },
      { t: "p", text: "Pick a clear goal (e.g. read 20 minutes a day), break it into small steps, set a date, and celebrate progress. Small steps build confidence." }
    ]),
    ch("School & Study Habits", [
      { t: "take", text: "Studying a little every day beats studying for hours once in a while." },
      { t: "cards", title: "Habits that work", cols: 2, items: [
        { icon: "clock", title: "Study regularly", body: "A fixed time each day for homework and revision." },
        { icon: "pen", title: "Simple notes", body: "Key points in your own words." },
        { icon: "refresh", title: "Revise often", body: "Don't wait for exams." },
        { icon: "target", title: "Small tasks", body: "Break big work into steps." },
        { icon: "monitor", title: "Fewer distractions", body: "Keep the phone away while studying." },
        { icon: "help", title: "Ask for help", body: "Teachers, parents and friends are there to help." }
      ] },
      { t: "p", text: "Everyone learns differently — by reading, watching, listening, practising or discussing. Try different ways and keep what works for you." }
    ]),
    ch("Life Skills & Growing Up", [
      { t: "take", text: "Skills like communication, problem-solving and handling emotions matter as much as marks." },
      { t: "steps", title: "Solve any problem in 5 steps", items: [
        { title: "Understand it", body: "What exactly is the problem?" },
        { title: "Think of options", body: "List a few different solutions." },
        { title: "Compare", body: "What might happen with each?" },
        { title: "Choose & try", body: "Pick one and give it a go." },
        { title: "Learn", body: "If it doesn't work, try another way." }
      ] },
      { t: "h", text: "Feeling stressed or upset?" },
      { t: "list", items: ["Take a pause and a few deep breaths", "Talk to a parent, teacher or trusted adult", "Stay active and get enough sleep", "Online: never share personal details; tell an adult if something feels wrong"] }
    ]),
    ch("Explore Careers", [
      { t: "take", text: "A career is a journey of learning and work that can grow and change over time." },
      { t: "table", rows: [
        ["Career area", "Examples", "Subjects that help"],
        ["Science & Technology", "Scientist, engineer, programmer", "Maths, Science, Computers"],
        ["Health & Care", "Doctor, nurse, pharmacist", "Science (Biology)"],
        ["Business", "Entrepreneur, accountant, manager", "Maths, Social Science"],
        ["Arts & Creativity", "Designer, writer, musician", "Art, Languages"],
        ["Law & Public Service", "Lawyer, police officer, civil servant", "Social Science, English"],
        ["Environment & Nature", "Farmer, environmental scientist", "Science, Geography"]
      ] },
      { t: "p", text: "New careers keep appearing — AI, robotics, sustainability and digital media. Look at people around you (teachers, doctors, shopkeepers, farmers) and ask what they do every day." }
    ]),
    ch("Subjects & Future Options", [
      { t: "take", text: "Subjects are not only about marks — each one builds skills that lead to many careers." },
      { t: "table", rows: [
        ["Subject", "Skills it builds", "Careers it can lead to"],
        ["Mathematics", "Logical thinking, problem-solving", "Engineering, finance, data, technology"],
        ["Science", "Observation, experiments, analysis", "Healthcare, research, engineering, environment"],
        ["Languages", "Reading, writing, communication", "Media, teaching, law, writing"],
        ["Social Science", "Understanding people and society", "Law, public service, social sciences"],
        ["Computer / IT", "Digital skills, problem-solving", "Software, digital and computer fields"],
        ["Art", "Creativity, imagination", "Design, animation, fashion, media"],
        ["Physical Education", "Teamwork, discipline, fitness", "Sports, coaching, physiotherapy"]
      ] },
      { t: "tip", title: "Remember", body: "One subject can lead to many careers, and most careers use skills from more than one subject." }
    ]),
    ch("Activities & Getting Ready for Class 9", [
      { t: "take", text: "Clubs, sports, hobbies and volunteering help you find interests that classrooms don't show." },
      { t: "list", items: ["Join one club — science, reading, art, debate or coding", "Play a sport or stay active daily", "Try a creative hobby", "Help in your community or at home"] },
      { t: "h", text: "Before Class 9" },
      { t: "p", text: "Classes 9–10 bring more subjects and more responsibility. Start planning your tasks, managing your time and keeping your things organised now." }
    ]),
    ch("For Parents", [
      { t: "take", text: "Be a guide, not a decider. Listen, encourage exploration and avoid comparisons." },
      { t: "compare", title: "Small changes that help", head: ["Instead of", "Try this"], rows: [
        ["Comparing with siblings or toppers", "Praising effort and improvement"],
        ["Deciding a career for them", "Exploring options together"],
        ["Focusing only on marks", "Noticing creative, social and practical talents"]
      ] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Do I need to choose my career in middle school?", a: "No. This stage is for exploring interests, strengths and different career possibilities." },
        { q: "Are marks the only thing that matters?", a: "No. Interests, skills, effort and experiences matter too." },
        { q: "What if I don't like a subject?", a: "Find out what's hard about it and ask a teacher for support. You don't have to be great at every subject." },
        { q: "What if I change my mind later?", a: "That's completely fine. People change paths and learn new skills all the time." }
      ] }
    ])
  ],
  activities: []
};

/* ───────────────────────── CLASS 9–10 ───────────────────────── */
const SECONDARY = {
  slug: "secondary-school",
  format: "article", updated: "November 2026", highlights: ["Class 9–10 builds your base for boards and for Class 11", "Boards test understanding — revise weekly, practise past papers", "There is no single best stream: Science, Commerce, Humanities and Vocational all lead to strong careers", "Choose your stream on aptitude and research, not on friends or trends"],
  region: "india",
  title: "Class 9 & 10 Guide: Boards, Skills & Choosing a Stream",
  blurb: "Build a strong base, prepare for boards smartly and pick the right stream after Class 10.",
  audience: "Class 9–10",
  accent: "orange",
  readMin: 5,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "Classes 9 and 10 build your academic foundation and lead to your first big choice — your stream for Class 11." },
      { t: "table", rows: [
        ["Key area", "What to do"],
        ["Know yourself", "Find your top strengths, interests and values"],
        ["Board exams", "Understand concepts, revise weekly, practise past papers"],
        ["Life skills", "Communication, problem-solving, teamwork"],
        ["Explore careers", "Learn the 10 career clusters"],
        ["Choose a stream", "Match it to your aptitude and goals — not to friends"]
      ] }
    ]),
    ch("Know Yourself", [
      { t: "take", text: "Knowing your strengths, interests and values helps you pick subjects and a stream that fit who you are." },
      { t: "cards", title: "Your 5 types of strengths", cols: 2, items: [
        { icon: "book", title: "Academic", body: "Solving maths problems, reasoning, writing essays." },
        { icon: "palette", title: "Creative", body: "Drawing, story writing, design, creative problem-solving." },
        { icon: "heart", title: "Personal", body: "Patience, responsibility, curiosity, determination." },
        { icon: "users", title: "Social", body: "Leading teams, public speaking, helping classmates." },
        { icon: "activity", title: "Physical", body: "Sports, endurance, coordination." }
      ] },
      { t: "table", rows: [
        ["If you enjoy…", "Pathways worth exploring"],
        ["Science & nature", "Healthcare, engineering, biotechnology, environmental research"],
        ["Business & numbers", "Finance, management, banking, entrepreneurship"],
        ["Art & creativity", "Design, architecture, fashion, media, animation"],
        ["Helping people", "Teaching, healthcare, counselling, social work"]
      ] },
      { t: "compare", title: "Grow with a growth mindset", head: ["Instead of", "Try this"], rows: [
        ["“I'm just bad at this subject.”", "“I can't do this yet, but I can learn with practice.”"]
      ] }
    ]),
    ch("Board Exam Strategy", [
      { t: "take", text: "Boards test understanding, not memory. Steady revision beats last-minute cramming." },
      { t: "cards", title: "Study smarter", cols: 2, items: [
        { icon: "bulb", title: "Concepts first", body: "Ask \"why\" and \"how\", not just \"what\"." },
        { icon: "users", title: "Teach others", body: "Explaining a topic tests your understanding." },
        { icon: "map", title: "Visual maps", body: "Flowcharts and mind maps for complex ideas." },
        { icon: "clipboard", title: "Past papers", body: "Solve previous years' and timed sample papers." },
        { icon: "calendar", title: "Balanced timetable", body: "Extra time for tough subjects, short breaks." },
        { icon: "moon", title: "Rest well", body: "7–8 hours of sleep, food, exercise." }
      ] },
      { t: "tip", title: "Keep perspective", body: "Board results are an important milestone, but they don't define your whole future." }
    ]),
    ch("Life Skills & Well-being", [
      { t: "take", text: "Communication, problem-solving and handling pressure matter as much as marks." },
      { t: "steps", title: "Solve any problem in 5 steps", items: [
        { title: "Identify the problem", body: "What exactly is the issue or choice?" },
        { title: "Brainstorm options", body: "List a few practical solutions." },
        { title: "Compare pros & cons", body: "Think about what might happen with each." },
        { title: "Select & act", body: "Pick the best choice and try it." },
        { title: "Review & learn", body: "Check the result and adjust if needed." }
      ] },
      { t: "h", text: "Exam pressure and online safety" },
      { t: "list", items: ["Break big tasks into small steps; exercise and sleep well", "Talk to a parent, teacher or counsellor when anxious", "Use strong passwords and never share personal details online", "Tell a trusted adult if something online makes you uncomfortable"] }
    ]),
    ch("Explore Career Clusters", [
      { t: "take", text: "Career clusters group similar jobs so you can see which areas fit you." },
      { t: "table", rows: [
        ["Cluster", "Example careers", "Key subjects"],
        ["Science & Healthcare", "Doctor, nurse, pharmacist, psychologist", "Biology, Chemistry, Physics"],
        ["Engineering & Technology", "Software, civil, mechanical engineer", "Maths, Physics, Computer Sc."],
        ["Business & Finance", "CA, banker, entrepreneur, analyst", "Accountancy, Economics, Maths"],
        ["Law & Public Services", "Lawyer, judge, IAS/IPS officer", "Political Science, History, English"],
        ["Arts & Social Sciences", "Teacher, journalist, economist", "History, Economics, English"],
        ["Creative & Design", "Fashion/graphic designer, animator", "Art, Computer Sc., Media"],
        ["Hospitality & Aviation", "Chef, hotel manager, pilot", "English, Physics (for pilots)"],
        ["Sports & Fitness", "Athlete, coach, physiotherapist", "Physical Education, Biology"],
        ["Agriculture & Environment", "Agri scientist, vet, ecologist", "Biology, Chemistry, Geography"],
        ["Emerging & Digital", "AI specialist, data scientist, cybersecurity", "Maths, Computer Sc."]
      ] }
    ]),
    ch("Choosing Your Stream After Class 10", [
      { t: "take", text: "There's no single 'best' stream. Every stream leads to great careers." },
      { t: "table", rows: [
        ["Stream", "Main subjects", "Good fit if you…", "Leads to"],
        ["Science (PCM)", "Physics, Chemistry, Maths", "Like numbers, logic, machines", "Engineering, architecture, data science, aviation"],
        ["Science (PCB)", "Physics, Chemistry, Biology", "Like living things, helping patients", "MBBS, BDS, pharmacy, nursing, biotech"],
        ["Science (PCMB)", "All four", "Want both options open", "Engineering or medical"],
        ["Commerce", "Accountancy, Business, Economics, Maths", "Like business, money, startups", "CA, CS, BBA, finance, banking"],
        ["Humanities / Arts", "History, Pol. Sc., Psychology, Economics", "Like reading, writing, society", "Law, civil services, journalism, psychology"],
        ["Vocational", "IT, retail, hospitality, healthcare tech", "Learn best by doing", "Technician, chef, IT support, own business"]
      ] },
      { t: "steps", title: "Decide in 4 steps", items: [
        { title: "Know your aptitude", body: "Which subjects do you enjoy and do well in?" },
        { title: "Read the Class 11 syllabus", body: "See how hard each subject really is." },
        { title: "Check career requirements", body: "Does your dream course need a specific combination?" },
        { title: "Ignore peer pressure", body: "Don't pick a stream because friends did." }
      ] }
    ]),
    ch("Subjects That Lead to Careers", [
      { t: "table", rows: [
        ["Subject", "Stream after Class 10", "Careers"],
        ["Mathematics", "Science (PCM) or Commerce with Maths", "Engineering, data science, CA, economics, architecture"],
        ["Science", "Science (PCM / PCB)", "Medicine, biotechnology, pharmacy, space science"],
        ["Social Science", "Humanities or Commerce", "Law, civil services, journalism, psychology"],
        ["English", "Needed in every stream", "Law, media, PR, management, publishing"],
        ["Information Technology", "Any stream / Vocational", "Software, AI, web development, cybersecurity"],
        ["Art", "Humanities or Vocational", "Architecture, fashion, UI/UX, animation"],
        ["Physical Education", "Any stream", "Athletics, coaching, physiotherapy, defence"]
      ] },
      { t: "h", text: "Activities that help" },
      { t: "list", items: ["Clubs and competitions — debate, science fairs, Olympiads", "Sports and daily physical activity", "Community service and volunteering", "Hobbies and small passion projects"] }
    ]),
    ch("Mistakes to Avoid", [
      { t: "compare", title: "Common traps and fixes", head: ["Trap", "Fix"], rows: [
        ["Choosing what friends choose", "Focus on your own goals"],
        ["Following social-media trends", "Research what the job really involves"],
        ["Believing 'Science is the only good stream'", "All streams have scope"],
        ["Chasing salary only", "Pick a field you enjoy and build expertise"],
        ["Leaving research to the last week", "Start planning 6 months ahead"],
        ["Fearing one bad result", "Treat tests as feedback"]
      ] }
    ]),
    ch("For Parents", [
      { t: "take", text: "Praise effort over marks, avoid comparisons, and research options together." },
      { t: "list", items: ["Provide a quiet study space and a routine", "Notice talents beyond Maths and Science", "Listen to your child's interests before advising", "Start planning education costs early"] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Do Class 10 marks decide my future?", a: "No. They matter for stream cut-offs, but long-term success depends on effort, skills and adaptability." },
        { q: "What if I choose the wrong stream?", a: "Education is flexible. You can change subjects early in Class 11, and many courses (BBA, law, design, mass comm) are open to all streams." },
        { q: "Which stream is the best?", a: "The one that matches your interests and abilities. Science, Commerce, Humanities and Vocational all lead to strong careers." },
        { q: "Should parents decide the stream?", a: "Parents should guide and support. The best decisions are made together." }
      ] }
    ])
  ],
  activities: []
};

/* ───────────────────────── CLASS 11–12 ───────────────────────── */
const HIGHER_SEC = {
  slug: "class-11-12",
  format: "article", updated: "November 2026", highlights: ["Class 11–12 is focused, concept-heavy study in one stream", "Most top colleges admit through an entrance exam — know yours early", "Many courses (BBA, law, design, media, hotel management) are open to every stream", "Choose colleges on recognition, faculty and placements, not rank alone"],
  region: "india",
  title: "Class 11 & 12 Guide: Streams, Entrance Exams & Next Steps",
  blurb: "Your stream explained, key entrance exams, colleges in India and how to plan for after Class 12.",
  audience: "Class 11–12",
  accent: "green",
  readMin: 5,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "Classes 11–12 shift you from broad schooling to focused, concept-heavy study that leads to college and entrance exams." },
      { t: "compare", title: "What changes after Class 10", head: ["Class 10", "Classes 11 & 12"], rows: [
        ["Broad, general curriculum", "Focused study in one stream"],
        ["Memorising sometimes works", "Deep conceptual understanding needed"],
        ["Teacher-guided learning", "Faster pace, more self-study"]
      ] },
      { t: "list", items: ["Understand concepts, don't memorise", "Study a little every day", "Ask questions immediately", "Prepare for boards and entrance exams together"] }
    ]),
    ch("Your Stream at a Glance", [
      { t: "table", rows: [
        ["Stream", "Key subjects", "Popular courses after 12", "Main exams"],
        ["Science – PCM", "Physics, Chemistry, Maths", "B.Tech, B.Arch, B.Sc, BCA, aviation", "JEE Main/Adv, BITSAT, NATA, state CETs"],
        ["Science – PCB", "Physics, Chemistry, Biology", "MBBS, BDS, B.Pharm, Nursing, BPT, biotech", "NEET UG"],
        ["Science – PCMB", "PCM + Biology", "Engineering or medical, biomedical, bioinformatics", "JEE and/or NEET"],
        ["Commerce with Maths", "Accounts, Economics, Business, Maths", "B.Com (Hons), CA, CS, actuarial, finance", "CUET, IPMAT, CA Foundation"],
        ["Commerce without Maths", "Accounts, Economics, Business", "BBA, BMS, B.Com, hotel mgmt, law", "CUET, CLAT, NCHM JEE"],
        ["Humanities", "History, Pol. Sc., Geography, Psychology", "BA, BA LL.B, journalism, psychology, design", "CUET, CLAT, NIFT/NID"],
        ["Vocational / ITI / Polytechnic", "Trade & skill subjects", "Diploma, lateral entry to B.Tech, apprenticeships", "State polytechnic tests"]
      ] },
      { t: "tip", title: "Can I change my stream?", body: "Usually possible early in Class 11 if your school/board allows it. Check the rules quickly and plan to catch up on missed topics." }
    ]),
    ch("Careers Open to Every Stream", [
      { t: "take", text: "Many good courses accept students from any stream." },
      { t: "cards", cols: 2, items: [
        { icon: "briefcase", title: "Management", body: "BBA, BMS, IPM (via IPMAT)" },
        { icon: "scale", title: "Law", body: "Integrated BA/BBA LL.B (via CLAT/AILET)" },
        { icon: "palette", title: "Design", body: "B.Des (via NIFT, NID DAT, UCEED)" },
        { icon: "mic", title: "Media", body: "Journalism & mass communication" },
        { icon: "home", title: "Hospitality", body: "Hotel management (via NCHM JEE)" },
        { icon: "shield", title: "Civil services", body: "UPSC after any graduation" }
      ] }
    ]),
    ch("Entrance Exams & Admissions", [
      { t: "take", text: "Most top colleges admit through an entrance exam. Know yours early and register on the official website only." },
      { t: "table", rows: [
        ["Field", "Main entrance exams"],
        ["Engineering", "JEE Main, JEE Advanced, BITSAT, VITEEE, state CETs"],
        ["Medical", "NEET UG"],
        ["Central universities", "CUET UG"],
        ["Law", "CLAT, AILET"],
        ["Design", "NIFT, NID DAT, UCEED"],
        ["Architecture", "NATA, JEE Main Paper 2"],
        ["Management", "IPMAT, CUET UG"],
        ["Hotel management", "NCHM JEE"]
      ] },
      { t: "steps", title: "How admission usually works", items: [
        { title: "Shortlist courses & colleges", body: "Check eligibility and the exam needed." },
        { title: "Register & appear for the exam", body: "Track application windows and admit cards." },
        { title: "Counselling & seat allotment", body: "E.g. JoSAA for IITs/NITs, MCC for medical." },
        { title: "Documents & fees", body: "Verify documents and pay fees to confirm the seat." }
      ] }
    ]),
    ch("Colleges, Fees & Scholarships", [
      { t: "take", text: "Pick a college on accreditation, faculty, labs and placements — not ranking alone." },
      { t: "list", items: ["Check UGC recognition and NAAC grade; use NIRF rankings as one input", "Types: Central, State, Deemed, Private universities and INIs (IITs, NITs, AIIMS)", "NEP 2020: 4-year honours option with multiple entry/exit", "Scholarships: National Scholarship Portal (NSP); education loans via Vidya Lakshmi portal"] }
    ]),
    ch("Build Your Profile & Future Skills", [
      { t: "take", text: "Colleges and employers look beyond marks — start building your profile in Class 11." },
      { t: "cards", cols: 2, items: [
        { icon: "award", title: "Achievements", body: "Olympiads, competitions, school projects and club roles." },
        { icon: "heart", title: "Volunteering", body: "Community work shows responsibility and initiative." },
        { icon: "monitor", title: "Online certificates", body: "Short courses in coding, design, finance or languages." },
        { icon: "brain", title: "Future skills", body: "Analytical thinking, digital literacy, communication, adaptability." }
      ] },
      { t: "list", items: ["Make a weekly study plan that covers boards and entrance prep", "Keep a folder of certificates and project work", "Sleep well and take breaks — burnout hurts results"] }
    ]),
    ch("Mistakes to Avoid", [
      { t: "compare", head: ["Trap", "Fix"], rows: [
        ["Following peers or trends", "Choose on your aptitude and research"],
        ["Ignoring boards for entrance prep", "Prepare both together — many exams need minimum board marks"],
        ["Choosing a college by rank only", "Compare course, fees, location and placements"],
        ["Panic before exams", "Fixed routine, sleep, and talk to someone"]
      ] }
    ]),
    ch("For Parents", [
      { t: "take", text: "Support without pressure: praise effort, avoid comparisons and research options together." },
      { t: "compare", head: ["Avoid", "Do this instead"], rows: [
        ["Comparing with siblings or toppers", "Encourage steady effort and improvement"],
        ["Deciding the career for your child", "Listen first, then explore options together"],
        ["Choosing a college by name alone", "Check recognition, fees, location and placements"]
      ] },
      { t: "list", items: ["Plan the budget early: tuition, hostel, coaching and entrance fees", "Look at scholarships on the National Scholarship Portal", "Discuss education loans via the Vidya Lakshmi portal if needed"] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Is Science better than other streams?", a: "No. Each stream leads to strong careers. Choose what fits your interests and abilities." },
        { q: "Can I do tech or management without Science or Commerce?", a: "Yes. BBA, BCA (many colleges), design, law and media accept students from all streams." },
        { q: "Should I choose a college only by NIRF rank?", a: "No. Also look at your course, accreditation, fees, location and placements." },
        { q: "Do Class 12 marks matter if I write an entrance exam?", a: "Yes. Many exams and colleges have minimum Class 12 marks for eligibility." }
      ] }
    ])
  ],
  activities: []
};

/* ───────────────────────── UNDERGRADUATE ───────────────────────── */
const UG = {
  slug: "undergraduate",
  format: "article", updated: "November 2026", highlights: ["UG degrees take 3–5.5 years after Class 12", "Check UGC recognition and council approval before you join", "Entrance exams decide most professional admissions", "Build skills from Year 1: internships, projects and certifications"],
  region: "india",
  title: "Undergraduate (UG) Guide: Courses, Exams & Careers",
  blurb: "UG degrees after Class 12, entrance exams, admissions, college types and what comes after graduation.",
  audience: "Undergraduate",
  accent: "teal",
  readMin: 5,
  chapters: [
    ch("Quick Overview", [
      { t: "take", text: "UG is your first degree after Class 12 — the foundation for jobs, higher studies and professional licences." },
      { t: "table", rows: [
        ["Particular", "Details"],
        ["Eligibility", "Class 12 (10+2) or equivalent"],
        ["Duration", "3 to 5.5 years, depending on the course"],
        ["Admission", "Merit, entrance exam, or both"],
        ["Awarded", "Bachelor's degree from a recognised university"],
        ["Check", "University recognition on ugc.gov.in"]
      ] }
    ]),
    ch("How to Choose the Right Course", [
      { t: "take", text: "Use eight checks before you lock in a course — not just what friends are choosing." },
      { t: "table", rows: [
        ["Check", "Ask yourself"],
        ["Interests", "Will I enjoy studying this for 3–5 years?"],
        ["Strengths", "Does it suit what I'm good at?"],
        ["Career goals", "Does it lead to the work I want?"],
        ["Curriculum", "Do the subjects and practicals look right?"],
        ["Recognition", "Is the college UGC-recognised and council-approved?"],
        ["Career scope", "What jobs do graduates actually get?"],
        ["Higher studies", "Does it open the PG options I want?"],
        ["Cost", "Can my family manage fees, hostel and other costs?"]
      ] }
    ]),
    ch("Popular UG Courses", [
      { t: "table", rows: [
        ["Field", "Courses", "Duration"],
        ["Engineering", "B.Tech, B.E.", "4 years"],
        ["Medical & Health", "MBBS, BDS, BAMS, BHMS, BPT, B.Sc Nursing", "4–5.5 years"],
        ["Science", "B.Sc, Integrated B.Sc–M.Sc", "3–5 years"],
        ["Commerce & Management", "B.Com, B.Com (Hons), BBA, BMS", "3–4 years"],
        ["Arts & Humanities", "BA, BA (Hons), BSW", "3–4 years"],
        ["Computer Applications", "BCA", "3–4 years"],
        ["Law", "BA LL.B, BBA LL.B, B.Com LL.B", "5 years"],
        ["Design / Architecture", "B.Des / B.Arch", "4 / 5 years"],
        ["Agriculture / Pharmacy", "B.Sc Agriculture / B.Pharm", "4 years"],
        ["Hospitality / Education / Fine Arts", "BHM, B.El.Ed, BFA, BPA", "3–4 years"]
      ] },
      { t: "tip", title: "Professional courses need council approval", body: "Engineering (AICTE), medicine (NMC), law (BCI), pharmacy (PCI) and architecture (COA) — check the college is approved before you join." }
    ]),
    ch("Diplomas & Short Skill Courses", [
      { t: "take", text: "Short courses (3 months to 3 years) get you job-ready fast or add skills alongside a degree." },
      { t: "table", rows: [
        ["Area", "Examples", "Duration"],
        ["Engineering", "Polytechnic diplomas", "3 years"],
        ["IT & data", "Web dev, data analytics, AI/ML, cybersecurity", "3 months–1 year"],
        ["Design & media", "Graphic/UI-UX design, animation, video editing", "6 months–2 years"],
        ["Healthcare", "Medical lab tech, radiology, OT tech", "1–3 years"],
        ["Business", "Digital marketing, GST, Tally", "3 months–1 year"],
        ["Skilled trades (ITI)", "Electrician, fitter, welder", "1–2 years"]
      ] }
    ]),
    ch("Entrance Exams & Admission Steps", [
      { t: "table", rows: [
        ["Field", "Entrance exams"],
        ["Engineering", "JEE Main, JEE Advanced, BITSAT, VITEEE, state CETs"],
        ["Medical", "NEET UG"],
        ["Law", "CLAT, AILET"],
        ["Design / Architecture", "NIFT, NID DAT, UCEED / NATA, JEE Main Paper 2"],
        ["Central universities", "CUET UG"],
        ["Management / Hospitality", "IPMAT / NCHM JEE"],
        ["Agriculture", "ICAR AIEEA, state agriculture exams"]
      ] },
      { t: "h", text: "Documents to keep ready" },
      { t: "list", items: ["Class 10 & 12 marksheets and certificates", "Transfer & migration certificates", "Character certificate, photos, ID proof", "Category/EWS certificate (if applicable)", "Entrance exam scorecard"] }
    ]),
    ch("Types of Colleges in India", [
      { t: "table", rows: [
        ["Type", "What it means"],
        ["Central University", "Set up by Parliament, admits students nationwide (e.g. DU, BHU, JNU)"],
        ["State University", "Set up by a state, mainly serves that state"],
        ["Deemed University", "Given university status for quality and research"],
        ["Private University", "Set up under a state act, recognised by UGC"],
        ["Institutes of National Importance", "IITs, NITs, AIIMS, IIMs, IISERs"],
        ["Autonomous College", "Designs its own syllabus; degree from parent university"]
      ] }
    ]),
    ch("After Graduation", [
      { t: "take", text: "A degree opens jobs, government exams, higher studies or your own venture." },
      { t: "cards", cols: 2, items: [
        { icon: "briefcase", title: "Private jobs", body: "IT, banking, consulting, healthcare, media, startups." },
        { icon: "shield", title: "Government jobs", body: "UPSC, state PSC, SSC CGL, IBPS/SBI, RBI, railways, PSUs." },
        { icon: "award", title: "Higher studies", body: "MBA (CAT), M.Tech (GATE), MA/M.Sc (CUET-PG), NEET-PG, CLAT-PG." },
        { icon: "globe", title: "Study abroad", body: "Master's abroad via GRE/GMAT + IELTS/TOEFL." },
        { icon: "rocket", title: "Startup / freelance", body: "Business, consulting, design or tech services." }
      ] },
      { t: "p", text: "Build skills from Year 1: internships, projects, certifications and a LinkedIn profile. Learn at least one new technical or digital skill every semester." }
    ]),
    ch("Skills Employers Want", [
      { t: "cards", title: "9 workplace skills to build during your degree", cols: 2, items: [
        { icon: "message", title: "Communication", body: "Speaking, writing, presenting." },
        { icon: "brain", title: "Critical thinking", body: "Reasoning and problem-solving." },
        { icon: "monitor", title: "Digital skills", body: "Spreadsheets, cloud tools, AI awareness." },
        { icon: "wrench", title: "Technical skills", body: "Tools and software in your field." },
        { icon: "users", title: "Teamwork & leadership", body: "Working in and leading groups." },
        { icon: "clock", title: "Time management", body: "Prioritising and meeting deadlines." },
        { icon: "refresh", title: "Adaptability", body: "Learning new tools quickly." },
        { icon: "shield", title: "Professional ethics", body: "Integrity and accountability." },
        { icon: "globe", title: "Networking", body: "LinkedIn, mentors, seminars." }
      ] },
      { t: "h", text: "Government jobs after graduation" },
      { t: "table", rows: [
        ["Route", "Exams"],
        ["Civil services", "UPSC CSE (IAS, IPS, IFS, IRS), State PSC"],
        ["Staff & banking", "SSC CGL, IBPS, SBI, RBI Grade B"],
        ["Railways & defence", "RRB exams, CDS, AFCAT, CAPF"],
        ["PSUs", "ONGC, BHEL, NTPC, GAIL, SAIL (often via GATE)"]
      ] }
    ]),
    ch("FAQs", [
      { t: "faq", items: [
        { q: "Is a general degree (BA/B.Sc/B.Com) less valuable?", a: "No. With good skills, internships and a PG or certification, general degrees lead to strong careers." },
        { q: "How do I check if a private university is valid?", a: "Look it up on ugc.gov.in and check the relevant council approval for professional courses." },
        { q: "Work first or do a Master's straight away?", a: "1–2 years of work helps for MBA and some Master's; for research or academic paths, going straight can be better." },
        { q: "I'm confused between two courses — what now?", a: "Compare syllabus, career scope, fees and your interest. Talk to students already in each course." }
      ] }
    ])
  ],
  activities: []
};

export const INDIA_SHORT = [MIDDLE, SECONDARY, HIGHER_SEC, UG];
export default INDIA_SHORT;
