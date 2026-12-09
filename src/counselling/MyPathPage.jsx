// PLACEMENT: src/counselling/MyPathPage.jsx   (NEW FILE — landing/frontend app)
//
// Workflow screen 3 — MY PATH: the personalised career path with "why it
// suits you", suggested next steps, and related career guides. Computed
// by the rule engine in careerPath.js from the intake + learner data the
// backend returns — same explainable, no-AI philosophy as the backend's
// counsellor matching.

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getIntake } from "../api/counselling";
import { getGuide, getGuideIndex, toGuideCard } from "../api/guidesApi";
import CounsellingShell from "./CounsellingShell";
import { buildCareerPath } from "./careerPath";
import { hasFullDetail, toCareerKey } from "./careerVocab";
import { GuideCard } from "./GuideCard";
import useCounsellorsLive from "./useCounsellorsLive";
import { CAREER_COLLEGES } from "./data/careerColleges";
import {
  ABROAD_GUIDE_CARDS, BOARD_SLUG_TO_KEY, CHAPTER_MATCH, GUIDE_SLUG as ABROAD_GUIDE,
} from "./data/abroadGuides";

// ── The abroad report (v3 board, MY PATH, 2026-12-09) ─────────────────
// Abroad is a REGION of the same report, not a separate flow: the same
// careers, each with the courses / countries / tests to look at abroad,
// the universities from careerColleges.js (the board's own file, verbatim),
// level-specific next steps, and three abroad guides. Everything below is
// the board's copy and rules; only the level → bucket mapping is ours,
// because our wizard stores level ids ("11-12") where the board stores
// labels ("Class 11–12").
const BUCKET_OF_LEVEL = {
  "6-8": "middle", "9-10": "junior", "11-12": "senior",
  diploma: "college", ug: "college", graduate: "graduate", working: "working",
};
const AB_GUIDES = {
  middle: ["abroad-basics", "abroad-country"],
  junior: ["abroad-basics", "abroad-after-12", "abroad-country"],
  senior: ["abroad-after-12", "abroad-apply", "abroad-cost"],
  college: ["abroad-after-ug", "abroad-apply", "abroad-cost"],
  graduate: ["abroad-after-ug", "abroad-apply", "abroad-visa"],
  working: ["abroad-after-ug", "abroad-cost", "abroad-visa"],
};
const AB_INTRO = {
  middle: "It's early, so just get to know the options.",
  junior: "Most students go abroad after Class 12, so now is a good time to learn how it works.",
  senior: "If you want a bachelor's abroad, start shortlisting and booking English tests (and SAT, if needed) now.",
  college: "A master's abroad is a common next step. Plan tests and your SOP about a year before you apply.",
  graduate: "A master's or MBA abroad is a common next step. Plan tests and your SOP about a year before you apply.",
  working: "Your work experience helps for an MBA or a specialised master's abroad.",
};
const AB_STEPS = {
  middle: (r) => ["Explore what " + r.courses.split(";")[0] + " involves", "Keep English strong — most universities abroad teach in English", "Talk to your parents about studying abroad later"],
  junior: (r) => ["Pick Class 11 subjects that keep this course open abroad", "Look at entry rules for " + r.countries.split(",").slice(0, 2).join(" and "), "Start improving English for " + (r.tests.split(";")[0] || "IELTS/TOEFL")],
  senior: (r) => ["Shortlist 5–8 universities for " + r.courses.split(";")[0], "Book your tests: " + r.tests, "Prepare your SOP, LORs and documents 8–10 months before the intake"],
  college: (r) => ["Shortlist master's programmes: " + (r.courses.split(";")[1] || r.courses).trim(), "Book your tests: " + r.tests, "Build your profile with projects or internships, then write your SOP"],
  graduate: (r) => ["Shortlist master's programmes: " + (r.courses.split(";")[1] || r.courses).trim(), "Book your tests: " + r.tests, "Request LORs and plan funding and scholarships"],
  working: (r) => ["Shortlist MBA or specialised master's options in " + r.countries.split(",").slice(0, 3).join(", "), "Book your tests: " + r.tests, "Use your work experience in your SOP and plan funding"],
};

export default function MyPathPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { live: counsellorsLive } = useCounsellorsLive();
  const [intake, setIntake] = useState(null);
  const [error, setError] = useState("");
  const [guideIndex, setGuideIndex] = useState([]);
  const [region, setRegion] = useState("india");
  // section counts for the abroad guide cards; null until loaded, false if
  // the guide is unavailable (cards still render, without a count).
  const [abroadGuide, setAbroadGuide] = useState(null);

  useEffect(() => {
    let alive = true;
    getGuide(ABROAD_GUIDE)
      .then((res) => alive && setAbroadGuide(res && res.status === "ok" ? res.guide : false))
      .catch(() => alive && setAbroadGuide(false));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    getGuideIndex().then((cards) => mounted && setGuideIndex(cards.map(toGuideCard)));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login", { state: { from: "/counselling/path" } });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let live = true;
    getIntake().then((d) => live && setIntake(d))
      .catch(() => live && setError("Couldn't load your profile."));
    return () => { live = false; };
  }, [isAuthenticated]);

  if (error) {
    return <CounsellingShell crumb=" / My Path" step="path"><div className="sc-error">{error}</div></CounsellingShell>;
  }
  if (!intake) {
    return (
      <CounsellingShell crumb=" / My Path" step="path">
        <div className="sc-skel" style={{ height: 46, maxWidth: 480, marginBottom: 16 }} />
        <div className="sc-skel" style={{ height: 210 }} />
      </CounsellingShell>
    );
  }

  if (!intake.is_complete) {
    return (
      <CounsellingShell crumb=" / My Path" step="path">
        <div className="sc-empty" style={{ maxWidth: 560, margin: "40px auto" }}>
          <div style={{ font: "700 16px 'Montserrat',sans-serif", color: "#0e1c0f", marginBottom: 8 }}>
            First, tell us where you're headed
          </div>
          Your path is built from your career profile — it takes two minutes.
          <div style={{ marginTop: 16 }}>
            <Link className="sc-btn" to="/counselling/profile">Complete my career profile →</Link>
          </div>
        </div>
      </CounsellingShell>
    );
  }

  const path = buildCareerPath(intake);
  const subject = intake.audience === "child" ? "your child" :
    intake.audience === "sibling" ? "your sibling" :
      intake.audience === "other" ? "them" : "you";
  const meaningTitle = intake.audience === "self" || !intake.audience
    ? "What this means for you"
    : `What this means for ${subject}`;
  const firstStep = path.paths[0]?.nextSteps[0];

  // Region, as on the board: "Not sure yet" or Abroad+India get both
  // reports behind tabs; Abroad alone gets only the abroad one.
  const locs = intake.location_preference || [];
  const wantsAbroad = locs.includes("abroad") || locs.includes("unsure");
  const abroadOnly = locs.includes("abroad") && !locs.includes("india");
  const isAb = abroadOnly || (wantsAbroad && region === "abroad");
  const showTabs = wantsAbroad && !abroadOnly;
  const bucket = BUCKET_OF_LEVEL[intake.level || intake.effective_level] || "senior";
  const chapters = new Map(((abroadGuide && abroadGuide.chapters) || []).map((c) => [c.slug, c]));
  const abroadGuides = (AB_GUIDES[bucket] || AB_GUIDES.senior)
    .map((slug) => ABROAD_GUIDE_CARDS[BOARD_SLUG_TO_KEY[slug]])
    .filter(Boolean)
    .map((card) => ({ ...card, chapter: chapters.get(CHAPTER_MATCH[card.key]) }));

  return (
    <CounsellingShell crumb=" / My Path" step="path">
      <div className="sc-h2row" style={{ marginTop: 0 }}>
        <div>
          <h1 className="sc-h1">{isAb ? "Your study-abroad career report" : path.headline}</h1>
          <p className="sc-sub" style={{ marginBottom: 0 }}>
            {isAb
              ? "The same careers that fit you, with the courses, countries, tests and universities to look at abroad."
              : <>Built from your profile — {path.interests.length
                ? `interests: ${path.interests.slice(0, 3).join(", ")}${path.interests.length > 3 ? "…" : ""}`
                : "add interests to sharpen it"}.</>}{" "}
            <Link to="/counselling/profile" style={{ color: "#1b9c85", fontWeight: 700 }}>Edit profile</Link>
          </p>
        </div>
        <Link className="sc-btn" to={counsellorsLive ? "/counselling/counsellors" : "/counselling/india"}>
          {counsellorsLive ? "Find my counsellors →" : "All career guides →"}
        </Link>
      </div>

      {showTabs && (
        <div className="rep-tabs" role="tablist" aria-label="Which report do you want to see?" style={{ marginTop: 20 }}>
          {[["india", "India report"], ["abroad", "Abroad report"]].map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={region === k}
              className={`rep-tab${region === k ? " on" : ""}`} onClick={() => setRegion(k)}>
              {label}
            </button>
          ))}
        </div>
      )}

      {!isAb && (
      <section className="sc-meaning" aria-labelledby="sc-meaning-title">
        <h2 id="sc-meaning-title" className="sc-h2">{meaningTitle}</h2>
        <div className="sc-grid3">
          <div className="sc-card sc-meaning-card">
            <span className="sc-meaning-number">01</span>
            <h3>Start with one step</h3>
            <p>{firstStep || `Explore a direction that interests ${subject}.`}</p>
          </div>
          <div className="sc-card sc-meaning-card">
            <span className="sc-meaning-number">02</span>
            <h3>Read the context</h3>
            <p>Use the related guides to compare routes, subjects and entrance options.</p>
            <a href="#sc-related-guides">See guides →</a>
          </div>
          <div className="sc-card sc-meaning-card">
            <span className="sc-meaning-number">03</span>
            <h3>Talk it through</h3>
            <p>A counsellor can help turn this shortlist into a practical plan.</p>
            <Link to={counsellorsLive ? "/counselling/counsellors" : "/counselling/india"}>
              {counsellorsLive ? "Find a counsellor →" : "Explore guides →"}
            </Link>
          </div>
        </div>
      </section>
      )}

      <div className="sc-h2row"><h2 className="sc-h2">{path.stage === "early" ? "Directions worth exploring" : "Career directions that fit"}</h2></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 20 }}>
        {path.paths.map((p) => {
          const key = toCareerKey(p.title);
          const col = (key && CAREER_COLLEGES[key]) || {};
          const route = isAb && key !== "Defence" ? col.abroadRoute : null;
          const warn = isAb ? col.abroadNote : "";
          const tops = (col[isAb ? "abroad" : "india"] || []).slice(0, 3);
          const steps = route ? (AB_STEPS[bucket] || AB_STEPS.senior)(route) : p.nextSteps;
          return (
          <div key={p.title} className="sc-card sc-path-card">
            <div style={{ font: "800 17px 'Montserrat',sans-serif", color: "#0e1c0f" }}>{p.title}</div>
            <div style={{ margin: "10px 0 4px", font: "700 11px 'Poppins',sans-serif", color: "rgba(14,28,15,.45)", textTransform: "uppercase", letterSpacing: ".05em" }}>
              Why it suits you
            </div>
            <ul className="sc-why" style={{ margin: "0 0 8px", paddingLeft: 18 }}>
              {p.why.map((w, i) => (
                <li key={i} style={{ font: "400 13px/1.65 'Poppins',sans-serif" }}>{w}</li>
              ))}
            </ul>
            {route && (
              <div className="ab-route">
                <div><div className="ab-k">Courses abroad</div><div className="ab-v">{route.courses}</div></div>
                <div><div className="ab-k">Popular countries</div><div className="ab-v">{route.countries}</div></div>
                <div><div className="ab-k">Tests</div><div className="ab-v">{route.tests}</div></div>
              </div>
            )}
            {warn && <div className="ab-warn">{warn}</div>}
            {tops.length > 0 && (
              <div className="top-cols">
                <span className="top-cols-k">{isAb ? "Universities to look at" : "Top colleges in India"}</span>
                {tops.map((c) => (
                  <span key={c.name} className="top-col">{c.name}<em>{isAb ? c.location.split(",")[0] : c.location}</em></span>
                ))}
              </div>
            )}
            <div style={{ font: "700 11px 'Poppins',sans-serif", color: "rgba(14,28,15,.45)", textTransform: "uppercase", letterSpacing: ".05em" }}>
              Suggested next steps
            </div>
            <ol className="sc-next">
              {steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
            {/* Offered wherever the title maps to one of the thirty careers.
                Still gated: a path title that is not a career (e.g. a broad
                stream) has nowhere to link — see careerVocab.js. */}
            {hasFullDetail(p.title) && (
              <Link className="sc-btn ghost sc-btn-sm-top" to={`/counselling/careers/${encodeURIComponent(toCareerKey(p.title))}`} state={{ from: "path" }}>
                Explore this career in detail →
              </Link>
            )}
          </div>
          );
        })}
      </div>

      {isAb ? (
        <>
          <div className="sc-h2row">
            <h2 className="sc-h2">Abroad guides to read next</h2>
            <Link className="sc-viewall" to="/counselling/abroad">All abroad guides →</Link>
          </div>
          <p className="ab-guides-intro">{AB_INTRO[bucket] || AB_INTRO.senior}</p>
          <div className="sc-grid3">
            {abroadGuides.map((g) => (
              <Link key={g.key} className="sc-guide-card lib-card-violet"
                to={g.chapter ? `/counselling/guides/${ABROAD_GUIDE}?chapter=${g.chapter.slug}` : `/counselling/guides/${ABROAD_GUIDE}`}>
                <span className="sc-badge violet">{g.audience}</span>
                <span className="sc-guide-title">{g.title}</span>
                <span className="sc-guide-blurb">{g.desc}</span>
                <div className="sc-guide-foot">
                  <span className="sc-guide-meta">{g.chapter ? `${g.chapter.section_count} topics` : "Study abroad guide"}</span>
                  <span className="lib-read-arrow">Read →</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="sc-h2row" id="sc-related-guides"><h2 className="sc-h2">Related career guides</h2></div>
          <div className="sc-grid3">
            {path.relatedGuides
              .map((slug) => guideIndex.find((g) => g.slug === slug))
              .filter(Boolean)
              .map((g) => <GuideCard key={g.slug} g={g} />)}
          </div>
        </>
      )}
    </CounsellingShell>
  );
}
