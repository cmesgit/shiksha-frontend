/**
 * /become-faculty — "Teach on ShikshaCom", the combined track chooser.
 *
 * Until 2026-12-08 this was a Faculty-only landing page with its own blue
 * nav and hero, even though the site navbar's single "Teach on ShikshaCom"
 * link points here for EVERY would-be teacher (design_handoff_homepage_v5
 * §6.2 — "until a combined chooser page exists"). This is that chooser.
 *
 * Tracks
 *   • skill    — Skill Development (expert marketplace, no review)
 *   • faculty  — Academy faculty (salaried, board syllabus, admin review)
 *   • counsellor — Career counselling (CounselorProfile, admin review).
 *     Opened to applicants 2026-12-10 (was "Coming soon"). NOT a
 *     TeacherProfile track: the application form is the counsellor console
 *     in the teacher app (/teacher/counsellor), and its status comes back
 *     from the same identities GET as `counsellor.status`. See
 *     work/COUNSELLOR_TRACK.md.
 *
 * The selected track lives in `?track=` so deep links work. Faculty is the
 * default because the teacher app's TrackSwitcher sends a Skill expert who
 * taps the locked Academy tab to this exact URL with no query string.
 *
 * Routing on "Apply" is unchanged from the two old intro pages (SkillIntro,
 * now removed — /become-expert redirects here) — keep it in step with
 * BecomeTeacher.jsx:
 *   faculty, signed out → /faculty/signup (account-creating wizard)
 *   faculty, signed in  → /become-a-teacher?track=academy (add-a-track)
 *   skill,   signed out → auth modal with intent=teach, track=skill
 *   skill,   signed in  → /become-a-teacher?track=skill
 *   counsellor, signed out → /register?next=/counselling/join
 *   counsellor, signed in  → the counsellor console (apply form / status)
 *
 * Renders inside the marketing <Page> (site Navbar + Footer) — see App.jsx.
 * Styles: src/css/TeachIntro.css, all `ti-` scoped, colours via --sk-*.
 */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import { TEACHER_ACADEMY_URL, TEACHER_SKILL_URL, TEACHER_COUNSELLOR_URL } from "../config/urls";
import ScribbleIcon from "../components/icons/ScribbleIcon";
import "../css/TeachIntro.css";

const TRACKS = {
  skill: {
    key: "skill",
    tone: "skill",
    icon: "idea",
    eyebrow: "Skill Development",
    title: "Skill Dev expert",
    lead: "Teach the craft you know — languages, music, coding, trades or exam coaching — to learners of any age.",
    facts: [
      { k: "You teach", v: "Anyone, any age" },
      { k: "You earn", v: "Per session or course" },
      { k: "You start", v: "Right away — no review" },
    ],
    features: [
      { icon: "edit", title: "Teach what you actually know", body: "You are not limited to a school syllabus. Build your own course or teach one to one." },
      { icon: "clock", title: "Your hours, your rates", body: "Set your own availability and decide what your sessions are worth. Nobody assigns you a timetable." },
      { icon: "check", title: "No application to wait on", body: "There is no review queue. The track is added the moment you ask for it." },
      { icon: "user", title: "One account for everything", body: "Your student side carries on as it is. Teaching is added to the account you already have." },
    ],
    stepsNew: [
      { h: "Create your account", p: "Email and a password — that's the whole form. Verify by clicking a link and you're signed in." },
      { h: "Add Skill Dev and your details", p: "What you teach, the languages you teach in, a short introduction and how your classes happen." },
      { h: "Your listing goes live", p: "Learners can find you once your profile is complete — an incomplete profile stays hidden, and we show you exactly what's missing." },
    ],
    stepsSignedIn: [
      { h: "Add Skill Dev teaching", p: "One click. No documents, no application form, no waiting for approval." },
      { h: "Tell learners what you teach", p: "Your subject, the languages you teach in, a short introduction, and whether you teach online or in person." },
      { h: "Your listing goes live", p: "Learners can find you once your profile is complete — an incomplete profile stays hidden, and we show you exactly what's missing." },
    ],
    bestFor: "Tutors, artists, coders, coaches and anyone with a skill worth paying for.",
    needs: [
      "Your name, date of birth, phone number and a profile photo",
      "What you teach and the languages you teach in",
      "A short introduction about yourself",
      "Whether you teach online, in person, or both",
    ],
    needsNote: "No degree, documents or approval needed.",
    tools: [
      { icon: "user", t: "A public expert profile with your skills, pricing and reviews" },
      { icon: "calendar", t: "Weekly availability that learners book straight into" },
      { icon: "courses", t: "Your own courses and one-to-one sessions, priced by you" },
      { icon: "message", t: "Messages from learners before and after they book" },
    ],
    cta: "Start teaching on Skill Dev",
    note: null,
  },
  faculty: {
    key: "faculty",
    tone: "faculty",
    icon: "graduation-cap",
    eyebrow: "ShikshaCom Academy",
    title: "Academy faculty",
    lead: "Join the academy's roster and teach CBSE and MBSE subjects to school students in Classes 8–12.",
    facts: [
      { k: "You teach", v: "Class 8–12 students" },
      { k: "You earn", v: "Paid by the academy" },
      { k: "You start", v: "After a 1–3 day review" },
    ],
    features: [
      { icon: "file-text", title: "Curriculum-based teaching", body: "Teach assigned subjects that follow the board syllabus — CBSE and MBSE (Mizoram Board)." },
      { icon: "live", title: "Scheduled live classes", body: "Teach live on a fixed timetable. The academy handles scheduling and student management." },
      { icon: "users", title: "Students come to you", body: "No need to find or sign up students — the academy enrols them and assigns you to the batch." },
      { icon: "dashboard", title: "One faculty dashboard", body: "Your batches, timetable, materials, assignments and grading all live in one place." },
    ],
    stepsNew: [
      { h: "Fill in your faculty application", p: "Your qualifications, teaching experience and the subjects, classes and streams you want to teach — then sign and upload the faculty agreement." },
      { h: "Verify your email & admin review", p: "Verify your email; the academy team then reviews your application within 1–3 working days. You can log in meanwhile — your teaching dashboard shows it as in review until the decision is made." },
      { h: "Get approved & start teaching", p: "Once approved you're assigned classes, your faculty dashboard is activated and you can start teaching." },
    ],
    stepsSignedIn: [
      { h: "Apply for the Faculty track", p: "Add a Faculty application to your account. If you already teach on Skill Dev, that listing stays live." },
      { h: "Admin review", p: "The academy team verifies your qualifications within 1–3 working days. The decision shows up in your teaching dashboard." },
      { h: "Get approved & start teaching", p: "Once approved you're assigned classes, your faculty dashboard is activated and you can start teaching." },
    ],
    bestFor: "Qualified school teachers and subject specialists who want a steady, structured role.",
    needs: [
      "Your highest degree, field of study and year of completion",
      "Your teaching experience (certifications like B.Ed or CTET help)",
      "The subject, classes and streams you want to teach",
      "The faculty agreement — download it, sign it and upload it",
    ],
    needsNote: "A government ID can be added at sign-up or later, during review.",
    tools: [
      { icon: "live", t: "Live classes with your batch, recorded for students to rewatch" },
      { icon: "notebook", t: "Study materials you upload chapter by chapter" },
      { icon: "edit", t: "Assignments you set, collect and grade with feedback" },
      { icon: "quiz", t: "Quizzes that students take and that mark themselves" },
    ],
    cta: "Apply as faculty",
    note: "We don't email you when the review is done — check your teaching dashboard for the decision, with a reason if it isn't approved.",
  },
};

TRACKS.counsellor = {
  key: "counsellor",
  tone: "counsellor",
  icon: "users",
  eyebrow: "Career Counselling",
  title: "Career counsellor",
  lead: "Guide students one to one on streams, entrance exams, degrees and careers.",
  facts: [
    { k: "You guide", v: "Class 6 to UG students" },
    { k: "Sessions", v: "1-to-1 video, in the app" },
    { k: "You start", v: "After an admin review" },
  ],
  features: [
    { icon: "user", title: "One student at a time", body: "Every session is one to one. Students — or their parents — book you for stream, exam, college and career decisions." },
    { icon: "clock", title: "Your hours", body: "Set the weekly times you're available. Students can only book inside them." },
    { icon: "file-text", title: "Prepared before you start", body: "You see each student's profile and their pre-session assessment before the call, not during it." },
    { icon: "edit", title: "A report they keep", body: "After the session you write private notes for yourself and a report the student reads in their dashboard." },
  ],
  stepsNew: [
    { h: "Create your account", p: "Email and a password. Verify your email and you're signed in." },
    { h: "Fill in the counsellor application", p: "Your qualifications, experience, languages and the areas you guide students in." },
    { h: "Admin review, then set your hours", p: "The ShikshaCom team reviews your profile. Once approved, choose your weekly hours and students can book you." },
  ],
  stepsSignedIn: [
    { h: "Fill in the counsellor application", p: "Your qualifications, experience, languages and the areas you guide students in. Anything else you do on ShikshaCom is not affected." },
    { h: "Admin review", p: "The ShikshaCom team reviews your profile. The decision arrives as a notification, with a note if we need more." },
    { h: "Set your hours and meet students", p: "Once approved, choose your weekly hours. Sessions happen in a private video room on ShikshaCom." },
  ],
  bestFor: "Career counsellors, school guidance teachers and psychologists who advise on study and career choices.",
  needs: [
    "The name students will see",
    "Your qualifications and years of experience",
    "The areas you guide on and the languages you speak",
    "A short introduction about yourself",
  ],
  needsNote: "Certifications and your counselling approach are optional.",
  tools: [
    { icon: "calendar", t: "Weekly availability that students book straight into" },
    { icon: "live", t: "A private in-app video room for every session" },
    { icon: "file-text", t: "Each student's profile and pre-session assessment" },
    { icon: "edit", t: "Private notes, published reports and student reviews" },
  ],
  cta: "Apply as a counsellor",
  note: "The decision arrives as a notification in your counsellor console, with a note if it isn't approved.",
};

const TRACK_KEYS = ["skill", "faculty", "counsellor"];

const CMP = [
  { k: "Who you teach", skill: "Anyone, any age", faculty: "Class 8–12 students", counsellor: "Class 6 to UG students" },
  { k: "What you teach", skill: "Your own course or 1-on-1", faculty: "CBSE / MBSE syllabus", counsellor: "Stream, exam, college and career choices" },
  { k: "Schedule", skill: "You set your own slots", faculty: "Academy assigns a timetable", counsellor: "You set your weekly hours" },
  { k: "Payment", skill: "Per session / course", faculty: "Paid by the academy, per your agreement", counsellor: "Free for students" },
  { k: "Screening", skill: "Open — no review", faculty: "Admin review · 1–3 days", counsellor: "Admin review" },
  { k: "Documents", skill: "None", faculty: "Qualifications + signed agreement", counsellor: "Qualifications, no documents to upload" },
];

const FAQS = [
  { t: "both", q: "Can I teach on Skill Dev and in the Academy?", a: "Yes, both ways round, on one account. You switch between them with the Academy / Skill Dev toggle in your teaching dashboard. Adding one never affects the other." },
  { t: "skill", q: "Do I need a degree or teaching certificate for Skill Dev?", a: "No. Skill Dev is open — there is no qualification check and no admin review. That's the Academy faculty track, which does need documents and an approval." },
  { t: "skill", q: "Why can't learners find me yet?", a: "Almost always an incomplete profile. Your listing becomes visible once your profile is complete — name, date of birth, phone number and photo as well as what you teach. Your profile page lists whatever is still missing." },
  { t: "skill", q: "What does it cost me to list?", a: "Nothing. You keep your learning account and your student profiles exactly as they are." },
  { t: "skill", q: "Can I change my mind later?", a: "Yes. You can edit or empty your profile at any time, which takes your listing back out of search." },
  { t: "faculty", q: "What subjects can faculty teach?", a: "Core CBSE and MBSE subjects for Classes 8–12 — Mathematics, Science, English, Social Science, Hindi and more — plus competitive exam courses. The academy matches you to your area of expertise." },
  { t: "faculty", q: "How are faculty paid?", a: "By the academy, on the terms set out in the faculty agreement you sign when you apply — read it before you sign. Students enrol and pay through ShikshaCom, so you never collect fees yourself." },
  { t: "faculty", q: "What if my faculty application is rejected?", a: "The decision and the reason show up in your teaching dashboard, and you can apply again from this page with updated details. Any Skill Dev listing you have is never affected." },
  { t: "counsellor", q: "Can I counsel and teach on the same account?", a: "Yes. Counselling is added to the account you already have. Once approved, a Counselling tab appears beside Academy and Skill Dev in your teaching dashboard." },
  { t: "counsellor", q: "Where do I see my application and my sessions?", a: "In the counsellor console. It shows your application while it's in review, and after approval your requests, schedule, students and reports." },
  { t: "counsellor", q: "What if my counsellor application isn't approved?", a: "The decision and the reason arrive as a notification. You can update your details and apply again from the counsellor console." },
];

const isTrack = (t) => TRACK_KEYS.includes(t);

/* What a signed-in account already holds, from the same endpoint BecomeTeacher
   uses (GET /accounts/identities/teacher/ → tracks.{skill,academy}). Statuses
   are approved | pending | rejected | locked; "pending" and "approved" are
   "held" server-side and can't be applied for again. Anything else — signed
   out, an unverified email (the endpoint 403s), a network error — leaves the
   page in its plain "apply" state, which is the right fallback. */
const DASH_URL = { faculty: TEACHER_ACADEMY_URL, skill: TEACHER_SKILL_URL, counsellor: TEACHER_COUNSELLOR_URL };
const STATUS_UI = {
  approved:  { chip: "You teach here", tone: "ok" },
  pending:   { chip: "In review", tone: "wait" },
  rejected:  { chip: "Not approved", tone: "no" },
  suspended: { chip: "Paused", tone: "no" },
};
const statusCopy = (key, st) => {
  if (key === "counsellor") {
    if (st === "approved") return {
      h: "You're a ShikshaCom counsellor",
      p: "Your counsellor profile is approved. Your requests, schedule, students and reports are in the counsellor console.",
      cta: "Go to your counsellor console",
    };
    if (st === "pending") return {
      h: "Your counsellor application is in review",
      p: "The ShikshaCom team is reviewing your profile. The decision arrives as a notification in your counsellor console.",
      cta: "Open your counsellor console",
    };
    if (st === "suspended") return {
      h: "Your counsellor profile is paused",
      p: "Students can't book you at the moment. The counsellor console shows the reason.",
      cta: "Open your counsellor console",
    };
    return null;
  }
  const name = key === "skill" ? "Skill Dev" : "Academy faculty";
  if (st === "approved") return {
    h: `You're already ${key === "skill" ? "teaching on Skill Dev" : "Academy faculty"}`,
    p: key === "skill"
      ? "This track is live on your account. Manage your profile, availability and bookings from your expert dashboard."
      : "This track is approved on your account. Your batches, classes and grading are in your faculty dashboard.",
    cta: key === "skill" ? "Go to your expert dashboard" : "Go to your faculty dashboard",
  };
  if (st === "pending") return {
    h: `Your ${name} application is in review`,
    p: "The academy team usually decides within 1–3 working days. We don't email the decision — it shows up in your teaching dashboard.",
    cta: "Open your teaching dashboard",
  };
  return null;
};

export default function FacultyIntro() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { isAuthenticated, loading: authLoading, getTeacherIdentity } = useAuth();
  const [held, setHeld] = useState({});
  const { openAuth } = useAuthModal();
  const isNewVisitor = !authLoading && !isAuthenticated;

  const raw = params.get("track");
  // Anything else (none, "academy", junk) falls back to faculty — see header.
  const active = isTrack(raw) ? raw : "faculty";
  const track = TRACKS[active];
  const steps = isNewVisitor ? track.stepsNew : track.stepsSignedIn;

  useEffect(() => { document.title = "Teach on ShikshaCom"; }, []);

  useEffect(() => {
    if (!isAuthenticated) { setHeld({}); return undefined; }
    let cancelled = false;
    getTeacherIdentity()
      .then((r) => {
        if (!cancelled) setHeld({ skill: r?.tracks?.skill, faculty: r?.tracks?.academy, counsellor: r?.counsellor?.status });
      })
      .catch(() => { if (!cancelled) setHeld({}); });
    return () => { cancelled = true; };
    // getTeacherIdentity is recreated each provider render; the account is
    // what matters, and that is captured by isAuthenticated.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const status = held[active];
  const statusInfo = statusCopy(active, status);

  const select = (key) => {
    const next = new URLSearchParams(params);
    next.set("track", key);
    setParams(next, { replace: true });
  };

  const apply = (key = active) => {
    if (held[key] === "approved" || held[key] === "pending" || held[key] === "suspended") {
      window.location.href = DASH_URL[key];
      return;
    }
    if (key === "counsellor") {
      // The application form IS the console (CounselorLayout renders it for an
      // account with no CounselorProfile, and the re-apply form after a
      // rejection). Signed out, create the account first; /counselling/join
      // carries them on to the console once they're signed in.
      if (isNewVisitor) { navigate(`/register?next=${encodeURIComponent("/counselling/join")}`); return; }
      window.location.href = TEACHER_COUNSELLOR_URL;
      return;
    }
    if (key === "skill") {
      if (isNewVisitor) { openAuth({ reason: "teach", intent: "teach", track: "skill" }); return; }
      navigate("/become-a-teacher?track=skill");
      return;
    }
    navigate(isNewVisitor ? "/faculty/signup" : "/become-a-teacher?track=academy");
  };

  const pickAndScroll = (key) => {
    select(key);
    requestAnimationFrame(() => {
      document.getElementById("ti-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const faqs = FAQS.filter((f) => f.t === "both" || f.t === active);

  return (
    <div className="ti-page">
      {/* ── Hero + chooser ─────────────────────────────────────────── */}
      <section className="ti-hero">
        <div className="ti-wrap">
          <span className="ti-eyebrow"><u>Teach on ShikshaCom</u></span>
          <h1>Share what you know. <span className="ti-em">Choose how you teach.</span></h1>
          <p className="ti-lede">
            Three ways to teach on one account. Pick the track that fits you today —
            you can add another later without starting over.
          </p>

          <div className="ti-tracks" role="radiogroup" aria-label="Choose a teaching track">
            {TRACK_KEYS.map((k) => {
              const t = TRACKS[k];
              const on = k === active;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`ti-track ti-track--${t.tone}${on ? " is-on" : ""}`}
                  onClick={() => pickAndScroll(k)}
                >
                  <span className="ti-track__top">
                    <span className="ti-track__ic"><ScribbleIcon name={t.icon} size={26} /></span>
                    {STATUS_UI[held[k]]
                      ? <span className={`ti-status ti-status--${STATUS_UI[held[k]].tone}`}>{STATUS_UI[held[k]].chip}</span>
                      : <span className="ti-track__check" aria-hidden="true"><ScribbleIcon name="check" size={14} /></span>}
                  </span>
                  <span className="ti-track__eyebrow">{t.eyebrow}</span>
                  <span className="ti-track__title">{t.title}</span>
                  <span className="ti-track__lead">{t.lead}</span>
                  <span className="ti-track__best"><strong>Best for:</strong> {t.bestFor}</span>
                  <span className="ti-track__facts">
                    {t.facts.map((f) => (
                      <span className="ti-fact" key={f.k}>
                        <span className="ti-fact__k">{f.k}</span>
                        <span className="ti-fact__v">{f.v}</span>
                      </span>
                    ))}
                  </span>
                  <span className="ti-track__go">
                    {on ? "Selected" : "Choose this track"}
                    <ScribbleIcon name="arrow-right" size={16} />
                  </span>
                </button>
              );
            })}

          </div>
        </div>
      </section>

      {/* ── Selected track detail ──────────────────────────────────── */}
      <section id="ti-detail" className={`ti-sec ti-detail ti-detail--${track.tone}`}>
        <div className="ti-wrap">
          <div className="ti-switch" role="tablist" aria-label="Teaching track">
            {TRACK_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={k === active}
                className={`ti-switch__btn${k === active ? " is-on" : ""}`}
                onClick={() => select(k)}
              >
                <ScribbleIcon name={TRACKS[k].icon} size={16} />
                {TRACKS[k].title}
              </button>
            ))}
          </div>

          <div className="ti-detail__grid" key={active}>
            <div>
              <span className="ti-eyebrow ti-eyebrow--track">{track.eyebrow}</span>
              <h2>What you get as {{ skill: "a Skill Dev expert", faculty: "Academy faculty", counsellor: "a career counsellor" }[track.key]}</h2>
              <div className="ti-feats">
                {track.features.map((f) => (
                  <div className="ti-feat" key={f.title}>
                    <span className="ti-feat__ic"><ScribbleIcon name={f.icon} size={22} /></span>
                    <h3>{f.title}</h3>
                    <p>{f.body}</p>
                  </div>
                ))}
              </div>

              <div className="ti-lists">
                <div className="ti-list">
                  <h3>What you'll need</h3>
                  <ul>
                    {track.needs.map((n) => (
                      <li key={n}><span className="ti-list__tick"><ScribbleIcon name="check" size={13} /></span>{n}</li>
                    ))}
                  </ul>
                  <p className="ti-list__note">{track.needsNote}</p>
                </div>
                <div className="ti-list">
                  <h3>Your teaching tools</h3>
                  <ul>
                    {track.tools.map((x) => (
                      <li key={x.t}><span className="ti-list__ic"><ScribbleIcon name={x.icon} size={16} /></span>{x.t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <aside className="ti-apply">
              {statusInfo ? (
                <div className={`ti-held ti-held--${STATUS_UI[status].tone}`}>
                  <span className={`ti-status ti-status--${STATUS_UI[status].tone}`}>{STATUS_UI[status].chip}</span>
                  <h3>{statusInfo.h}</h3>
                  <p>{statusInfo.p}</p>
                  <button type="button" className="ti-btn ti-btn--solid ti-btn--block" onClick={() => apply()}>
                    {statusInfo.cta}
                    <ScribbleIcon name="arrow-right" size={16} />
                  </button>
                </div>
              ) : (<>
              {status === "rejected" && (
                <p className="ti-apply__rejected">
                  Your last application wasn't approved — the reason is in your {active === "counsellor" ? "counsellor console" : "teaching dashboard"}. You can apply again below.
                </p>
              )}
              <h3>How to {active === "skill" ? "start" : "apply"}</h3>
              <ol className="ti-steps">
                {steps.map((s, i) => (
                  <li key={s.h} className="ti-step">
                    <span className="ti-step__n">{i + 1}</span>
                    <div>
                      <h4>{s.h}</h4>
                      <p>{s.p}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {track.note && <p className="ti-apply__note">{track.note}</p>}
              <button type="button" className="ti-btn ti-btn--solid ti-btn--block" onClick={() => apply()}>
                {status === "rejected" ? "Apply again" : track.cta}
                <ScribbleIcon name="arrow-right" size={16} />
              </button>
              {isNewVisitor && (
                <p className="ti-apply__signin">
                  Already have an account?{" "}
                  <Link to={`/login?next=${encodeURIComponent(`/become-faculty?track=${active}`)}`}>Sign in</Link>{" "}
                  and add teaching to it.
                </p>
              )}
              </>)}
            </aside>
          </div>
        </div>
      </section>

      {/* ── Comparison ─────────────────────────────────────────────── */}
      <section className="ti-sec ti-soft">
        <div className="ti-wrap">
          <div className="ti-head">
            <span className="ti-eyebrow"><u>Side by side</u></span>
            <h2>Skill Dev, Academy faculty or counsellor?</h2>
            <p>The three tracks differ most in who you teach, how you're paid and whether there's a review step.</p>
          </div>
          <div className="ti-cmp" role="table" aria-label="Skill Dev, Academy faculty and career counsellor compared">
            <div className="ti-cmp__row ti-cmp__row--head" role="row">
              <span role="columnheader" />
              <span role="columnheader" className={`ti-cmp__col ti-cmp__col--skill${active === "skill" ? " is-on" : ""}`}>
                <ScribbleIcon name="idea" size={16} /> Skill Dev
              </span>
              <span role="columnheader" className={`ti-cmp__col ti-cmp__col--faculty${active === "faculty" ? " is-on" : ""}`}>
                <ScribbleIcon name="graduation-cap" size={16} /> Academy faculty
              </span>
              <span role="columnheader" className={`ti-cmp__col ti-cmp__col--counsellor${active === "counsellor" ? " is-on" : ""}`}>
                <ScribbleIcon name="users" size={16} /> Counsellor
              </span>
            </div>
            {CMP.map((r) => (
              <div className="ti-cmp__row" role="row" key={r.k}>
                <span role="rowheader" className="ti-cmp__k">{r.k}</span>
                <span role="cell" className={active === "skill" ? "is-on" : ""}>{r.skill}</span>
                <span role="cell" className={active === "faculty" ? "is-on" : ""}>{r.faculty}</span>
                <span role="cell" className={active === "counsellor" ? "is-on" : ""}>{r.counsellor}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────── */}
      <section className="ti-sec">
        <div className="ti-wrap ti-wrap--narrow">
          <div className="ti-head">
            <span className="ti-eyebrow"><u>Questions</u></span>
            <h2>Frequently asked</h2>
          </div>
          <div className="ti-faq">
            {faqs.map((f) => (
              <details className="ti-faq__item" key={f.q}>
                <summary>
                  {f.q}
                  <ScribbleIcon name="chevron-down" size={18} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing CTA ────────────────────────────────────────────── */}
      <section className="ti-sec ti-sec--tight">
        <div className="ti-wrap">
          <div className="ti-cta">
            <div>
              <h2>Ready to start teaching?</h2>
              <p>Pick a track now — you can always add another to the same account later.</p>
            </div>
            <div className="ti-cta__btns">
              <button type="button" className="ti-btn ti-btn--white" onClick={() => apply("faculty")}>
                {statusCopy("faculty", held.faculty)?.cta || "Apply as faculty"} <ScribbleIcon name="arrow-right" size={16} />
              </button>
              <button type="button" className="ti-btn ti-btn--outline" onClick={() => apply("skill")}>
                {statusCopy("skill", held.skill)?.cta || "Start on Skill Dev"} <ScribbleIcon name="arrow-right" size={16} />
              </button>
              <button type="button" className="ti-btn ti-btn--outline" onClick={() => apply("counsellor")}>
                {statusCopy("counsellor", held.counsellor)?.cta || "Apply as a counsellor"} <ScribbleIcon name="arrow-right" size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
