// The v3 board's careerPath.js, VERBATIM (board project src/counselling/careerPath.js,
// read 2026-12-09). Do not edit the rules here: MyPathPage.jsx maps the saved
// intake onto the board's wizard vocabulary (intakeToBoardProfile) and this file
// does the rest, exactly as the board does.
//
/* eslint-disable no-unused-vars -- verbatim board file; forWhomCap is unused there too */

// PLACEMENT: src/counselling/careerPath.js  (landing/frontend app)
//
// "My Path" — the personalised, rule-based guidance step.
// Explainable, no AI. Adapts to WHO the assessment is for (self / child /
// sibling / someone else) and the learner's LEVEL, then produces:
//   - a level-aware intro framing
//   - scored career directions (interest + stream + skill matches)
//   - actionable "helper" modules: choosing/changing a stream, a note for
//     parents of young children, skills to build, entrance exams to track
//   - the right guide slugs to read next
//
// Input (from the wizard state):
//   { audience, level, childClass, childAge, interests:[names],
//     skills:[names], longGoal, answers:{ preferred_stream, current_stream,
//     next_step, study_where, switch_or_grow, ... } }

// ---- Career knowledge base, keyed by the assessment's interest chips ----
// stream: which 10+2 stream the path is usually reached through.
const CAREERS = {
  "Engineering":      { stream: "science",  title: "Engineering", degrees: ["B.Tech / B.E."], exams: ["JEE Main", "JEE Advanced", "state CETs"], skills: ["Mathematics", "Logical thinking", "Problem solving"], salary: "₹4–15 LPA to start", guides: ["after-12-science", "undergraduate"] },
  "Medical":          { stream: "science",  title: "Medicine & Healthcare", degrees: ["MBBS", "BDS", "BAMS", "Nursing", "Allied health"], exams: ["NEET-UG"], skills: ["Science", "Analytical skills"], salary: "₹6–12 LPA after housejob", guides: ["after-12-science", "undergraduate"] },
  "IT":               { stream: "science",  title: "Software & IT", degrees: ["B.Tech CSE", "BCA", "B.Sc IT"], exams: ["JEE", "CUET", "university tests"], skills: ["Programming", "Logical thinking", "Problem solving"], salary: "₹4–18 LPA to start", guides: ["after-12-science", "undergraduate"] },
  "AI":               { stream: "science",  title: "Artificial Intelligence & ML", degrees: ["B.Tech CSE/AI", "B.Sc Data Science"], exams: ["JEE", "CUET"], skills: ["Mathematics", "Programming", "Analytical skills"], salary: "₹8–25 LPA to start", guides: ["after-12-science", "undergraduate"] },
  "Cybersecurity":    { stream: "science",  title: "Cybersecurity", degrees: ["B.Tech CSE", "B.Sc Cyber Security"], exams: ["JEE", "CUET"], skills: ["Programming", "Critical thinking"], salary: "₹5–20 LPA to start", guides: ["after-12-science", "undergraduate"] },
  "Data Science":     { stream: "science",  title: "Data Science & Analytics", degrees: ["B.Sc / B.Tech Data Science", "Statistics"], exams: ["JEE", "CUET", "ISI"], skills: ["Mathematics", "Analytical skills", "Programming"], salary: "₹6–22 LPA to start", guides: ["after-12-science", "undergraduate"] },
  "Business":         { stream: "commerce", title: "Business & Management", degrees: ["BBA", "BMS", "B.Com (Hons)"], exams: ["IPMAT", "CUET", "NPAT", "SET"], skills: ["Communication", "Leadership"], salary: "₹4–10 LPA to start", guides: ["after-12-commerce", "undergraduate"] },
  "Finance":          { stream: "commerce", title: "Finance & Accounting", degrees: ["B.Com", "CA", "CFA", "BBA Finance"], exams: ["CA Foundation", "CUET"], skills: ["Mathematics", "Analytical skills"], salary: "₹5–15 LPA (CA higher)", guides: ["after-12-commerce", "undergraduate"] },
  "Entrepreneurship": { stream: "commerce", title: "Entrepreneurship", degrees: ["BBA", "B.Com", "any + venture"], exams: ["IPMAT", "CUET"], skills: ["Leadership", "Creativity", "Communication"], salary: "Varies widely", guides: ["after-12-commerce", "undergraduate"] },
  "Hotel Management": { stream: "commerce", title: "Hotel & Hospitality Management", degrees: ["BHM", "BBA Hospitality"], exams: ["NCHMCT JEE"], skills: ["Communication", "Teamwork"], salary: "₹3–8 LPA to start", guides: ["after-12-commerce"] },
  "Government Jobs":  { stream: "arts",     title: "Government & Public Sector", degrees: ["Any bachelor's"], exams: ["SSC", "state PSC", "banking", "railways"], skills: ["Critical thinking", "Time management"], salary: "₹4–12 LPA + benefits", guides: ["after-12-arts", "undergraduate"] },
  "Defence":          { stream: "science",  title: "Defence & Armed Forces", degrees: ["NDA route", "any bachelor's + CDS"], exams: ["NDA", "CDS", "AFCAT"], skills: ["Leadership", "Teamwork"], salary: "₹6–12 LPA + benefits", guides: ["after-12-science", "undergraduate"] },
  "Teaching":         { stream: "any",      title: "Teaching & Education", degrees: ["B.A/B.Sc + B.Ed", "Integrated ITEP"], exams: ["CUET", "CTET later"], skills: ["Communication", "Writing"], salary: "₹3–9 LPA to start", guides: ["after-12-arts", "undergraduate"] },
  "Design":           { stream: "any",      title: "Design", degrees: ["B.Des", "BFA"], exams: ["NID DAT", "NIFT", "UCEED"], skills: ["Creativity", "Drawing"], salary: "₹4–12 LPA to start", guides: ["after-12-arts", "undergraduate"] },
  "Law":              { stream: "any",      title: "Law", degrees: ["5-yr BA LLB", "BBA LLB"], exams: ["CLAT", "AILET", "LSAT India"], skills: ["Communication", "Critical thinking", "Writing"], salary: "₹5–15 LPA to start", guides: ["after-12-arts", "undergraduate"] },
  "Civil Services":   { stream: "any",      title: "Civil Services (IAS/IPS)", degrees: ["Any bachelor's"], exams: ["UPSC CSE", "state PSC"], skills: ["Critical thinking", "Writing", "Communication"], salary: "₹10 LPA + prestige", guides: ["after-12-arts", "undergraduate"] },
  "Agriculture":      { stream: "science",  title: "Agriculture & Allied Sciences", degrees: ["B.Sc Agriculture", "B.Tech Agri"], exams: ["ICAR AIEEA", "state CETs"], skills: ["Science", "Problem solving"], salary: "₹3–8 LPA to start", guides: ["after-12-science"] },
  "Aviation":         { stream: "science",  title: "Aviation & Aeronautics", degrees: ["B.Tech Aero", "Pilot training", "Aircraft maintenance"], exams: ["JEE", "DGCA", "NDA"], skills: ["Science", "Mathematics"], salary: "₹5–25 LPA (pilots higher)", guides: ["after-12-science"] },
  "Animation":        { stream: "any",      title: "Animation & VFX", degrees: ["B.Des Animation", "BA Animation"], exams: ["NID", "portfolio-based"], skills: ["Creativity", "Drawing"], salary: "₹3–10 LPA to start", guides: ["after-12-arts"] },
  "Fashion":          { stream: "any",      title: "Fashion Design", degrees: ["B.Des Fashion", "B.Sc Fashion"], exams: ["NIFT", "NID", "UCEED"], skills: ["Creativity", "Drawing"], salary: "₹3–10 LPA to start", guides: ["after-12-arts"] },
  "Architecture":     { stream: "science",  title: "Architecture", degrees: ["B.Arch"], exams: ["NATA", "JEE Paper 2"], skills: ["Drawing", "Mathematics", "Creativity"], salary: "₹4–10 LPA to start", guides: ["after-12-science"] },
  "Media":            { stream: "any",      title: "Media & Communication", degrees: ["BJMC", "BA Mass Comm"], exams: ["CUET", "IIMC", "XIC"], skills: ["Communication", "Writing", "Creativity"], salary: "₹3–9 LPA to start", guides: ["after-12-arts", "undergraduate"] },
  "Research":         { stream: "science",  title: "Scientific Research", degrees: ["B.Sc → M.Sc → PhD", "Integrated MS"], exams: ["IISER", "JEE", "CUET"], skills: ["Science", "Analytical skills", "Critical thinking"], salary: "Stipend → ₹6–15 LPA", guides: ["after-12-science", "undergraduate"] },
  "Psychology":       { stream: "any",      title: "Psychology", degrees: ["BA/B.Sc Psychology"], exams: ["CUET"], skills: ["Communication", "Analytical skills"], salary: "₹3–9 LPA to start", guides: ["after-12-arts", "undergraduate"] },
  "Pharmacy":         { stream: "science",  title: "Pharmacy", degrees: ["B.Pharm", "D.Pharm"], exams: ["state CETs", "GPAT later"], skills: ["Science"], salary: "₹3–7 LPA to start", guides: ["after-12-science"] },
  "Biotechnology":    { stream: "science",  title: "Biotechnology", degrees: ["B.Tech / B.Sc Biotech"], exams: ["JEE", "CUET", "state CETs"], skills: ["Science", "Analytical skills"], salary: "₹3–9 LPA to start", guides: ["after-12-science"] },
  "Environment":      { stream: "science",  title: "Environmental Science", degrees: ["B.Sc Environmental Science"], exams: ["CUET", "state CETs"], skills: ["Science", "Critical thinking"], salary: "₹3–8 LPA to start", guides: ["after-12-science"] },
  "Sports":           { stream: "any",      title: "Sports & Athletics", degrees: ["BPEd", "B.Sc Sports Science"], exams: ["trials", "CUET"], skills: ["Teamwork", "Time management"], salary: "Varies widely", guides: ["class-10"] },
  "Fine Arts":        { stream: "any",      title: "Fine Arts", degrees: ["BFA"], exams: ["portfolio / university tests"], skills: ["Creativity", "Drawing"], salary: "₹2–8 LPA to start", guides: ["after-12-arts"] },
  "Music":            { stream: "any",      title: "Music", degrees: ["BA/B.Mus"], exams: ["auditions", "CUET"], skills: ["Creativity"], salary: "Varies widely", guides: ["after-12-arts"] },
};

const STREAM_LABEL = { science: "Science", commerce: "Commerce", arts: "Arts (Humanities)" };
const STREAM_GUIDE = { science: "after-12-science", commerce: "after-12-commerce", arts: "after-12-arts" };

// Concrete allied-route detail for a Class 11-12 stream mismatch: what actually
// bridges `cur` (current stream key) to the career the learner wants, named exams included.
function alliedRouteDetail(cur, career) {
  const info = CAREERS[career.name];
  const exams = info && info.exams.length ? info.exams.join(", ") : "the relevant entrance exam";
  if (career.stream === "science") {
    return `${career.title} needs Physics/Chemistry/Maths or Biology on the transcript, which ${STREAM_LABEL[cur] || "the current stream"} doesn't cover. The realistic bridge: sit the NIOS Class 12 exam in the missing subject(s) as a private candidate (one extra exam cycle, roughly 6 months of prep, no need to repeat the year) — that adds the subject to the record and opens ${exams} the following cycle. NIOS results are accepted by JEE, NEET and most state CETs.`;
  }
  if (career.stream === "commerce" || career.stream === "arts") {
    return `${career.title} is largely stream-agnostic — ${exams} test aptitude, not a specific Class 11-12 subject combination, so ${STREAM_LABEL[cur] ? "moving from " + STREAM_LABEL[cur] : "the current stream"} usually needs no formal bridge at all. Confirm the exact eligibility line (some ask for a minimum aggregate, not a subject) on the exam's official page before ruling anything in or out.`;
  }
  return `${career.title} accepts more than one stream, so check ${exams} eligibility directly — most list accepted streams on the official notification rather than requiring a formal bridge.`;
}

// Fields where the entrance exam requires SPECIFIC Class 12 subjects that a
// Commerce/Arts/other-science background usually won't have on the transcript —
// switching in isn't a certification-away thing, it's a redo-12th-then-fresh-degree thing.
const GATED_FIELDS = {
  "Medical":       { subjects: "Physics, Chemistry and Biology in Class 12", exam: "NEET-UG", alt: "allied health roles (nursing, hospital administration, medical lab technology, health-tech) that don't require NEET" },
  "Architecture":  { subjects: "Physics, Chemistry and Mathematics in Class 12", exam: "NATA / JEE Paper 2", alt: "interior design or B.Des programmes, which are portfolio-based and don't need a PCM transcript" },
  "Pharmacy":      { subjects: "Physics, Chemistry and Biology or Mathematics in Class 12", exam: "state pharmacy CETs", alt: "pharma sales, regulatory affairs, or health-tech roles that hire non-B.Pharm graduates" },
  "Agriculture":   { subjects: "Physics, Chemistry and Biology in Class 12", exam: "ICAR AIEEA", alt: "agri-business or agri-tech roles, which are open to any graduate" },
  "Aviation":      { subjects: "Physics, Chemistry and Mathematics in Class 12", exam: "JEE / DGCA route", alt: "aviation management or ground operations roles, which don't need the PCM route" },
  "Biotechnology": { subjects: "Physics, Chemistry and Biology or Mathematics in Class 12", exam: "state/university CETs", alt: "biotech business development or regulatory roles that hire any-graduate candidates" },
};
// Fields that need PCM in Class 12 for a fresh Bachelor's, but where the industry
// itself also hires on skill (certifications, portfolios, MCA-style bridges) —
// so a switch is still realistic without redoing Class 12.
const SOFT_TECH_FIELDS = new Set(["Engineering", "IT", "AI", "Cybersecurity", "Data Science"]);

// Postgraduate-abroad guidance for UG/graduate profiles that said so in the dynamic
// questions. Maps the top interest's field to the standardised test it actually needs,
// since India's entrance exams (JEE/CAT/etc.) don't apply abroad.
function pgAbroadAction(target, answers) {
  const dest = answers.study_destination || "";
  if (dest !== "Abroad" && dest !== "Open to both") return null;
  const examStatus = answers.abroad_exam_status || "";
  const country = answers.abroad_country || "";
  const stream = target ? target.stream : "";
  let course, test;
  if (stream === "science" && target && ["Engineering", "IT", "AI", "Cybersecurity", "Data Science", "Research", "Biotechnology"].includes(target.name)) { course = `an MS in ${target.title}`; test = "GRE"; }
  else if (target && ["Business", "Finance", "Entrepreneurship"].includes(target.name)) { course = "an MBA or MS in Management"; test = "GMAT (or GRE, accepted by a growing number of programmes)"; }
  else if (target) { course = `a Master's in ${target.title}`; test = "GRE (required by some programmes, optional at others — check per university)"; }
  else { course = "a Master's programme"; test = "GRE or GMAT depending on the field"; }
  const steps = [
    { label: "Shortlist the programme type", detail: `Based on ${target ? target.title : "the chosen interest"}, that's typically ${course}.` },
    { label: "Clear the required tests", detail: `${test}, plus IELTS or TOEFL for English proficiency — almost every country and university asks for one of these regardless of field.` },
    { label: "Build the application package", detail: "Statement of purpose, letters of recommendation, transcripts, and a resume/CV — start these 8–10 months before the intake, since LORs take time to collect." },
    { label: "Apply, then handle funding and the visa", detail: `${country ? "For " + country + ", " : ""}confirm the visa's financial-proof requirement and scholarship/assistantship deadlines early — they often close before the application deadline itself.` },
  ];
  if (examStatus === "Not started yet") steps.splice(1, 0, { label: "Start test prep now", detail: "Not having started is fine this early, but GRE/GMAT plus IELTS/TOEFL together need 4–6 months of consistent prep — block that time before the intake." });
  else if (examStatus === "Preparing (GRE/GMAT/IELTS/TOEFL)") steps[1].detail += " Keep the current prep on schedule — aim to have scores in hand at least 2 months before applications open.";
  else if (examStatus === "Already have scores") steps[1] = { label: "Scores are in hand", detail: "With the tests done, the timeline now runs on the application package and university shortlist — a counsellor can help match programmes to the score band." };
  return { icon: "compass", title: "Postgraduate abroad: what it actually involves", body: `Studying for a Master's abroad runs on a different track from Indian entrance exams — here's the real sequence for ${target ? target.title.toLowerCase() : "the field chosen above"}.`, steps, cta: { label: "Talk to a counsellor about country & university shortlisting →", matches: true } };
}

// Which broad level bucket are we in?
function bucketOf(level) {
  if (level === "Class 6–8") return "middle";
  if (level === "Class 9–10") return "junior";
  if (level === "Class 11–12") return "senior";
  if (level === "Diploma" || level === "Undergraduate") return "college";
  if (level === "Graduate") return "graduate";
  if (level === "Working professional") return "working";
  return "college";
}

// Normalise a chosen-stream answer ("Science (PCM)" / "Commerce" / …) to a key.
function streamKey(s) {
  if (!s) return "";
  const l = s.toLowerCase();
  if (l.includes("science")) return "science";
  if (l.includes("commerce")) return "commerce";
  if (l.includes("art") || l.includes("humanit")) return "arts";
  return "";
}

export function buildCareerPath(state) {
  const s = state || {};
  const audience = s.audience || "Myself";
  const level = s.level || "";
  const bucket = bucketOf(level);
  const interests = (s.interests || []).slice();
  const skills = (s.skills || []).slice();
  const answers = s.answers || {};
  const intent = s.intent || "";
  const isSwitchIntent = intent === "Switch my stream or course";
  const isForChild = audience === "My child";
  const isSelf = audience === "Myself";
  const forWhom = isSelf ? "you" : isForChild ? "your child" : "them";
  const forWhomCap = forWhom.charAt(0).toUpperCase() + forWhom.slice(1);
  const subj = isSelf ? "you" : isForChild ? "your child" : "they";
  const subjCap = subj.charAt(0).toUpperCase() + subj.slice(1);
  const be = isSelf || subj === "they" ? "are" : "is";
  const poss = isSelf ? "your" : isForChild ? "your child's" : "their";

  // The stream the learner is on / leaning towards, if any.
  const chosenStream = streamKey(answers.current_stream || answers.preferred_stream || "");

  // ---- Score & rank career directions from chosen interests ----
  const scored = interests
    .map((name) => {
      const c = CAREERS[name];
      if (!c) return null;
      let score = 5; // interest match (chosen) = +5
      const why = [`${subjCap} chose ${name} as an interest.`];
      if (chosenStream && (c.stream === chosenStream || c.stream === "any")) {
        score += 4;
        if (c.stream === chosenStream) why.push(`It fits the ${STREAM_LABEL[chosenStream]} stream ${subj} ${be} on.`);
      }
      const skillHits = skills.filter((sk) => c.skills.includes(sk));
      if (skillHits.length) { score += Math.min(skillHits.length, 3) * 3; why.push(`${poss.charAt(0).toUpperCase() + poss.slice(1)} strengths (${skillHits.slice(0, 3).join(", ")}) transfer well here.`); }
      // Eligibility check: gated fields need a specific stream on record. If we know the
      // learner's stream and it doesn't match, this isn't just a lower fit — it's blocked
      // without first bridging the subject gap, so score it down and flag it.
      const gate = GATED_FIELDS[name];
      const blocked = !!(gate && chosenStream && c.stream !== chosenStream && c.stream !== "any");
      if (blocked) score = Math.max(1, score - 6);
      const maxScore = 5 + 4 + 9;
      // Every direction here is one the learner picked, so the floor is a fair 50%; stream & skills lift it.
      const match = blocked ? Math.max(25, Math.round((score / maxScore) * 100)) : Math.min(96, 50 + Math.round(((score - 5) / (maxScore - 5)) * 46));
      const nextSteps = [];
      if (c.degrees.length) nextSteps.push("Typical degrees: " + c.degrees.join(", "));
      if (c.exams.length) nextSteps.push("Entrance exams to know: " + c.exams.join(", "));
      if (c.skills.length) nextSteps.push("Skills to build now: " + c.skills.join(", "));
      return { name, title: c.title, stream: c.stream, match, why, nextSteps, salary: c.salary, guides: c.guides, eligibilityNote: blocked ? `Needs the ${STREAM_LABEL[c.stream]} stream — see the switch guidance below` : "" };
    })
    .filter(Boolean)
    .sort((a, b) => b.match - a.match);

  const paths = scored.slice(0, 4);

  // Streams that the chosen interests point to (for stream advice)
  const streamVotes = {};
  scored.forEach((p) => { if (p.stream !== "any") streamVotes[p.stream] = (streamVotes[p.stream] || 0) + 1; });
  const suggestedStream = Object.keys(streamVotes).sort((a, b) => streamVotes[b] - streamVotes[a])[0] || "";

  // ---- Actionable helper modules, level & audience aware ----
  const actions = [];
  let seniorMismatch = null;

  if (bucket === "middle") {
    actions.push({
      icon: "compass",
      title: isForChild ? "Explore widely — it's too early to lock a career" : "Explore widely — you don't have to decide yet",
      body: isForChild
        ? "At this age the goal isn't to pick a career, it's to notice what your child naturally enjoys and is good at. Expose them to many activities and watch what they return to."
        : "At Class 6–8 the goal isn't to choose a career — it's to try lots of things and notice what you enjoy. Your interests will keep changing, and that's completely normal.",
    });
    actions.push({
      icon: "spark",
      title: "Build these strengths early",
      body: (skills.length ? "Keep growing " + skills.slice(0, 4).join(", ") + ". " : "") + "Reading, curiosity, communication and problem-solving help in every future path. Join a club or competition that matches an interest.",
    });
    if (isForChild) {
      actions.push({
        icon: "heart",
        title: "A note for parents",
        body: "Securing a young child's future is less about early specialisation and more about a strong, happy foundation: encourage effort over marks, let them try and fail safely, and revisit their interests every few months as they grow.",
      });
    }
  } else if (bucket === "junior") {
    const stream = suggestedStream;
    actions.push({
      icon: "signpost",
      title: stream ? `Suggested stream: ${STREAM_LABEL[stream]}` : "Choosing your stream",
      body: stream
        ? `${poss.charAt(0).toUpperCase() + poss.slice(1)} interests lean towards ${STREAM_LABEL[stream]}. That's the biggest decision after Class 10 — it opens some paths and narrows others, so weigh it against ${poss} favourite and strongest subjects, not just what friends pick.`
        : "The biggest decision after Class 10 is the stream. Pick a few career interests above and we'll point at the stream that fits.",
      cta: stream ? { label: "Read the After Class 10 guide →", guide: "class-10" } : { label: "Read the After Class 10 guide →", guide: "class-10" },
    });
    actions.push({
      icon: "swap",
      title: "Can this be changed later?",
      body: "Yes — but it's easier now than later. Streams can be switched at the start of Class 11, and some careers can be reached from more than one stream. Choosing thoughtfully now saves a harder switch afterwards.",
    });
  } else if (bucket === "senior") {
    const cur = chosenStream;
    // Detect a mismatch: any top interest that needs a different, specific stream.
    const mismatch = paths.find((p) => p.stream !== "any" && cur && p.stream !== cur);
    seniorMismatch = mismatch;
    if (!isSwitchIntent) {
      if (mismatch) {
        actions.push({
          icon: "alert",
          title: `Heads up: ${mismatch.title} usually needs the ${STREAM_LABEL[mismatch.stream]} stream`,
          body: `${subjCap} ${be} on ${STREAM_LABEL[cur] || "a different stream"} but interested in ${mismatch.title}. Options: (1) reach it through an allied course that accepts ${poss} stream, (2) add the missing subject via NIOS/self-study where the exam allows it, or (3) discuss a re-stream with a counsellor before it's too late. Don't drop the plan — map the real route.`,
          cta: { label: "Talk to a counsellor about this →", matches: true },
        });
      } else {
        actions.push({
          icon: "swap",
          title: "Thinking of changing your stream or subjects?",
          body: "In Class 11–12 a full stream change is hard, but a subject swap early in Class 11 is often possible, and many careers accept more than one stream. If a path above needs a different subject, ask a counsellor for the cleanest route.",
          cta: { label: "Talk to a counsellor →", matches: true },
        });
      }
    }
    const allExams = [...new Set(paths.flatMap((p) => CAREERS[p.name] ? CAREERS[p.name].exams : []))].slice(0, 6);
    if (allExams.length) actions.push({ icon: "target", title: "Entrance exams to track", body: allExams.join(" · ") + ". Note their windows now and build a term-by-term prep plan." });
  } else if (bucket === "college") {
    const next = answers.next_step || "";
    actions.push({
      icon: "target",
      title: next ? `Plan for: ${next}` : "Turn your degree into a direction",
      body: next
        ? `${poss.charAt(0).toUpperCase() + poss.slice(1)} goal is "${next}". Line up internships, projects and certifications that prove it — real work beats marks for the next step.`
        : "Internships and projects matter more than marks from here. Pick 2–3 skills above and build something you can show.",
    });
    actions.push({ icon: "swap", title: "Want to switch fields?", body: "It's very doable at this stage. A minor, online certification, or an internship in the new field is usually enough to pivot without starting over — a counsellor can map the shortest bridge." });
    const pga = pgAbroadAction(paths[0], answers);
    if (pga) actions.push(pga);
  } else if (bucket === "graduate") {
    actions.push({ icon: "target", title: "Job, higher studies, or a switch", body: "All three are open. If aiming for a Master's/MBA, start test prep; if job-hunting, sharpen a portfolio; if switching, do a focused certification first." });
    actions.push({ icon: "spark", title: "Upskill with intent", body: (skills.length ? "Build on " + skills.slice(0, 3).join(", ") + " and " : "") + "add one in-demand, role-specific skill. Recommended LMS courses appear below." });
    const pgaG = pgAbroadAction(paths[0], answers);
    if (pgaG) actions.push(pgaG);
  } else if (bucket === "working") {
    const dir = answers.switch_or_grow || "";
    actions.push({
      icon: "signpost",
      title: dir ? `Optimising for: ${dir}` : "Grow where you are, or switch",
      body: dir
        ? `You chose "${dir}". ${dir.toLowerCase().includes("switch") ? "A structured certification plus a bridging project makes a mid-career switch credible." : dir.toLowerCase().includes("promotion") ? "Target the specific skills your next level is evaluated on, and take on visible ownership." : "Map the qualification path and protect study time weekly."}`
        : "Decide between growing in your current role and switching. Target the skills your next level needs, and take on visible ownership.",
    });
    actions.push({ icon: "swap", title: "Career transition, done safely", body: "Transition without a pay cliff: upskill while employed, build proof in the new area on the side, then move. A counsellor can sequence it for your situation." });
  }

  // ---- Explicit "can I switch, and how" guidance when that's the stated intent ----
  // Structured as a short verdict (body) + an ordered list of concrete steps,
  // instead of one dense "(1)...(2)...(3)..." paragraph.
  if (isSwitchIntent) {
    let switchBody, switchSteps;
    if (bucket === "middle") {
      switchBody = "Yes — this is the easiest time to do it. Nothing is locked in yet at Class 6–8, so there's no formal stream or course to switch from.";
      switchSteps = [{ label: "Use these years to explore", detail: "Try the interests above and firm up direction before the Class 10 boundary, when the first real choice arrives." }];
    } else if (bucket === "junior") {
      switchBody = "Yes, easily — the real switch point is the Class 10→11 boundary, which hasn't happened yet.";
      switchSteps = [{ label: "Focus on the stream decision", detail: "There's nothing to formally change right now; the decision that matters is which stream to pick for Class 11, covered above." }];
    } else if (bucket === "senior") {
      if (!chosenStream) {
        switchBody = "In general, yes — the exact route depends on timing and the target field.";
        switchSteps = [
          { label: "Check the school's window", detail: "Most schools allow a stream change only in the opening weeks of Class 11. After that, the timetable and continuous assessments make it hard." },
          { label: "Find the bridge for the target field", detail: "Science-track careers usually need a NIOS Class 12 exam in the missing subject(s). Most Commerce and Arts careers are stream-agnostic and need no bridge at all." },
          { label: "Last resort: repeat the year", detail: "If a full switch is unavoidable, repeating Class 11 in the new stream is the realistic option." },
        ];
        switchBody += " Add the stream currently underway to the profile for the exact route instead of this general one.";
      } else if (seniorMismatch) {
        switchBody = `${subjCap} ${be} on ${STREAM_LABEL[chosenStream]} but interested in ${seniorMismatch.title}, which usually needs ${STREAM_LABEL[seniorMismatch.stream]}.`;
        switchSteps = [
          { label: "Check the school's window", detail: "Most schools allow a stream change only in the opening weeks of Class 11. After that, the timetable and continuous assessments make it hard." },
          { label: "Take the bridge route", detail: alliedRouteDetail(chosenStream, seniorMismatch) },
          { label: "Last resort: repeat the year", detail: "Repeating Class 11 in the new stream is worth it only if the target career strictly requires it." },
        ];
      } else {
        switchBody = "It depends on timing.";
        switchSteps = [
          { label: "Check the school's window", detail: "Most schools allow a stream change only in the opening weeks of Class 11. After that, the timetable and continuous assessments make it hard." },
          { label: "Find the bridge for the target field", detail: `Science-track careers above usually need a NIOS Class 12 exam in the missing subject(s). Careers open to ${STREAM_LABEL[chosenStream]} students, or largely stream-agnostic ones, need no bridge at all.` },
          { label: "Last resort: repeat the year", detail: "Repeating Class 11 in the new stream is worth it only if the target career strictly requires it." },
        ];
      }
    } else if (bucket === "college") {
      const target = paths[0];
      const gate = target ? GATED_FIELDS[target.name] : null;
      if (gate) {
        switchBody = `Not through a certification — ${target.title} needs ${gate.subjects} on the transcript for ${gate.exam}, which the current degree doesn't provide. This is a redo, not a bridge.`;
        switchSteps = [
          { label: "Consider an adjacent, open route first", detail: `Before committing to a full redo, check ${gate.alt} — same field, no missing-subject problem.` },
          { label: "If set on it, redo Class 12 in the missing subject(s)", detail: `NIOS Class 12 as a private candidate, roughly one year, run alongside or after the current degree.` },
          { label: "Then sit the entrance exam fresh", detail: `${gate.exam}, competing on the same footing as school-leavers, followed by the full degree from year one — no credit transfer or lateral entry applies here.` },
        ];
      } else if (target && target.stream === "science" && SOFT_TECH_FIELDS.has(target.name)) {
        switchBody = `Yes — ${target.title} is skill-hireable even without a fresh Physics/Chemistry/Maths-based degree, though the formal Bachelor's route (JEE) still needs it.`;
        switchSteps = [
          { label: "Skip the entrance-exam route", detail: "A fresh JEE-based B.Tech needs Class 12 PCM. Skip it — the faster path is proving skill directly." },
          { label: "Build a portfolio-first credential", detail: "A focused certification, bootcamp, or MCA-style bridge (open to non-CS graduates with a quantitative background) plus real projects." },
          { label: "Apply for entry-level roles on that proof", detail: "Most tech hiring at entry level weighs a working portfolio over the degree title." },
        ];
      } else {
        switchBody = "Yes, and there's more than one route.";
        switchSteps = [
          { label: "Internal transfer", detail: "A branch or programme transfer after year 1, where the college allows it and grades qualify." },
          { label: "Lateral entry", detail: "Enter a related degree through a lateral-entry route." },
          { label: "Re-attempt the entrance exam", detail: "Drop the current degree and re-attempt the entrance exam for the new field next cycle." },
          { label: "Stay and add a credential", detail: "The fastest, lowest-cost option: stay in the current degree and add a certification, minor, or online specialisation in the new field." },
        ];
      }
    } else if (bucket === "graduate") {
      const target = paths[0];
      const gate = target ? GATED_FIELDS[target.name] : null;
      if (gate) {
        switchBody = `Not through certification — ${target.title} is different from most post-degree switches. It needs ${gate.subjects} on record for ${gate.exam}, which a non-matching degree doesn't give.`;
        switchSteps = [
          { label: "Look at the adjacent, open route first", detail: `${gate.alt.charAt(0).toUpperCase() + gate.alt.slice(1)} use the same interest without the missing-subject problem — worth ruling out before a multi-year redo.` },
          { label: "If set on it, redo Class 12 in the missing subject(s)", detail: "NIOS Class 12 as a private candidate, roughly one year — the only way back into eligibility." },
          { label: "Expect a full fresh degree, not a top-up", detail: `${gate.exam}, then the complete degree from year one, on the same timeline as a school-leaver — no lateral entry or credit transfer from the current degree applies.` },
        ];
      } else if (target && target.stream === "science" && SOFT_TECH_FIELDS.has(target.name)) {
        switchBody = `Yes, but through the industry's skill-hiring route, not a fresh entrance exam — a formal ${target.title} Bachelor's via JEE would need Class 12 PCM, which isn't practical to redo now.`;
        switchSteps = [
          { label: "Build a credential", detail: "A focused certification, postgraduate diploma, or MCA-style bridge (many accept non-CS graduates with a quantitative background)." },
          { label: "Show it", detail: "A portfolio or project that demonstrates the new skill — this matters more than the credential itself." },
          { label: "Apply targeted", detail: "Apply for entry-level roles in the new field. A second Bachelor's degree is not the route here." },
        ];
      } else {
        switchBody = "Yes — post-degree, this is rarely a formal \u201cswitch\u201d. The practical route is proof of skill.";
        switchSteps = [
          { label: "Build a credential", detail: "A focused certification or postgraduate diploma in the new field." },
          { label: "Show it", detail: "A portfolio or project that demonstrates the new skill." },
          { label: "Apply targeted", detail: "Apply for entry-level roles in the new field. A second Bachelor's degree is almost never necessary." },
        ];
      }
    } else if (bucket === "working") {
      switchBody = "Yes, and it's done safest in stages, not abruptly.";
      switchSteps = [
        { label: "Upskill while employed", detail: "Start building the new field's skills without leaving the current role." },
        { label: "Build visible proof", detail: "A side project, portfolio, or volunteer work in the new area." },
        { label: "Network in", detail: "Informational conversations to learn the field and get noticed." },
        { label: "Move once proof exists", detail: "So there's no pay or seniority cliff." },
      ];
    }
    if (switchBody) actions.unshift({ icon: "swap", title: "Can this be switched, and how?", body: switchBody, steps: switchSteps, cta: { label: "Talk to a counsellor about this →", matches: true } });
  }

  // ---- Related guides ----
  let relatedGuides = [...new Set(paths.flatMap((p) => p.guides))];
  if (bucket === "middle") relatedGuides = ["middle-school", ...relatedGuides];
  if (bucket === "junior") relatedGuides = ["secondary-school", "class-10", "class-11-12", ...relatedGuides];
  if (bucket === "senior") relatedGuides = ["class-11-12", ...(chosenStream ? [STREAM_GUIDE[chosenStream]] : []), ...relatedGuides];
  if (bucket === "college" || bucket === "graduate" || bucket === "working") relatedGuides = ["undergraduate", ...relatedGuides];
  relatedGuides = [...new Set(relatedGuides)].slice(0, 4);

  // ---- Intro framing + headline ----
  const dirWord = (n) => n === 1 ? "direction fits" : "directions fit";
  let intro, headline;
  if (bucket === "middle") {
    headline = isForChild ? `Helping ${childName(s)} explore, not decide` : "Your years to explore and discover";
    intro = isForChild
      ? "The best thing you can do now is help your child discover their strengths and interests through variety — not lock in a career. Here's what the assessment suggests, and how to nurture it."
      : "You're at the perfect stage to explore. This isn't about choosing a career yet — it's about noticing what excites you and building strengths that help everywhere.";
  } else if (bucket === "junior") {
    headline = "Your path starts with the stream decision";
    intro = `Before any career choice comes the stream choice after Class 10. Based on ${poss} interests, here's the stream that fits and the directions it opens.`;
  } else if (bucket === "senior") {
    headline = paths.length ? `${paths.length} ${dirWord(paths.length)} ${poss} profile` : "Let's map your next two years";
    intro = `Class 11–12 is about converting ${poss} stream into a plan — entrances, skills and a shortlist. If a path needs a different subject or stream, we'll show the route.`;
  } else {
    headline = paths.length > 1 ? `${paths.length} ${dirWord(paths.length)} ${poss} profile` : (paths[0] ? paths[0].title : "Your career directions");
    intro = `Here's what ${poss} profile points to, why, and the concrete next steps — including how to switch tracks if you want to.`;
  }

  if (isSwitchIntent) {
    headline = isSelf ? "Can you switch your stream or course?" : "Can " + poss + " stream or course be switched?";
    intro = "Here's whether switching is realistic for " + poss + " situation and the exact process, plus the career directions " + poss + " current profile still points to.";
  }

  return { bucket, stage: bucket, headline, intro, audience, isForChild, paths, actions, relatedGuides, interests, suggestedStream };
}

function childName(s) {
  return s.childClass ? "your " + s.childClass.toLowerCase() + " child" : "your child";
}
export { CAREERS };
