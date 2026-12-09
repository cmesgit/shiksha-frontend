// PLACEMENT: src/counselling/LandingPage.jsx   (landing/frontend app)
// REPLACES the old placeholder components/Counselling.jsx at /counselling.
//
// Workflow screen 1 — LANDING, built to the "Career Counselling v3" board
// (claude.ai/artifact/Dwch7uVD5334397py5NEmD#artboard-f22323634b41), read
// in the browser at full width on 2026-11-17.
//
// Board order, which is this file's order:
//   hero (+ sample report card) · how it works · start here (+ Spark Finder)
//   · guides & careers · meet our counsellors · footer
//
// Two sections this page used to carry are NOT on the board and were
// removed: the "Career Guidance Library" grid and the "Your future
// deserves a clear plan." CTA band. See the note above </CounsellingShell>.
//
// This page no longer has a pre-launch variant. It used to swap its
// sub-copy, third tick, CTA and how-it-works step 3 on useCounsellorsLive(),
// which meant prod — where no counsellor is approved yet — never rendered
// the board at all. Owner decision 2026-11-17: build the board and approve
// counsellors. The only survivor is the counsellor grid's empty state.

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import { getCounsellors, getSlots } from "../api/counselling";
import { getPublicConfig } from "../api/publicConfig";
import { AUDIENCES } from "./wizardSteps";
import CounsellingShell, { initialsOf, gradOf } from "./CounsellingShell";
import JoinCounsellorLink from "./JoinCounsellorLink";
import { ArrowIc, CheckIc, ChevIc, PathIc, SearchIc, StarIc } from "./ccIcons";
import { ICON_PATHS } from "./ccIconPaths";
// STEP_ICONS / SESSION_DOES / CheckIcon were dropped with the old
// "How career counselling works" block: the replacement numbers its steps
// in plain circles and carries no per-step icon.

// "From confused to clear in 3 steps" — board copy, verbatim.
//
// There is no longer a prelaunch variant of step 3. This page used to swap
// "Talk to a counsellor" for "Read your matched guides" whenever no
// counsellor was approved, along with the hero's third tick, its sub-copy
// and its CTA — a whole second version of the page keyed on
// useCounsellorsLive(). Owner decision 2026-11-17: build the board as drawn
// and approve counsellors to make it true, rather than ship a page that
// renders its pre-launch self indefinitely. The gating is gone from all of
// those; what remains of useCounsellorsLive here is the counsellor grid's
// own empty state, which is a rendering concern, not a different page.
const HOW_STEPS = [
  ["Answer a few questions", "Tell us your class, interests and strengths. It takes about 2 minutes."],
  ["Get your career report", "See careers that fit you, with the reasons, exams and top colleges."],
  ["Talk to a counsellor", "Book a live 1:1 video session and leave with a clear next step."],
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const [q, setQ] = useState("");
  const [featured, setFeatured] = useState(null);
  // First bookable time per featured counsellor. The card used to say
  // "Available" unconditionally, then the profile said "No open slots in the
  // next two weeks" — the badge now reports what the slots endpoint says.
  const [nextFree, setNextFree] = useState({});
  // null until known. The "Study abroad" card must follow the same public
  // flag the navbar entry and /admission/abroad itself follow, or the
  // landing page becomes a fourth, unguarded way into a gated screen.
  const [abroadOn, setAbroadOn] = useState(null);

  useEffect(() => {
    let live = true;
    getCounsellors().then((d) => {
      if (!live) return;
      const top = (d.results || []).slice(0, 3);
      setFeatured(top);
      top.forEach((c) => getSlots(c.id, 7)
        .then((r) => live && setNextFree((m) => ({ ...m, [c.id]: (r.slots || [])[0] || false })))
        .catch(() => {}));
    })
      .catch(() => live && setFeatured([]));
    return () => { live = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    getPublicConfig()
      .then((cfg) => alive && setAbroadOn(Boolean(cfg.admission_abroad_enabled)))
      .catch(() => alive && setAbroadOn(false)); // fail closed
    return () => { alive = false; };
  }, []);

  // `audience` is one of wizardSteps' AUDIENCES keys (self/child/sibling/
  // other) — the SAME vocabulary the wizard's own step-0 chips use, so the
  // landing chip prefills a real field instead of inventing a parallel one.
  //
  // Routing only: nothing is stored server-side from this page. The choice
  // rides the URL, and `safeReturnPath` already preserves a query string
  // through the login round trip (see auth/returnTo.js + its tests), so a
  // logged-out visitor who picks "My child" still lands on a prefilled
  // wizard after signing in.
  const start = (audience) => {
    const to = "/counselling/profile" + (audience ? `?audience=${audience}` : "");
    if (isAuthenticated) navigate(to);
    else openAuth({ reason: "counselling", next: to });
  };

  // The board's onHeroSearch: go("library", { libQ }) — the guide library
  // with the query, not a hub page that ignored it.
  const goSearch = () => {
    const term = q.trim();
    navigate("/counselling/guides" + (term ? `?q=${encodeURIComponent(term)}` : ""));
  };

  // Markup below is the board's LANDING template, element for element, with
  // its classes styled by ccBoard.css (the board's own stylesheet). Copy is
  // the board's. What is ours: real counsellors instead of the board's demo
  // three, the abroad card following the public flag, and the empty state.
  return (
    <CounsellingShell bare board>
      <section className="hx2" aria-labelledby="hx-title">
        <div className="hx2-grid">
          <div className="hx2-copy">
            <span className="hx2-pill"><span className="hx2-dot" aria-hidden="true" />Free career guidance · Class 6 to UG · India &amp; Abroad</span>
            <h1 className="hx2-h1" id="hx-title" style={{ fontSize: 48 }}>Confused about what comes next? <em>Let&apos;s map your career path.</em></h1>
            <p className="hx2-sub">Answer a few quick questions, get a personalised career report for India or abroad, and talk it through live with a counsellor matched to you.</p>
            <ul className="hx2-points">
              <li><CheckIc />Personal report in about 2 minutes</li>
              <li><CheckIc />Careers, exams and colleges — India &amp; abroad</li>
              <li><CheckIc />Live 1:1 sessions with expert counsellors</li>
            </ul>
            <div className="hx2-ctas">
              <button type="button" className="hx-btn" onClick={() => start()}>Get my free career report<ArrowIc /></button>
            </div>
            <div className="hx2-search">
              <SearchIc />
              <label htmlFor="hx-q" className="hx-vh">Search the guidance library</label>
              <input id="hx-q" placeholder="Search guides" value={q} enterKeyHint="search"
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") goSearch(); }} />
              <button type="button" className="hx2-sbtn" onClick={goSearch}>Search</button>
            </div>
          </div>

          {/* An ILLUSTRATION: nothing computes a career match score, which is
              why the card keeps the board's permanent "Example report" label.
              Do not remove the label without also removing the number. */}
          <div className="hx2-visual" role="img" aria-label="Example of a career report: Software and IT, best match, with reasons, next steps and top colleges">
            <div className="hx2-card" aria-hidden="true">
              <div className="hx2-card-top">
                <span className="hx2-k">Your career report</span>
                <span className="hx2-tabs"><span className="on">India</span><span>Abroad</span></span>
              </div>
              <div className="hx2-career">
                <div>
                  <span className="hx2-best">★ Best match</span>
                  <div className="hx2-title">Software &amp; IT</div>
                  <div className="hx2-meta">Science stream · B.Tech CSE / BCA</div>
                </div>
                <div className="hx2-ring" style={{ "--p": 86 }}><span>86%</span><small>match</small></div>
              </div>
              <div className="hx2-sec">Why it fits you</div>
              <div className="hx2-chips"><span>Enjoys coding</span><span>Strong in maths</span><span>Logical thinker</span></div>
              <div className="hx2-sec">Your next steps</div>
              <ol className="hx2-steps">
                <li><span>1</span>Prepare for JEE Main</li>
                <li><span>2</span>Build 2 small coding projects</li>
                <li><span>3</span>Shortlist colleges</li>
              </ol>
              <div className="hx2-sec">Top colleges</div>
              <div className="hx2-cols"><span>IIT Madras</span><span>IIT Delhi</span><span>IIIT Hyderabad</span></div>
              <div className="hx2-foot">Example report</div>
            </div>
            <div className="hx2-float" aria-hidden="true">
              <span className="hx2-live" />
              <div><b>Live 1:1 session</b><span>45–60 min · video</span></div>
            </div>
          </div>
        </div>
      </section>

      <div className="home">
        <section className="hiw" aria-labelledby="hiw-h">
          <div className="lms-sechead">
            <span className="sc-eyebrow">How it works</span>
            <h2 id="hiw-h">From confused to clear in 3 steps</h2>
          </div>
          <ol className="hiw-list">
            {HOW_STEPS.map(([title, body], i) => (
              <li key={title} className="hiw-i"><span className="hiw-n" aria-hidden="true">{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>
            ))}
          </ol>
        </section>

        <section className="st" aria-labelledby="st-h">
          <div className="st-in">
            <div className="st-copy">
              <span className="sc-eyebrow">Start here</span>
              <h2 id="st-h">Ready to find your path?</h2>
              <p>Answer a few questions and get a personal career report for India or abroad — with careers that fit you, the exams to take and top colleges.</p>
              <div className="st-q">
                <span className="st-q-k">Quick start · Who is this for?</span>
                <div className="st-q-c">
                  {AUDIENCES.map(([value, label]) => (
                    <button key={value} type="button" className="st-chip" onClick={() => start(value)}>{label}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="st-act">
              <button type="button" className="st-btn" onClick={() => start()}>Get my free career report<ArrowIc /></button>
              <button type="button" className="st-spark" onClick={() => navigate("/counselling/spark")}>
                <span className="st-spark-ic" aria-hidden="true">✦</span>
                <span><b>Play Spark Finder</b><small>A 2-minute tap quiz that shows what excites you</small></span>
                <ChevIc />
              </button>
            </div>
          </div>
        </section>

        <section className="hub2" aria-labelledby="hub2-h">
          <div className="lms-sechead" style={{ margin: "0 0 18px" }}>
            <span className="sc-eyebrow">Guides &amp; careers</span>
            <h2 id="hub2-h">Explore at your own pace</h2>
            <p>Free guides and career profiles.</p>
          </div>
          <div className="hub2-grid">
            <button type="button" className="hub2-card" onClick={() => navigate("/counselling/india")}>
              <span className="hub2-ic" aria-hidden="true"><PathIc d={ICON_PATHS.home} /></span>
              <span className="hub2-tx">
                <b>Study in India</b>
                <span className="hub2-d">Guides for every stage and careers you can build in India.</span>
              </span>
              <span className="hub2-cta"><span>Explore India</span><span className="hub2-arr" aria-hidden="true"><ArrowIc size={18} /></span></span>
            </button>
            {/* Abroad follows the public admission_abroad_enabled flag, like
                the navbar entry: off (or not yet known) = not a link. */}
            <button type="button" className="hub2-card ab" disabled={!abroadOn}
              onClick={() => abroadOn && navigate("/counselling/abroad")}>
              <span className="hub2-ic" aria-hidden="true"><PathIc d={ICON_PATHS.globe} /></span>
              <span className="hub2-tx">
                <b>Study abroad</b>
                <span className="hub2-d">Guides on countries, tests and costs, and careers to study for abroad.</span>
              </span>
              <span className="hub2-cta">
                <span>{abroadOn ? "Explore abroad" : "Coming soon"}</span>
                {abroadOn && <span className="hub2-arr" aria-hidden="true"><ArrowIc size={18} /></span>}
              </span>
            </button>
          </div>
        </section>

        <div className="lms-sechead-row" style={{ marginTop: "clamp(26px,3.5vw,44px)" }}>
          <div className="lms-sechead" style={{ margin: 0 }}>
            <span className="sc-eyebrow">Counsellors</span>
            <h2>Meet our counsellors</h2>
          </div>
          <Link className="sc-viewall" to="/counselling/counsellors">View all →</Link>
        </div>

        {/* Not on the board (it always has three demo counsellors): the
            honest empty state for before the first counsellor is approved. */}
        {featured !== null && featured.length === 0 && (
          <div className="sc-cslr-soon">
            <div className="sc-cslr-soon-b">
              <h3>Counsellors are joining soon</h3>
              <p>
                We are still approving the first group, so there is nobody to
                book just yet. Your career report is ready now, and your
                counsellor match follows as soon as they are live.
              </p>
              <div className="sc-cslr-soon-meta">
                <span className="sc-cslr-soon-tag">Live 1:1 · 45–60 min</span>
                <span className="sc-cslr-soon-tag">Video call</span>
                <span className="sc-cslr-soon-tag">Class 6 to UG</span>
              </div>
              <JoinCounsellorLink style={{ marginTop: 10 }} />
            </div>
            <button type="button" className="sc-btn ghost" onClick={() => start()}>Get my free career report →</button>
          </div>
        )}

        {featured === null && (
          <div className="sc-grid3 hcar">{[0, 1, 2].map((i) => <div key={i} className="sc-skel" style={{ height: 220 }} />)}</div>
        )}

        {featured !== null && featured.length > 0 && (
          <>
            <div className="sc-grid3 hcar">
              {featured.map((c) => {
                const free = nextFree[c.id];
                return (
                  <div key={c.id} className="lms-cslr" style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/counselling/counsellors/${c.id}`)}>
                    <div className="lms-cslr-b">
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                        <div className="sc-cslr-head">
                          <span className="sc-avatar" style={{ background: gradOf(c.display_name) }}>
                            {c.photo_url ? <img src={c.photo_url} alt="" /> : initialsOf(c.display_name)}
                          </span>
                          <div>
                            <div className="nm">{c.display_name}</div>
                            <div className="mt">{c.qualifications || "Counsellor"}</div>
                          </div>
                        </div>
                        {/* The board says "Available"; ours reports the
                            first real open slot from the slots endpoint. */}
                        {free !== undefined && (
                          <span style={{ font: "600 10.5px 'Poppins',sans-serif", color: free ? "#0d7a67" : "#8a9e82", background: free ? "rgba(13,122,103,.09)" : "rgba(18,45,30,.05)", borderRadius: 100, padding: "3px 9px", whiteSpace: "nowrap", flex: "none" }}>
                            {free ? "Available" : "Booked up this week"}
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderTop: "1px solid rgba(18,45,30,.07)", borderBottom: "1px solid rgba(18,45,30,.07)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <StarIc />
                          <span style={{ font: "700 12.5px 'Poppins',sans-serif", color: "#14201a" }}>{c.avg_rating || "New"}</span>
                        </div>
                        <span style={{ font: "400 11.5px 'Poppins',sans-serif", color: "#8a9e82" }}>{c.session_count}+ sessions</span>
                      </div>
                      <div className="sc-tags">
                        {(c.specializations || []).slice(0, 2).map((s) => <span key={s.id} className="sc-badge teal">{s.name}</span>)}
                      </div>
                      <button type="button" className="sc-btn green sm" style={{ justifyContent: "center", borderRadius: 12 }}
                        onClick={(e) => { e.stopPropagation(); navigate(`/counselling/counsellors/${c.id}`); }}>
                        View profile &amp; book
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="cs-more">Not sure who to pick? <button type="button" className="cf-alt-b" onClick={() => navigate("/counselling/counsellors")}>Find my counsellor →</button></p>
          </>
        )}
      </div>
      <div className="m-cta"><button type="button" className="hx-btn" onClick={() => start()}>Get my free career report</button></div>
    </CounsellingShell>
  );
}
