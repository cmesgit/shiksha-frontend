// PLACEMENT: src/counselling/MyPathPage.jsx   (landing/frontend app)
//
// MY PATH — the career report. Rebuilt 2026-12-09 on the v3 board's own
// parts, so it says and looks exactly what the board does:
//   • the markup is the board's MY PATH template, converted element for
//     element (every value in a .sc-interp span, as its runtime renders it —
//     ccBoard.css depends on that);
//   • the rules are the board's careerPath.js, verbatim;
//   • the view-model below is the board's "my path" block in renderVals().
// What is ours: the profile comes from the saved intake (GET /intake/),
// mapped onto the board's wizard vocabulary by intakeToBoardProfile(); the
// guide cards open the real guides with their real reading time and topic
// count; the buttons go to real routes.

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getIntake } from "../api/counselling";
import { getGuide } from "../api/guidesApi";
import CounsellingShell from "./CounsellingShell";
import { buildCareerPath } from "./careerPath";
import { toCareerKey } from "./careerVocab";
import { ICON_PATHS } from "./ccIconPaths";
import { AUDIENCES, LEVELS, LOCATIONS } from "./wizardSteps";
import { CAREER_COLLEGES } from "./data/careerColleges";
import { CAREER_DETAIL } from "./data/careerDetail";
import { GMETA, GC_KICKER, mapSlug } from "./data/guideMeta";
import { BOARD_SLUG_TO_KEY, CHAPTER_MATCH, GUIDE_SLUG as ABROAD_GUIDE } from "./data/abroadGuides";

const labelOf = (list, id) => (list.find(([k]) => k === id) || [])[1] || "";

// The saved intake, in the board wizard's words. Audience, level, location
// and intent labels are identical on both sides (wizardSteps.js holds the
// board's lists); only the interests differ — ours are seeded
// Specializations, the board's are its 30 careers — and toCareerKey() is the
// one mapping between them. Umbrella specialisations ("Arts & Humanities",
// "Study Abroad", …) have no single career and drop out, as they always did.
function intakeToBoardProfile(intake) {
  const ans = intake.level_answers || {};
  const interests = [...new Set((intake.career_interests || [])
    .map((s) => toCareerKey(s.name)).filter(Boolean))];
  return {
    audience: labelOf(AUDIENCES, intake.audience) || "Myself",
    level: labelOf(LEVELS, intake.level || intake.effective_level),
    locations: (intake.location_preference || []).map((l) => labelOf(LOCATIONS, l)).filter(Boolean),
    intent: (intake.help_needed || [])[0] || "",
    childClass: ans.child_class || "",
    childAge: ans.child_age || "",
    interests,
    skills: (intake.skills || "").split(",").map((x) => x.trim()).filter(Boolean),
    longGoal: intake.long_term_goals || "",
    // Older saves stored "What's next?" as `next`; the board's rules read
    // `next_step`, which is what the wizard saves now.
    answers: {
      ...ans,
      next_step: ans.next_step || ans.next || "",
      // Saves from before the wizard took the board's options said "PCM";
      // the board's rules only recognise "Science (PCM)".
      current_stream: /^PC/.test(ans.current_stream || "") ? `Science (${ans.current_stream})` : (ans.current_stream || ""),
    },
  };
}

const GLYPHS = { compass: "🧭", spark: "✦", heart: "♥", signpost: "⇱", swap: "⇄", alert: "!", target: "◎" };

const AB_GUIDES = { middle: ["abroad-basics", "abroad-country"], junior: ["abroad-basics", "abroad-after-12", "abroad-country"], senior: ["abroad-after-12", "abroad-apply", "abroad-cost"], college: ["abroad-after-ug", "abroad-apply", "abroad-cost"], graduate: ["abroad-after-ug", "abroad-apply", "abroad-visa"], working: ["abroad-after-ug", "abroad-cost", "abroad-visa"] };
const AB_LEVEL = { middle: "It's early, so just get to know the options.", junior: "Most students go abroad after Class 12, so now is a good time to learn how it works.", senior: "If you want a bachelor's abroad, start shortlisting and booking English tests (and SAT, if needed) now.", college: "A master's abroad is a common next step. Plan tests and your SOP about a year before you apply.", graduate: "A master's or MBA abroad is a common next step. Plan tests and your SOP about a year before you apply.", working: "Your work experience helps for an MBA or a specialised master's abroad." };
const AB_STEPS = {
  middle: (r) => ["Explore what " + r.courses.split(";")[0] + " involves", "Keep English strong — most universities abroad teach in English", "Talk to your parents about studying abroad later"],
  junior: (r) => ["Pick Class 11 subjects that keep this course open abroad", "Look at entry rules for " + r.countries.split(",").slice(0, 2).join(" and "), "Start improving English for " + (r.tests.split(";")[0] || "IELTS/TOEFL")],
  senior: (r) => ["Shortlist 5–8 universities for " + r.courses.split(";")[0], "Book your tests: " + r.tests, "Prepare your SOP, LORs and documents 8–10 months before the intake"],
  college: (r) => ["Shortlist master's programmes: " + (r.courses.split(";")[1] || r.courses).trim(), "Book your tests: " + r.tests, "Build your profile with projects or internships, then write your SOP"],
  graduate: (r) => ["Shortlist master's programmes: " + (r.courses.split(";")[1] || r.courses).trim(), "Book your tests: " + r.tests, "Request LORs and plan funding and scholarships"],
  working: (r) => ["Shortlist MBA or specialised master's options in " + r.countries.split(",").slice(0, 3).join(", "), "Book your tests: " + r.tests, "Use your work experience in your SOP and plan funding"],
};

// Real figures in the board's "5 min read · 9 topics" shape.
const metaLine = (m) => (m ? `${m.minutes ? `${m.minutes} min read · ` : ""}${m.topics} topic${m.topics === 1 ? "" : "s"}` : "");

export default function MyPathPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [intake, setIntake] = useState(null);
  const [error, setError] = useState("");
  const [reportRegion, setReportRegion] = useState("india");
  const [guideMeta, setGuideMeta] = useState({});   // India slug → {minutes, topics}
  const [abroadChapters, setAbroadChapters] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login", { state: { from: "/counselling/path" } });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let live = true;
    getIntake().then((d) => live && setIntake(d))
      .catch(() => live && setError("Couldn't load your profile."));
    return () => { live = false; };
  }, [isAuthenticated]);

  const ready = !!(intake && intake.is_complete);
  const p = useMemo(() => (ready ? buildCareerPath(intakeToBoardProfile(intake)) : null), [ready, intake]);
  const profile = useMemo(() => (ready ? intakeToBoardProfile(intake) : null), [ready, intake]);

  const indiaSlugs = useMemo(() => (p
    ? [...new Set((p.relatedGuides || []).map(mapSlug))].filter((s) => GMETA.some((g) => g.slug === s))
    : []), [p]);

  useEffect(() => {
    let alive = true;
    indiaSlugs.forEach((slug) => getGuide(slug).then((res) => {
      if (!alive || res.status !== "ok") return;
      setGuideMeta((m) => ({ ...m, [slug]: {
        minutes: res.guide.reading_minutes || 0,
        topics: (res.guide.chapters || []).length || res.guide.section_count || 0,
      } }));
    }).catch(() => {}));
    return () => { alive = false; };
  }, [indiaSlugs]);

  useEffect(() => {
    let alive = true;
    getGuide(ABROAD_GUIDE)
      .then((res) => alive && setAbroadChapters(res && res.status === "ok" ? new Map((res.guide.chapters || []).map((c) => [c.slug, c])) : new Map()))
      .catch(() => alive && setAbroadChapters(new Map()));
    return () => { alive = false; };
  }, []);

  if (error || (!intake && isAuthenticated)) {
    return (
      <CounsellingShell crumb=" / My Path" step="path" board>
        {error ? <div className="sc-error">{error}</div> : (
          <>
            <div className="sc-skel" style={{ height: 46, maxWidth: 480, marginBottom: 16 }} />
            <div className="sc-skel" style={{ height: 210 }} />
          </>
        )}
      </CounsellingShell>
    );
  }

  // ── the board's "my path" view-model ──
  const goWizard = () => navigate("/counselling/profile");
  // Always the counsellor list, as the board's button says: with nobody
  // listed yet, that page carries the "alert me" form and the guides link.
  const goMatches = () => navigate("/counselling/counsellors");
  const reportReady = ready;
  const reportEmpty = !ready;
  const reportBasedOn = ready && profile.intent
    ? profile.intent + (profile.locations.length ? " · " + profile.locations.join(" & ") : "")
    : "";

  const gcCard = (g, meta, to) => {
    const [kicker, icon] = GC_KICKER[g.slug] || [g.audience, "book"];
    const ab = g.region === "abroad";
    return { ...g, stage: ab ? "Study abroad" : "Study in India", kicker, ip: ICON_PATHS[icon], gcCls: "gc sm" + (ab ? " ab" : ""), metaTopics: meta, onOpen: () => navigate(to) };
  };

  let pathHeadline = "Your career path"; let pathIntro = "Complete your profile to build it."; let pathWhom = "you";
  let hasPaths = false; let pathCards = []; let hasActions = false; let pathActions = []; let pathGuides = []; let pathCardsHeading = "";
  let showAbroad = false; let pathAbroadGuides = []; let abroadHeading = ""; let abroadIntro = "";
  let isIndiaReport = true; let showReportTabs = false; let reportTabs = [];
  const goAbroadLibrary = () => navigate("/counselling/abroad");

  if (p) {
    pathHeadline = p.headline;
    pathIntro = p.intro || "";
    pathWhom = p.isForChild ? "your child" : (p.audience === "Myself" ? "you" : "them");
    hasPaths = p.paths.length > 0;
    pathCardsHeading = p.bucket === "middle" ? "Directions worth exploring" : "Career directions that fit";
    const locs = profile.locations;
    const wantsAbroad = locs.indexOf("Abroad") !== -1 || locs.indexOf("Not sure yet") !== -1;
    const abroadOnly = locs.indexOf("Abroad") !== -1 && locs.indexOf("India") === -1;
    const hasIndiaR = !abroadOnly;
    const region = abroadOnly ? "abroad" : (wantsAbroad && reportRegion === "abroad" ? "abroad" : "india");
    const isAb = region === "abroad";
    isIndiaReport = !isAb;
    showReportTabs = wantsAbroad && hasIndiaR;
    reportTabs = [
      { label: "India report", cls: "rep-tab" + (!isAb ? " on" : ""), sel: !isAb ? "true" : "false", onClick: () => setReportRegion("india") },
      { label: "Abroad report", cls: "rep-tab" + (isAb ? " on" : ""), sel: isAb ? "true" : "false", onClick: () => setReportRegion("abroad") },
    ];
    if (isAb) { pathHeadline = "Your study-abroad career report"; pathIntro = "The same careers that fit you, with the courses, countries, tests and universities to look at abroad."; }
    const COL = CAREER_COLLEGES;
    showAbroad = isAb;
    abroadHeading = "Abroad guides to read next";
    pathAbroadGuides = (AB_GUIDES[p.bucket] || AB_GUIDES.senior)
      .map((slug) => GMETA.find((g) => g.slug === slug)).filter(Boolean)
      .map((g) => {
        const ch = abroadChapters && abroadChapters.get(CHAPTER_MATCH[BOARD_SLUG_TO_KEY[g.slug]]);
        return gcCard(g, ch ? `${ch.section_count} topics` : "Study abroad guide",
          ch ? `/counselling/guides/${ABROAD_GUIDE}?chapter=${ch.slug}` : `/counselling/guides/${ABROAD_GUIDE}`);
      });
    abroadIntro = AB_LEVEL[p.bucket] || AB_LEVEL.senior;
    const openCareer = (x) => navigate(`/counselling/careers/${encodeURIComponent(x.name)}`, { state: { from: "path", region } });
    pathCards = p.paths.map((x, i) => ({
      abroadNote: (CAREER_DETAIL[x.name] || {}).abroadOptions || "", hasAbroadNote: false,
      isAbroad: isAb, isIndia: !isAb, hasRoute: isAb && x.name !== "Defence" && !!(COL[x.name] || {}).abroadRoute,
      abCourses: ((COL[x.name] || {}).abroadRoute || {}).courses || "", abCountries: ((COL[x.name] || {}).abroadRoute || {}).countries || "", abTests: ((COL[x.name] || {}).abroadRoute || {}).tests || "",
      abWarn: (COL[x.name] || {}).abroadNote || "", hasAbWarn: isAb && !!(COL[x.name] || {}).abroadNote,
      topColleges: (((COL[x.name] || {})[isAb ? "abroad" : "india"]) || []).slice(0, 3).map((c) => ({ name: c.name, where: isAb ? c.location.split(",")[0] : c.location })),
      hasTopColleges: (((COL[x.name] || {})[isAb ? "abroad" : "india"]) || []).length > 0,
      topCollegesLabel: isAb ? "Universities to look at" : "Top colleges in India",
      nextStepsView: isAb && (COL[x.name] || {}).abroadRoute && x.name !== "Defence" ? (AB_STEPS[p.bucket] || AB_STEPS.senior)((COL[x.name] || {}).abroadRoute) : x.nextSteps,
      title: x.title,
      matchLabel: x.match + "% match",
      isTop: i === 0,
      salary: x.salary || "", hasSalary: !isAb && !!x.salary && p.bucket !== "middle",
      eligibilityNote: x.eligibilityNote || "", hasEligibilityNote: !!x.eligibilityNote,
      why: x.why, nextSteps: x.nextSteps,
      onCardClick: () => openCareer(x),
      onViewAll: (e) => { if (e && e.stopPropagation) e.stopPropagation(); openCareer(x); },
    }));
    hasActions = !isAb && (p.actions || []).length > 0;
    pathActions = (p.actions || []).map((a) => {
      const cta = a.cta || null;
      return {
        glyph: GLYPHS[a.icon] || "•", title: a.title, body: a.body,
        hasSteps: !!(a.steps && a.steps.length), steps: (a.steps || []).map((st, i) => ({ n: i + 1, label: st.label, detail: st.detail })),
        hasCta: !!cta, ctaLabel: cta ? cta.label : "",
        onCta: cta ? () => { if (cta.matches) goMatches(); else if (cta.guide) navigate(`/counselling/guides/${mapSlug(cta.guide)}`); } : null,
      };
    });
    pathGuides = indiaSlugs.map((slug) => GMETA.find((g) => g.slug === slug))
      .map((g) => gcCard(g, metaLine(guideMeta[g.slug]), `/counselling/guides/${g.slug}`));
  }

  return (
    <CounsellingShell crumb=" / My Path" step="path" board>
      <div className="stu-shell-content">
        <div className="dsh">
          <div className="hdash-seshd" style={{ marginBottom: "22px" }}>
            <div>
              <h1 className="hdash-sestitle">
                Career Report
              </h1>
              {!!(reportBasedOn) && (<>
                <p style={{ font: "500 12.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)", margin: "4px 0 0" }}>
                  {"Based on: "}<span className="sc-interp">{reportBasedOn}</span>
                </p>
              </>)}
            </div>
            {!!(reportReady) && (<>
              <button className="sc-btn sm" onClick={goMatches} style={{ flex: "none", whiteSpace: "nowrap", borderRadius: "9px" }}>
                Find my counsellors →
              </button>
            </>)}
          </div>
          {!!(reportEmpty) && (<>
            <div className="sc-empty-report">
              <span className="sc-empty-report-ic">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z">
                  </path>
                  <path d="M14 2v6h6M9 15l2 2 4-4">
                  </path>
                </svg>
              </span>
              <h1 className="sc-empty-report-t" style={{ margin: "0 0 8px" }}>
                Your career report is waiting
              </h1>
              <p className="sc-empty-report-s" style={{ maxWidth: "470px", margin: "0 auto 22px" }}>
                Answer a few quick questions about your class, interests and goals — we'll build a personalised report with career paths, the reasons behind each one, and your next steps.
              </p>
              <div style={{ display: "flex", gap: "11px", justifyContent: "center", flexWrap: "wrap" }}>
                <button className="sc-btn" onClick={goWizard} style={{ borderRadius: "10px" }}>
                  Take the assessment →
                </button>
              </div>
            </div>
          </>)}
          {!!(reportReady) && (<>
            {!!(showReportTabs) && (<>
              <div className="rep-tabs" role="tablist" aria-label="Which report do you want to see?">
                {(reportTabs || []).map((t, tIdx) => (<React.Fragment key={tIdx}>
                  <button className={t.cls} role="tab" aria-selected={t.sel} onClick={t.onClick}>
                    <span className="sc-interp">{t.label}</span>
                  </button>
                </React.Fragment>))}
              </div>
            </>)}
            <div style={{ marginBottom: "18px" }}>
              <h2 style={{ font: "700 20px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 5px", letterSpacing: "-.3px" }}>
                <span className="sc-interp">{pathHeadline}</span>
              </h2>
              <p className="sc-sub" style={{ margin: "0" }}>
                <span className="sc-interp">{pathIntro}</span>{" "}
                <a onClick={goWizard} style={{ color: "#1b9c85", fontWeight: "700", cursor: "pointer" }}>
                  Edit profile
                </a>
              </p>
            </div>
            {!!(hasActions) && (<>
              <div className="sc-h2row">
                <h2 className="sc-h2">
                  {"What this means for "}<span className="sc-interp">{pathWhom}</span>
                </h2>
              </div>
              <div className="sc-grid2">
                {(pathActions || []).map((a, aIdx) => (<React.Fragment key={aIdx}>
                  <div className="sc-card" style={{ display: "flex", gap: "16px", alignItems: "flex-start", padding: "22px 24px" }}>
                    <span style={{ width: "40px", height: "40px", borderRadius: "11px", background: "rgba(18,80,39,.06)", color: "#125027", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                      <span className="sc-interp">{a.glyph}</span>
                    </span>
                    <div style={{ flex: "1", minWidth: "0" }}>
                      <div style={{ font: "700 15.5px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.2px", marginBottom: "7px" }}>
                        <span className="sc-interp">{a.title}</span>
                      </div>
                      <p style={{ margin: "0", font: "400 13.5px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)", maxWidth: "640px" }}>
                        <span className="sc-interp">{a.body}</span>
                      </p>
                      {!!(a.hasSteps) && (<>
                        <div style={{ display: "flex", flexDirection: "column", marginTop: "16px" }}>
                          {(a.steps || []).map((st, stIdx) => (<React.Fragment key={stIdx}>
                            <div style={{ display: "flex", gap: "12px", paddingBottom: "16px" }}>
                              <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
                                <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: "#125027", color: "#fff", font: "700 11px 'Poppins',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                                  <span className="sc-interp">{st.n}</span>
                                </span>
                                <span className="sc-step-rule" style={{ flex: "1", width: "1px", background: "rgba(18,80,39,.15)", marginTop: "4px" }}>
                                </span>
                              </div>
                              <div style={{ flex: "1", minWidth: "0", paddingTop: "1px" }}>
                                <div style={{ font: "600 13px 'Poppins',sans-serif", color: "#14201a", marginBottom: "3px" }}>
                                  <span className="sc-interp">{st.label}</span>
                                </div>
                                <p style={{ margin: "0", font: "400 12.5px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.6)", maxWidth: "600px" }}>
                                  <span className="sc-interp">{st.detail}</span>
                                </p>
                              </div>
                            </div>
                          </React.Fragment>))}
                        </div>
                      </>)}
                      {!!(a.hasCta) && (<>
                        <a onClick={a.onCta} style={{ display: "inline-block", marginTop: "4px", font: "700 12.5px 'Poppins',sans-serif", color: "#0d7a67", cursor: "pointer" }}>
                          <span className="sc-interp">{a.ctaLabel}</span>
                        </a>
                      </>)}
                    </div>
                  </div>
                </React.Fragment>))}
              </div>
            </>)}
            {!!(hasPaths) && (<>
              <div className="sc-h2row">
                <h2 className="sc-h2">
                  <span className="sc-interp">{pathCardsHeading}</span>
                </h2>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {(pathCards || []).map((p, pIdx) => (<React.Fragment key={pIdx}>
                  <div className="sc-card sc-path-card" onClick={p.onCardClick} style={{ cursor: "pointer" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                      <div style={{ font: "700 17px 'Montserrat',sans-serif", color: "#0e1c0f", letterSpacing: "-.3px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <span className="sc-interp">{p.title}</span>
                        {!!(p.isTop) && (<>
                          <span className="best-badge">
                            ★ Best match
                          </span>
                        </>)}
                      </div>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", font: "700 12px 'Poppins',sans-serif", color: "#0d7a67", background: "rgba(13,122,103,.08)", borderRadius: "8px", padding: "5px 11px" }}>
                        <span className="sc-interp">{p.matchLabel}</span>
                      </span>
                    </div>
                    {!!(p.hasSalary) && (<>
                      <div style={{ marginTop: "6px", font: "500 12.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)" }}>
                        {"Indicative pay: "}<span className="sc-interp">{p.salary}</span>
                      </div>
                    </>)}
                    {!!(p.hasEligibilityNote) && (<>
                      <div style={{ marginTop: "8px", font: "600 12px 'Poppins',sans-serif", color: "#a15c00", background: "rgba(255,143,1,.1)", borderRadius: "8px", padding: "7px 11px" }}>
                        <span className="sc-interp">{p.eligibilityNote}</span>
                      </div>
                    </>)}
                    <div style={{ margin: "12px 0 4px", font: "700 11px 'Poppins',sans-serif", color: "rgba(14,28,15,.45)", textTransform: "uppercase", letterSpacing: ".05em" }}>
                      Why it matches
                    </div>
                    <ul className="sc-why" style={{ margin: "0 0 8px", paddingLeft: "18px" }}>
                      {(p.why || []).map((w, wIdx) => (<React.Fragment key={wIdx}>
                        <li style={{ font: "400 13px/1.65 'Poppins',sans-serif" }}>
                          <span className="sc-interp">{w}</span>
                        </li>
                      </React.Fragment>))}
                    </ul>
                    {!!(p.hasRoute) && (<>
                      <div className="ab-route">
                        <div>
                          <div className="ab-k">
                            Courses abroad
                          </div>
                          <div className="ab-v">
                            <span className="sc-interp">{p.abCourses}</span>
                          </div>
                        </div>
                        <div>
                          <div className="ab-k">
                            Popular countries
                          </div>
                          <div className="ab-v">
                            <span className="sc-interp">{p.abCountries}</span>
                          </div>
                        </div>
                        <div>
                          <div className="ab-k">
                            Tests
                          </div>
                          <div className="ab-v">
                            <span className="sc-interp">{p.abTests}</span>
                          </div>
                        </div>
                      </div>
                    </>)}
                    {!!(p.isAbroad) && (<>
                      {!!(p.hasAbWarn) && (<>
                        <div className="ab-warn">
                          <span className="sc-interp">{p.abWarn}</span>
                        </div>
                      </>)}
                    </>)}
                    {!!(p.hasTopColleges) && (<>
                      <div className="top-cols">
                        <span className="top-cols-k">
                          <span className="sc-interp">{p.topCollegesLabel}</span>
                        </span>
                        {(p.topColleges || []).map((tc, tcIdx) => (<React.Fragment key={tcIdx}>
                          <span className="top-col">
                            <span className="sc-interp">{tc.name}</span>
                            <em>
                              <span className="sc-interp">{tc.where}</span>
                            </em>
                          </span>
                        </React.Fragment>))}
                      </div>
                    </>)}
                    <div style={{ font: "700 11px 'Poppins',sans-serif", color: "rgba(14,28,15,.45)", textTransform: "uppercase", letterSpacing: ".05em" }}>
                      Concrete next steps
                    </div>
                    <ol className="sc-next">
                      {(p.nextStepsView || []).map((s, sIdx) => (<React.Fragment key={sIdx}>
                        <li>
                          <span style={{ flex: "1", minWidth: "0" }}>
                            <span className="sc-interp">{s}</span>
                          </span>
                        </li>
                      </React.Fragment>))}
                    </ol>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "14px", paddingTop: "12px", borderTop: "1px solid rgba(18,45,30,.07)" }}>
                      <button className="cdrawer-viewall" onClick={p.onViewAll}>
                        Explore this career in detail →
                      </button>
                    </div>
                  </div>
                </React.Fragment>))}
              </div>
            </>)}
            {!!(showAbroad) && (<>
              <div className="sc-h2row" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                <h2 className="sc-h2">
                  <span className="sc-interp">{abroadHeading}</span>
                </h2>
                <a className="sc-viewall" onClick={goAbroadLibrary}>
                  All abroad guides →
                </a>
              </div>
              <p style={{ font: "400 13.5px/1.6 'Poppins',sans-serif", color: "#4c5a51", margin: "-6px 0 14px", maxWidth: "680px" }}>
                <span className="sc-interp">{abroadIntro}</span>
              </p>
              <div className="sc-grid3" style={{ marginBottom: "8px" }}>
                {(pathAbroadGuides || []).map((g, gIdx) => (<React.Fragment key={gIdx}>
                  <button type="button" className={g.gcCls} onClick={g.onOpen}>
                    <span className="gc-cover">
                      <span className="gc-ic" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d={g.ip}>
                          </path>
                        </svg>
                      </span>
                      <span className="gc-cv">
                        <span className="gc-stage">
                          <span className="sc-interp">{g.stage}</span>
                        </span>
                        <span className="gc-for">
                          <span className="sc-interp">{g.kicker}</span>
                        </span>
                      </span>
                    </span>
                    <span className="gc-body">
                      <span className="gc-t">
                        <span className="sc-interp">{g.title}</span>
                      </span>
                      <span className="gc-d">
                        <span className="sc-interp">{g.blurb}</span>
                      </span>
                    </span>
                    <span className="gc-foot">
                      <span className="gc-meta">
                        <span className="sc-interp">{g.metaTopics}</span>
                      </span>
                      <span className="gc-btn">
                        Read
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6">
                          </path>
                        </svg>
                      </span>
                    </span>
                  </button>
                </React.Fragment>))}
              </div>
            </>)}
            {!!(isIndiaReport) && (<>
              <div className="sc-h2row">
                <h2 className="sc-h2">
                  Guides to read next
                </h2>
              </div>
              <div className="sc-grid3">
                {(pathGuides || []).map((g, gIdx) => (<React.Fragment key={gIdx}>
                  <button type="button" className={g.gcCls} onClick={g.onOpen}>
                    <span className="gc-cover">
                      <span className="gc-ic" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d={g.ip}>
                          </path>
                        </svg>
                      </span>
                      <span className="gc-cv">
                        <span className="gc-stage">
                          <span className="sc-interp">{g.stage}</span>
                        </span>
                        <span className="gc-for">
                          <span className="sc-interp">{g.kicker}</span>
                        </span>
                      </span>
                    </span>
                    <span className="gc-body">
                      <span className="gc-t">
                        <span className="sc-interp">{g.title}</span>
                      </span>
                      <span className="gc-d">
                        <span className="sc-interp">{g.blurb}</span>
                      </span>
                    </span>
                    <span className="gc-foot">
                      <span className="gc-meta">
                        <span className="sc-interp">{g.metaTopics}</span>
                      </span>
                      <span className="gc-btn">
                        Read
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6">
                          </path>
                        </svg>
                      </span>
                    </span>
                  </button>
                </React.Fragment>))}
              </div>
            </>)}
          </>)}
        </div>
      </div>
    </CounsellingShell>
  );
}
