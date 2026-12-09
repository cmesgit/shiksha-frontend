// PLACEMENT: src/counselling/StudyAbroadPage.jsx   (NEW FILE)
//
// "Study abroad" at /counselling/abroad — the twin of StudyInIndiaPage.
//
// ── Why this exists ──────────────────────────────────────────────────
// The counselling landing's "Explore at your own pace" block draws two
// cards, Study in India and Study abroad. India went to /counselling/india,
// a counselling page with Guides + Explore tabs; abroad went to
// /admission/abroad, the ADMISSION PRODUCT. Same block, same shape, two
// different kinds of destination — so the abroad card dropped the reader
// into a university directory when it promised guides and courses.
//
// /admission/abroad is untouched and still the admission product. This is
// the counselling-side door, with the same two tabs India has.
//
// ── Both tabs are DERIVED, nothing here is typed in ──────────────────
//   * Guide — the board's seven short study-abroad guides, step-grouped
//     (its hubGuidesAb = libGroups enriched with "Step n"), opening the
//     board's own guide text (boardGuides.js). Owner decision 2026-12-09:
//     "ignore the cms, the design is the truth" — this replaced cards that
//     linked into chapters of the 17-phase CMS `study-abroad` guide, which
//     Admission Abroad still uses.
//   * Explore careers — CAREER_ABROAD, transcribed from the board, joined
//     to CAREER_DETAIL for the card blurb. Replaced the old "Explore
//     courses" subject-area browser, which the v3 board does not draw;
//     university browsing still lives at /admission/abroad/universities.
//
// Note: The guide is addressed by SLUG, not by stage. `study-abroad` carries
// stage "admissions" — the same stage as `study-in-india` — which is
// exactly how an abroad handbook ended up rendering on the India page under
// a button reading "Explore colleges in India". Select guides here by the
// one field that identifies them.

import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import GuideStageCard from "./GuideStageCard";
import { ICON_PATHS } from "./ccIconPaths";
import CareerExplorer from "./CareerExplorer";
import { CAREER_DETAIL } from "./data/careerDetail";
import {
  CAREER_ABROAD, INTEREST_AREAS, STREAMS, PAY_SOURCE, EXCLUDED_NOTE,
} from "./data/careerAbroad";

import { libGroups, hubEnrich } from "./boardGuides";
import useGuideRec from "./useGuideRec";

// The board draws exactly two: Guides · Explore careers. The old
// "Explore courses" tab browsed ABROAD_100's postgraduate subject areas;
// that is not on this board and the university directory it fed is its own
// product at /admission/abroad/universities, which still exists.
// `?tab=courses` is kept as an alias so old links land on the careers tab
// rather than silently falling back to the guide.
const sv = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

const TABS = [
  ["guide", "Guides"],
  ["careers", "Explore careers"],
];

function GuideTab() {
  const navigate = useNavigate();
  const { recAb } = useGuideRec();
  const groups = libGroups(recAb).map((gr) => ({ ...gr, cards: gr.cards.map((g) => hubEnrich(g, "Step " + gr.n, true)) }));
  return (
    <>
      {groups.map((gr) => (
        <section className="gc-group" key={gr.n}>
          <h2 className="gc-gh"><span className="lb2-step">Step {gr.n}</span>{gr.title}<small>{gr.sub}</small></h2>
          <div className="gc-grid">
            {gr.cards.map((g) => (
              <GuideStageCard key={g.slug} ab stage={g.stage} kicker={g.kicker} title={g.title}
                blurb={g.blurb} learn={g.learn} meta={g.metaTopics} icon={g.ip} rec={g.rec}
                onOpen={() => navigate(g.to)} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

const CAREERS = CAREER_ABROAD.map((c) => {
  const detail = CAREER_DETAIL[c.key] || {};
  return {
    ...c,
    // Note: `blurb` comes from CAREER_ABROAD, NOT from CAREER_DETAIL.overview
    // like the India page does. The editorial overviews are India-specific
    // prose — "Engineering is one of India's largest…", "Software and IT is
    // India's flagship export industry" — and rendering them on the abroad
    // card put the word "India" on every tile of a Study-abroad screen.
    // CAREER_DETAIL is still joined for `jobRoles`, which feeds the search.
    haystack: [
      c.label, c.key, c.area, c.subjects, c.course, c.tests, c.blurb || "",
      (detail.jobRoles || []).join(" "),
    ].join(" ").toLowerCase(),
  };
});

const ABROAD_FACTS = [
  ["Course", "course"],
  ["Tests", "tests"],
  ["US median pay", "pay"],
];

function CareersTab() {
  return (
    <CareerExplorer
      careers={CAREERS}
      areas={INTEREST_AREAS}
      streams={STREAMS}
      facts={ABROAD_FACTS}
      from="hub-abroad"
      // The board prints both sentences under the grid. The pay source is
      // not decoration: a bare "$244k / year" with no provenance reads as a
      // promise rather than a national median.
      note={`${EXCLUDED_NOTE} ${PAY_SOURCE}`}
    />
  );
}

export default function StudyAbroadPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const raw = params.get("tab") === "courses" ? "careers" : params.get("tab");
  const tab = TABS.some(([k]) => k === raw) ? raw : "guide";

  const pick = (next) => {
    const p = new URLSearchParams(params);
    if (next === "guide") p.delete("tab");
    else p.set("tab", next);
    setParams(p, { replace: true });
  };

  const startReport = () => {
    const to = "/counselling/profile?location=abroad";
    if (isAuthenticated) navigate(to);
    else openAuth({ reason: "counselling", next: to });
  };

  return (
    <CounsellingShell crumb=" / Study abroad" board>
      <div className="hubp ab">
        <header className="hubp-head">
          <span className="hubp-ic" aria-hidden="true"><svg width="26" height="26" {...sv} strokeWidth="1.9"><path d={ICON_PATHS.globe} /></svg></span>
          <div className="hubp-ht">
            <h1 className="sc-h1" style={{ margin: "0 0 6px" }}>Study abroad</h1>
            <p className="lb2-intro" style={{ margin: 0 }}>Short guides and careers for studying abroad.</p>
          </div>
          <button type="button" className="hubp-cta" onClick={startReport}>Get my abroad career report</button>
        </header>
        <div className="hubp-tabs" role="tablist" aria-label="Sections">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key}
              className={`hubp-tab${tab === key ? " on" : ""}`} onClick={() => pick(key)}>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {tab === "guide" ? <div className="hubp-pane"><GuideTab /></div> : <CareersTab />}

        {/* The board draws this row under BOTH tabs. */}
        <div className="hubp-other"><span>Thinking of studying in India instead?</span>
          <button type="button" className="cf-alt-b" onClick={() => navigate("/counselling/india")}>Go to Study in India →</button>
        </div>
      </div>
    </CounsellingShell>
  );
}
