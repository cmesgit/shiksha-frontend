// PLACEMENT: src/counselling/StudyInIndiaPage.jsx   (landing/frontend app)
//
// "Study in India" — /counselling/india.
//
// ── Source ───────────────────────────────────────────────────────────
// The board at claude.ai/artifact/Dwch7uVD5334397py5NEmD#artboard-f22323634b41
// ("Career Counselling project" → "Career Counselling v3"), transcribed in
// full to docs/STUDY_IN_INDIA_BOARD.md on 2026-11-18.
//
// Note: That file is the spec of record. The design project is DELETED on
// 2026-12-14; after that the board cannot be re-read. Change this screen
// against the transcription, not against memory of the picture.
//
// The board is a LIVE PROTOTYPE and was driven, not screenshotted: every
// stream chip, every interest checkbox, the sort select and the search box
// were exercised. Two rules could only be recovered that way and are
// recorded in data/careerIndia.js — stream membership is an explicit list,
// and the starting-salary string is its own field.
//
// ── Guides ───────────────────────────────────────────────────────────
// The four stage cards open the board's own short guides (boardGuides.js),
// with the board's own "5 min read · N topics" footer and its "What you'll
// learn" lines (the first three of each guide's highlights). Owner decision
// 2026-12-09: "ignore the cms, the design is the truth". This replaced the
// CMS-backed cards, which printed the long CMS guides' real figures.
// The landing's "Search guides" box now opens the board's library
// (/counselling/guides?q=), as the board's onHeroSearch does.


import React, { useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import { ICON_PATHS } from "./ccIconPaths";
import GuideStageCard from "./GuideStageCard";
import { libJourney, hubEnrich } from "./boardGuides";
import useGuideRec from "./useGuideRec";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import CareerExplorer from "./CareerExplorer";
import { CAREER_DETAIL } from "./data/careerDetail";
import { firstSentence } from "./careerBlurb";
import { CAREER_INDIA, INTEREST_AREAS, STREAMS } from "./data/careerIndia";

const TABS = [
  ["guides", "Guides"],
  ["careers", "Explore careers"],
];

/* ─────────────────────────── Guides tab ─────────────────────────── */

const sv = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

// The board's hubGuidesIn: libJourney(recIn) enriched with "Stage n".
function GuidesTab({ recIn }) {
  const navigate = useNavigate();
  const cards = useMemo(() => libJourney(recIn).map((g) => hubEnrich(g, "Stage " + g.n, false)), [recIn]);
  return (
    <div className="gc-grid">
      {cards.map((g) => (
        <GuideStageCard key={g.slug} stage={g.stage} kicker={g.kicker} title={g.title}
          blurb={g.blurb} learn={g.learn} meta={g.metaTopics} icon={g.ip} rec={g.rec}
          onOpen={() => navigate(g.to)} />
      ))}
    </div>
  );
}

/* ────────────────────────── Explore careers ─────────────────────── */

// The control set is shared with /counselling/abroad — see CareerExplorer.
// Only the dataset and the card's three fact labels differ.
const CAREERS = CAREER_INDIA.map((c) => {
  const detail = CAREER_DETAIL[c.key] || {};
  return {
    ...c,
    blurb: firstSentence(detail.overview),
    // Matches the board's own search: "pilot" returns Aviation (Pilot) AND
    // Defence Services, whose visible copy has no "pilot" — it is in that
    // record's jobRoles. Verified to return exactly those two.
    haystack: [
      c.label, c.key, c.area, c.subjects, c.course, c.exam,
      detail.overview || "", (detail.jobRoles || []).join(" "),
    ].join(" ").toLowerCase(),
  };
});

const INDIA_FACTS = [
  ["Course", "course"],
  ["Entrance exam", "exam"],
  ["Starting salary", "salary"],
];

function CareersTab() {
  return (
    <CareerExplorer
      careers={CAREERS}
      areas={INTEREST_AREAS}
      streams={STREAMS}
      facts={INDIA_FACTS}
      from="hub-india"
    />
  );
}

/* ──────────────────────────── The page ──────────────────────────── */

export default function StudyInIndiaPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  // The board recommends the stage guide for the profile's class level.
  const { recIn } = useGuideRec();

  const raw = params.get("tab");
  const tab = TABS.some(([k]) => k === raw) ? raw : "guides";

  const setTab = (next) => {
    const p = new URLSearchParams(params);
    if (next === "guides") p.delete("tab");
    else p.set("tab", next);
    setParams(p, { replace: true });
  };

  // Same gate as the landing page's own report CTA: the wizard needs an
  // account, so send a logged-out visitor through login with the
  // destination preserved rather than bouncing them off a guard.
  const startReport = () => {
    const to = "/counselling/profile?location=india";
    if (isAuthenticated) navigate(to);
    else openAuth({ reason: "counselling", next: to });
  };

  return (
    <CounsellingShell crumb=" / Study in India" board>
      <div className="hubp">
        <header className="hubp-head">
          <span className="hubp-ic" aria-hidden="true"><svg width="26" height="26" {...sv} strokeWidth="1.9"><path d={ICON_PATHS.home} /></svg></span>
          <div className="hubp-ht">
            <h1 className="sc-h1" style={{ margin: "0 0 6px" }}>Study in India</h1>
            <p className="lb2-intro" style={{ margin: 0 }}>Short guides and careers for studying in India.</p>
          </div>
          <button type="button" className="hubp-cta" onClick={startReport}>Get my India career report</button>
        </header>
        <div className="hubp-tabs" role="tablist" aria-label="Sections">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key}
              className={`hubp-tab${tab === key ? " on" : ""}`} onClick={() => setTab(key)}>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {tab === "guides"
          ? <div className="hubp-pane"><GuidesTab recIn={recIn} /></div>
          : <CareersTab />}

        {/* The board draws this row under BOTH tabs. */}
        <div className="hubp-other"><span>Also considering studying abroad?</span>
          <button type="button" className="cf-alt-b" onClick={() => navigate("/counselling/abroad")}>Go to Study abroad →</button>
        </div>
      </div>
    </CounsellingShell>
  );
}
