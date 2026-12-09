// PLACEMENT: src/counselling/AdmissionAbroadPage.jsx   (landing/frontend app)
//
// Admission Abroad → HOME, at /admission/abroad. Rebuilt 2026-11-18 to the
// board at claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga#artboard-e1ccdaae93d6,
// read in a browser at full width rather than inferred from a PDF export.
//
// Board order, which is this file's order:
//   hero · stats band · browse · rankings · popular destinations · process ·
//   the complete guide · guidance · provenance
//
// ── Every number on this screen is DERIVED ───────────────────────────
// Nothing here is typed in from the board. The university and country
// totals count `abroad100.js` / `abroadCountries.js` at render; the guide's
// phase and topic counts come from the board's own guide/index.json
// (public/abroad-guide/) — 16 phases, 697 topics, as the board prints.
// Owner decision 2026-12-09: nothing on this screen comes from the CMS.
//
// One place it still differs from the board, by the "refuse a number the
// data cannot support" rule:
//   * The board draws a fourth browse tab, "Funding". There is no funding
//     or scholarship field in abroad100.js — its read-me lists "confirmed
//     scholarship" as explicitly out of scope — so a tab that silently
//     matched nothing is left out rather than drawn dead.
//
// ── The directory lives elsewhere ────────────────────────────────────
// This screen holds NO filter state. Everything that narrows the 100 — the
// search box, the popular chips, the facet cards, the rankings table — is a
// link into /admission/abroad/universities. Pre-split deep links
// (?q= ?country= ?region= ?subject=) are forwarded there whole.

import React, { useEffect, useMemo, useState } from "react";
import CounsellorCta from "./CounsellorCta";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import { EXTRA_FLAGS, areasOf, countrySlug, fundingLabel, fundingOf, uniSlug } from "./data/abroadFacets";
import { guidePath, loadGuideIndex } from "./abroadGuide";
import "./abx-home.css";

const DIRECTORY = "/admission/abroad/universities";
const COUNTRIES = "/admission/abroad/countries";
// The board's destOrder, verbatim.
const DEST_ORDER = ["United States", "United Kingdom", "Canada", "Australia", "Germany", "Ireland"];

// The board labels these "USA" and "UK", not the dataset's full names, and
// closes with a rank cut rather than a sixth country.
const POPULAR = [
  ["USA", "country", "United States"],
  ["UK", "country", "United Kingdom"],
  ["Canada", "country", "Canada"],
  ["Australia", "country", "Australia"],
  ["Germany", "country", "Germany"],
  ["QS top 50", "top", "50"],
];

// Four, as the board draws them. "Funding" is the institution's ownership —
// public vs private — NOT scholarships; the board's own lede calls it
// "type". An earlier pass read it as funding-for-students, found no
// scholarship field, and dropped the tab. `abroad100.js` has carried `type`
// all along. See data/abroadFacets.js.
const BROWSE_TABS = [
  ["country", "Country"],
  ["region", "Region"],
  ["subject", "Subject"],
  ["funding", "Funding"],
];

// The board shows four facet cards collapsed and the rest behind the
// toggle. A tab with no more than this never renders the toggle at all —
// which is why Funding, at two, has none.
const FACET_PREVIEW = 4;

const NOTICES = [
  "Start 12–18 months before your intake — shortlist courses, check entry requirements and book IELTS/TOEFL/PTE and GRE/GMAT early.",
  "Apply to a balanced list of universities: a few ambitious, several realistic and one or two safe choices.",
  "Plan your budget for tuition, living costs, visa fees and health cover, and apply for scholarships alongside admission.",
  "Keep documents ready: transcripts, test scores, SOP, LORs, CV, passport and proof of funds.",
  "Visa and work rules change often — confirm them on the official immigration website before you accept an offer.",
];

// The board's STEPS, verbatim — each opens its guide phase (the third field).
const STEPS = [
  ["Choose your course", "Match your academic background and career goals to the right programme and study level.", 3],
  ["Pick a destination", "Compare countries on cost, intakes, visa rules, work rights and career outcomes.", 4],
  ["Shortlist universities", "Use rankings, course content, fees and entry requirements to build a balanced list.", 5],
  ["Check eligibility & tests", "Confirm grades, IELTS/TOEFL/PTE, GRE/GMAT and documents for each programme.", 6],
  ["Apply & fund", "Submit SOPs, LORs and applications; plan scholarships, loans and proof of funds.", 7],
  ["Visa & travel", "Accept your offer, apply for the student visa and prepare to move.", 9],
];

// Inline, not an icon package — this app has no icon dependency beyond its
// own ScribbleIcon set, and the board's three stat glyphs are not in it.
// Board icon paths (index.html: IC / GROUP_ICON), drawn in the board's own svg
// attributes (20px, stroke #125027 / 1.9 for tiles; 24px, #0f4a2a / 1.8 for the strip).
const IC_GLOBE = "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20";
const IC_UNI = "M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z";
const IC_BOOK = "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM20 17v4H6.5";
const GROUP_ICON = {
  "Engineering & Technology": "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
  "Computing, AI & Data": "M3 4h18v12H3zM8 20h8M12 16v4",
  "Business & Management": "M3 7h18v13H3zM8 7V4h8v3M3 13h18",
  "Economics": "M3 3v18h18M7 15l4-4 3 3 5-6",
  "Law": "M12 3v18M5 21h14M6 8l-3 6a3 3 0 0 0 6 0L6 8zm12 0-3 6a3 3 0 0 0 6 0l-3-6zM4 8h16",
  "Medicine & Health": "M12 5v14M5 12h14M4 4h16v16H4z",
  "Sciences & Mathematics": "M9 3h6M10 3v6L4 19a1 1 0 0 0 .9 1.5h14.2A1 1 0 0 0 20 19l-6-10V3",
  "Social Sciences & Policy": "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  "Arts & Humanities": IC_BOOK,
  "Architecture & Design": "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6",
  "Education": "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5",
  "Agriculture & Forestry": "M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16zM4 20c3-3 6-6 10-9",
};
const TileIc = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#125027" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const StripIc = ({ d }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f4a2a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export default function AdmissionAbroadPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("country");
  // Expansion is PER TAB and resets when the tab changes: switching from an
  // expanded Country list to Subject should land on Subject's own preview,
  // not drop the reader into 12 open cards they didn't ask for.
  const [expanded, setExpanded] = useState(false);
  const [region, setRegion] = useState("Worldwide");
  const [guide, setGuide] = useState(null);

  // The board's own guide index (16 phases, 697 sections) — not the CMS.
  useEffect(() => {
    let alive = true;
    loadGuideIndex().then((gi) => alive && setGuide(gi));
    return () => { alive = false; };
  }, []);

  const facets = useMemo(() => {
    const count = (fn) => {
      const m = new Map();
      ABROAD_100.forEach((r) => fn(r).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
      return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    };
    return {
      country: count((r) => [r.country]),
      region: count((r) => [r.region]),
      // The 12 board subject AREAS, not the dataset's 124 raw strings. The
      // raw values are a vocabulary, not a browse axis — "law" appears 75
      // times and "mathematical modelling" once.
      subject: count(areasOf),
      funding: count((r) => [fundingOf(r)]),
    };
  }, []);

  // "=2" where QS ties, "#4" where it does not — derived by counting shared
  // ranks, never stored. Reproduces the board's table exactly.
  const tied = useMemo(() => {
    const m = new Map();
    ABROAD_100.forEach((r) => m.set(r.qsRank, (m.get(r.qsRank) || 0) + 1));
    return m;
  }, []);

  // The board orders these geographically, not by university count. Any
  // region in the data but not listed here still appears, at the end, so a
  // new region can never be silently dropped from the chips.
  const BOARD_ORDER = ["North America", "Europe", "Asia", "Oceania", "Middle East", "Africa", "Latin America"];
  const REGIONS = useMemo(() => {
    const have = facets.region.map(([r]) => r);
    const ordered = BOARD_ORDER.filter((r) => have.includes(r));
    return ["Worldwide", ...ordered, ...have.filter((r) => !ordered.includes(r))];
  }, [facets]);

  const regionCount = region === "Worldwide"
    ? ABROAD_100.length
    : ABROAD_100.filter((r) => r.region === region).length;

  const preview = useMemo(() => {
    const rows = region === "Worldwide" ? ABROAD_100 : ABROAD_100.filter((r) => r.region === region);
    // No name tiebreak: Array.prototype.sort is stable, so equal qsSort keeps
    // dataset order — which is the order the board prints (Stanford above
    // Imperial at =2). Sorting by name reverses that pair.
    return [...rows].sort((a, b) => a.qsSort - b.qsSort).slice(0, 5);
  }, [region]);

  // Flags come from the country guides, so a flag can never be invented for
  // a country the guides do not cover.
  const flagOf = useMemo(() => {
    const m = new Map();
    ABROAD_COUNTRIES.forEach((c) => { if (c.flag) m.set(c.qsKey || c.name, c.flag); });
    // 15 countries hold QS-ranked universities but no country guide. The
    // guide is still the source of record where one exists — this only
    // fills in the rest, so a guide's flag can never be overridden here.
    Object.entries(EXTRA_FLAGS).forEach(([name, flag]) => { if (!m.has(name)) m.set(name, flag); });
    return m;
  }, []);

  // The board's destCards: a FIXED six in the board's own order (its
  // destOrder), not "the six best-covered". Each card's line is the board's
  // cSub(): "N QS-ranked universities", or "Country guide" when it has none.
  const destinations = useMemo(() => {
    const tally = ABROAD_100.reduce((a, r) => { a[r.country] = (a[r.country] || 0) + 1; return a; }, {});
    return DEST_ORDER
      .map((name) => ABROAD_COUNTRIES.find((c) => c.name === name))
      .filter(Boolean)
      .map((c) => {
        const n = tally[c.qsKey || c.name] || 0;
        return { ...c, sub: n ? `${n} QS-ranked ${n === 1 ? "university" : "universities"}` : "Country guide" };
      });
  }, []);

  const facetHref = (key, value) => `${DIRECTORY}?${key}=${encodeURIComponent(value)}`;
  const popularHref = ([, kind, value]) =>
    kind === "top" ? `${DIRECTORY}?top=${value}` : facetHref("country", value);

  const edition = ABROAD_100[0].qsEdition;

  // A pre-split deep link is a request for the DIRECTORY, not this hero.
  const qs = params.toString();
  if (qs) return <Navigate to={`${DIRECTORY}?${qs}`} replace />;

  // board guideNote / guideTiles / featureStrip, from guide/index.json.
  const phases = Array.isArray(guide) ? guide : [];
  const topics = phases.reduce((n, p) => n + p.sections.length, 0);
  const firstPhase = phases[0] ? phases[0].n : 1;

  const topAllTo = region === "Worldwide" ? DIRECTORY : `${DIRECTORY}?region=${encodeURIComponent(region)}`;
  const tiles = expanded ? facets[tab] : facets[tab].slice(0, FACET_PREVIEW);
  const tileIcon = (value) => (tab === "region" ? IC_GLOBE : tab === "funding" ? IC_UNI : GROUP_ICON[value] || IC_BOOK);

  return (
    <CounsellingShell board nav={<AbroadNav current="home" />}>
      <main className="axh-main">
        <section className="axh-hero">
          <div className="axh-hero-in">
            <div className="axh-badge"><span className="axh-badge-dot" aria-hidden="true" />Study abroad {edition} · QS Rankings {edition}</div>
            <h1 className="axh-h1">Admission <span>Abroad.</span></h1>
            <p className="axh-sub">
              <span className="ab-sub-long">
                {ABROAD_100.length} top QS-ranked universities across {facets.country.length} countries —
                postgraduate courses, tuition fees and application planning, plus{" "}
                {ABROAD_COUNTRIES.length} country guides and a complete step-by-step study abroad guide.
              </span>
              <span className="ab-sub-short">
                {ABROAD_100.length} top QS-ranked universities in {facets.country.length} countries — courses, fees, country guides and a step-by-step guide.
              </span>
            </p>
            <form
              className="axh-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                const term = q.trim();
                navigate(DIRECTORY + (term ? `?q=${encodeURIComponent(term)}` : ""));
              }}
            >
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="rgba(20,32,26,.55)" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <label htmlFor="ab-q" className="axh-sr">Search university, country or subject</label>
              <input id="ab-q" placeholder="University, country or subject" value={q} onChange={(e) => setQ(e.target.value)} />
              <button type="submit" className="axh-search-btn">Search</button>
            </form>
            <div className="axh-trend">
              <span className="axh-trend-label">Popular:</span>
              {POPULAR.map((p) => (
                <Link key={p[0]} className="axh-chip" to={popularHref(p)}>{p[0]}</Link>
              ))}
            </div>
            <p className="axh-source">
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d7f50" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "-3px", marginRight: 6 }}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
              Source: QS World University Rankings {edition} &amp; official university pages · Updated November 2026
            </p>
          </div>
        </section>

        <section aria-label="At a glance" className="axh-strip">
          <ul className="axh-feat">
            <li>
              <Link className="axh-fs" to={DIRECTORY}>
                <span aria-hidden="true" className="axh-fs-ic"><StripIc d={IC_UNI} /></span>
                <span><b>{ABROAD_100.length} universities</b><span>Ranked in QS World Rankings {edition}</span></span>
              </Link>
            </li>
            <li>
              <Link className="axh-fs" to={COUNTRIES}>
                <span aria-hidden="true" className="axh-fs-ic"><StripIc d={IC_GLOBE} /></span>
                <span><b>{facets.country.length} countries</b><span>Across {facets.region.length} world regions</span></span>
              </Link>
            </li>
            <li>
              <Link className="axh-fs" to={guidePath(firstPhase, 0)}>
                <span aria-hidden="true" className="axh-fs-ic"><StripIc d={IC_BOOK} /></span>
                <span><b>{topics ? `${topics.toLocaleString()} guide topics` : "Study abroad guide"}</b><span>From course choice to visa</span></span>
              </Link>
            </li>
          </ul>
        </section>

        <section aria-labelledby="ab-explore-h" className="axh-sec">
          <div className="axh-kicker">Browse</div>
          <h2 id="ab-explore-h" className="axh-h2">Explore universities abroad</h2>
          <p className="axh-lede">Browse by destination, region, subject or type.</p>
          <div role="tablist" aria-label="Explore by" className="axh-extabs">
            {BROWSE_TABS.map(([key, label]) => (
              <button key={key} role="tab" aria-selected={tab === key} type="button"
                      className={`axh-extab${tab === key ? " on" : ""}`}
                      onClick={() => { setTab(key); setExpanded(false); }}>
                {label}
              </button>
            ))}
          </div>
          <div id="ab-ex-grid" className="axh-ex-grid ab-ex-grid">
            {tiles.map(([value, count]) => (
              <Link key={value} className="axh-ex-tile ab-ex-tile" to={facetHref(tab, value)}>
                <span aria-hidden="true" className="axh-ex-ic ab-ex-ic" style={tab === "country" ? { fontSize: 24 } : undefined}>
                  {tab === "country" ? (flagOf.get(value) || "🏳") : <TileIc d={tileIcon(value)} />}
                </span>
                <span className="axh-ex-tx">
                  <span className="axh-ex-t">{tab === "funding" ? fundingLabel(value) : value}</span>
                  <span className="axh-ex-s">{count} {count === 1 ? "university" : "universities"}</span>
                </span>
              </Link>
            ))}
          </div>
          {facets[tab].length > FACET_PREVIEW && (
            <div className="axh-viewall">
              <button type="button" className="axh-viewall-btn" aria-expanded={expanded} aria-controls="ab-ex-grid"
                      onClick={() => setExpanded((v) => !v)}>
                {expanded ? "Show less" : `View all (${facets[tab].length})`}
              </button>
            </div>
          )}
        </section>

        <section aria-labelledby="ab-top-h" className="axh-sec">
          <div className="axh-head">
            <div>
              <div className="axh-kicker">Rankings</div>
              <h2 id="ab-top-h" className="axh-h2">Top-ranked by QS {edition}</h2>
              <p className="axh-lede">
                {region === "Worldwide"
                  ? `The world’s highest-ranked universities in QS World University Rankings ${edition}.`
                  : `Highest-ranked universities in ${region} (QS ${edition}).`}
              </p>
            </div>
            <Link className="axh-all" to={topAllTo}>
              <span>{region === "Worldwide" ? `All ${regionCount} universities` : `All ${regionCount} in ${region}`}</span> →
            </Link>
          </div>
          <div role="tablist" aria-label="Regions" className="axh-pills ab-pills">
            {REGIONS.map((r) => (
              <button key={r} role="tab" aria-selected={region === r} type="button"
                      className={`axh-pill${region === r ? " on" : ""}`} onClick={() => setRegion(r)}>
                {r}
              </button>
            ))}
          </div>
          <div className="axh-rk">
            <div className="axh-rk-head" aria-hidden="true"><span>QS {edition}</span><span>University</span><span className="axh-rk-type">Country</span><span /></div>
            {preview.length === 0 ? (
              <p className="axh-rk-empty">No ranked university in {region} yet.</p>
            ) : (
              <ol>
                {preview.map((r) => (
                  <li key={r.id}>
                    <Link className="axh-rk-row" to={`${DIRECTORY}/${uniSlug(r)}`}>
                      <span className="axh-rk-n">
                        {r.ranked ? `${(tied.get(r.qsRank) || 0) > 1 ? "=" : "#"}${r.qsRank}` : "NR"}
                      </span>
                      <span className="axh-rk-uni">
                        <span className="axh-rk-name">{r.name}</span>
                        <span className="axh-rk-sub">{r.area}</span>
                      </span>
                      <span className="axh-rk-type axh-rk-country"><span>{flagOf.get(r.country)}</span> <span>{r.country}</span></span>
                      <span aria-hidden="true" className="axh-rk-chev">›</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <section aria-labelledby="ab-dest-h" className="axh-sec">
          <div className="axh-head">
            <div>
              <div className="axh-kicker">Destinations</div>
              <h2 id="ab-dest-h" className="axh-h2">Popular study destinations</h2>
              <p className="axh-lede">Country guides covering the education system, costs, intakes, visas and work rules.</p>
            </div>
            <Link className="axh-all" to={COUNTRIES}>All <span>{ABROAD_COUNTRIES.length}</span> country guides →</Link>
          </div>
          <div className="axh-dests">
            {destinations.map((c) => (
              <Link key={c.name} className="axh-dest" to={`${COUNTRIES}/${countrySlug(c)}`}>
                <span className="axh-dest-head">
                  <span aria-hidden="true" className="axh-dest-flag">{c.flag}</span>
                  <span>
                    <b className="axh-dest-name">{c.name}</b>
                    <span className="axh-dest-sub">{c.sub}</span>
                  </span>
                </span>
                {c.intakes && <span className="axh-dest-intakes"><b>Intakes:</b> {c.intakes}</span>}
                <span className="axh-dest-go">Read the guide →</span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="ab-steps-h" className="axh-sec">
          <div className="axh-kicker">Process</div>
          <h2 id="ab-steps-h" className="axh-h2">How admission abroad works</h2>
          <p className="axh-lede">Six steps from choosing a course to landing on campus. Tap a step to read the full guide.</p>
          <ol className="axh-steps">
            {STEPS.map(([title, detail, n], i) => (
              <li key={title}>
                <div className="axh-step-top"><span aria-hidden="true" className="axh-step-n">{i + 1}</span><span aria-hidden="true" className="axh-step-line" /></div>
                <Link className="axh-step-t" to={guidePath(n, 0)}>{title}</Link>
                <p className="axh-step-d">{detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {phases.length > 0 && (
          <section aria-labelledby="ab-guide-h" className="axh-sec">
            <div className="axh-head">
              <div>
                <div className="axh-kicker">Guide</div>
                <h2 id="ab-guide-h" className="axh-h2">The complete study abroad guide</h2>
                <p className="axh-lede">
                  {phases.length} phases and {topics.toLocaleString()} topics — from understanding
                  study abroad to scholarships, visas and course-wise guidance.
                </p>
              </div>
              <Link className="axh-all" to={guidePath(firstPhase, 0)}>Start reading →</Link>
            </div>
            <div className="axh-phases">
              {phases.slice(0, 8).map((p) => (
                <Link key={p.n} className="axh-phase" to={guidePath(p.n, 0)}>
                  <span aria-hidden="true" className="axh-phase-n">{p.n}</span>
                  <span className="axh-phase-tx">
                    <span className="axh-phase-t">{p.title}</span>
                    <span className="axh-phase-s">{p.sections.length} topics</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="axh-guid">
          <div className="axh-guid-a">
            <div className="axh-kicker">Guidance</div>
            <h2 className="axh-guid-h">Planning to study abroad?</h2>
            <p className="axh-lede">
              A ShikshaCom counsellor can help you pick a country and course, shortlist
              universities, prepare documents and plan your visa timeline.
            </p>
            <ul className="axh-ticks"><li>✓ Country &amp; course shortlisting</li><li>✓ SOP, LOR &amp; document review</li><li>✓ Visa timeline planning</li></ul>
            <CounsellorCta as="link" className="axh-guid-btn" title="Talk to a study abroad counsellor" domain="abroad">Talk to a counsellor →</CounsellorCta>
          </div>
          <div className="axh-guid-b">
            <h3 className="axh-h3">Before you apply</h3>
            <ul className="axh-notices">
              {NOTICES.map((n) => (
                <li key={n}><span aria-hidden="true">✓</span><span>{n}</span></li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="axh-foot">
        <span>
          Rankings: QS World University Rankings {edition}. Course and fee details come from
          official university pages; visa and work rules change often — always confirm with the
          university and official immigration website before applying.
        </span>
        <span style={{ whiteSpace: "nowrap" }}>© 2026 ShikshaCom · Empowerment Through Education</span>
      </footer>
    </CounsellingShell>
  );
}
