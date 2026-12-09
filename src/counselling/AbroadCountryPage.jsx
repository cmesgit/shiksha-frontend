// PLACEMENT: src/counselling/AbroadCountryPage.jsx   (NEW FILE)
//
// Admission Abroad → a single destination, at
// /admission/abroad/countries/:slug. Built to the board
// (claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga#artboard-e1ccdaae93d6), read by
// opening United Kingdom on it.
//
// This is the page the Countries grid has been advertising since it shipped:
// 56 cards that went nowhere, under copy promising a comparison of "cost,
// intakes, visa rules, work rights and career outcomes".
//
// ── Board order, which is this file's order ──────────────────────────
//   breadcrumb · hero (flag · "Study in X" · blurb · Talk to a counsellor)
//   · four fact cards · "QS-ranked universities in X" · IN THIS GUIDE
//   · the rankings/currency footnote
//
// ── Board data, not CMS (owner decision 2026-12-09) ──────────────────
// The four fact cards and the hero blurb read the board's own
// countries/index.json (why · intakes · cost · visa · work), and IN THIS
// GUIDE renders the board's countries/<slug>.json — its sections, each a
// list of questions that open to answers — exactly as the board's COUNTRY
// view does (secNav, "Jump to section" select, prev/next). Both files are
// copied verbatim into public/abroad-countries/. Like the board, a fact with
// no text is left out rather than drawn empty (Canada has no intakes line).
// The older notes — three fact cards "not published yet", and an "In this
// guide" that linked to a CMS chapter — described the CMS-era page.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { blocksView, loadCountryGuide, loadCountryIndex, scrollToUnderHeader, useLiveHeaderH } from "./abroadGuide";
import useCounsellorCtaAction from "./useCounsellorCtaAction";
import { Link, Navigate, useParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import AdmissionHelpModal from "./AdmissionHelpModal";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import { countrySlug, uniSlug } from "./data/abroadFacets";

const COUNTRIES = "/admission/abroad/countries";
const UNIVERSITIES = "/admission/abroad/universities";

const Ic = ({ d }) => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
       strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

// The board's four, in its order and with its labels.
const FACTS = [
  {
    key: "intakes",
    label: "Intakes",
    icon: <Ic d={<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 11h18" /></>} />,
  },
  {
    key: "cost",
    label: "Cost of study",
    icon: <Ic d={<><circle cx="12" cy="12" r="9" /><path d="M12 7v10M14.5 9.5a2.5 2.5 0 0 0-5 .6c0 2.6 5 1.4 5 4a2.5 2.5 0 0 1-5 .4" /></>} />,
  },
  {
    key: "visa",
    label: "Student visa",
    icon: <Ic d={<><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h3" /></>} />,
  },
  {
    key: "work",
    label: "Work while studying",
    icon: <Ic d={<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></>} />,
  },
];

export default function AbroadCountryPage() {
  const { slug } = useParams();
  const [helpOpen, setHelpOpen] = useState(false);
  const talkToCounsellor = useCounsellorCtaAction(() => setHelpOpen(true));
  // Keyed by slug, so moving to another country never shows the last one's
  // guide for a frame and needs no reset inside the effect.
  const [loaded, setLoaded] = useState({});   // slug → {board, guide}
  const [secBySlug, setSecBySlug] = useState({});
  const guideRef = useRef(null);
  const headerH = useLiveHeaderH();

  useEffect(() => {
    if (!slug || loaded[slug]) return undefined;
    let alive = true;
    Promise.all([loadCountryIndex(), loadCountryGuide(slug)]).then(([idx, g]) => {
      if (alive) setLoaded((m) => ({ ...m, [slug]: { board: idx.find((c) => c.slug === slug) || {}, guide: g } }));
    });
    return () => { alive = false; };
  }, [slug, loaded]);
  const board = loaded[slug] ? loaded[slug].board : null;  // countries/index.json record
  const guide = loaded[slug] ? loaded[slug].guide : null;  // countries/<slug>.json
  const sec = secBySlug[slug] || 0;

  const country = useMemo(
    () => ABROAD_COUNTRIES.find((c) => countrySlug(c) === slug),
    [slug]
  );

  // An unknown slug is a wrong URL, not an error worth a page — send the
  // reader to the grid they were trying to reach.
  if (!country) return <Navigate to={COUNTRIES} replace />;

  const qsKey = country.qsKey || country.name;
  const unis = ABROAD_100
    .filter((r) => r.country === qsKey)
    .sort((a, b) => a.qsSort - b.qsSort); // stable: ties keep dataset order

  // "=2" where QS ties, "#4" where it does not. Counted across ALL 100, not
  // within the country: Imperial ties with Stanford, which is American, so a
  // per-country tally would print "#2" and lose the tie.
  //
  // ⚠ KNOWN WRONG IN SOME CASES, and not fixable here. A QS tie is a fact
  // about QS's FULL table; this can only see the 100 rows we carry. Where a
  // university ties with one outside the 100 we print "#" and the board
  // prints "=" — Manchester is exactly that: alone at 40 in our data, "=40"
  // on the board. `qsRank` is a bare string with no tie marker, so the real
  // fix is upstream, in abroad100.js. Under-claiming a tie is the safe
  // direction of the two.
  const tiedRanks = ABROAD_100.reduce((m, r) => m.set(r.qsRank, (m.get(r.qsRank) || 0) + 1), new Map());
  const rankLabel = (r) =>
    !r.ranked ? "NR" : `${tiedRanks.get(r.qsRank) > 1 ? "=" : "#"}${r.qsRank}`;

  // board ct.secNav / goSec: one section open at a time. The board scrolls to
  // the page top, which in its own frame is the guide; here the hero, facts
  // and university list sit above it (~860px on Ireland), so a section click
  // landed out of sight and read as "nothing happened". Bring the guide's top
  // under the header instead.
  const secs = (guide && guide.sections) || [];
  const ci = Math.min(sec, Math.max(0, secs.length - 1));
  const cur = secs[ci];
  const goSec = (i) => {
    setSecBySlug((m) => ({ ...m, [slug]: i }));
    scrollToUnderHeader(guideRef.current);
  };

  return (
    <CounsellingShell nav={<AbroadNav current="countries" />}>
      <nav className="ac-crumb" aria-label="Breadcrumb">
        <Link to="/admission/abroad">Admission Abroad</Link>
        <span aria-hidden="true"> / </span>
        <Link to={COUNTRIES}>Country guides</Link>
        <span aria-hidden="true"> / </span>
        <span>{country.name}</span>
      </nav>

      <header className="abc-hero">
        <span className="abc-flag" aria-hidden="true">{country.flag}</span>
        <div className="abc-hero-tx">
          <h1 className="abc-h1">Study in {country.name}</h1>
          {(board?.why || country.blurb) && <p className="abc-blurb">{board?.why || country.blurb}</p>}
        </div>
        <button className="abc-cta" onClick={talkToCounsellor}>Talk to a counsellor</button>
      </header>

      <AdmissionHelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Talk to a study abroad counsellor"
        subtitle="Share your details and a ShikshaCom counsellor will call you back."
        defaultCountry={country.name}
      />

      <div className="abc-facts">
        {FACTS.filter((f) => board?.[f.key]).map((f) => (
          <section key={f.key} className="abc-fact">
            <h2 className="abc-fact-h">
              <span className="abc-fact-ic">{f.icon}</span>
              {f.label}
            </h2>
            <p>{board[f.key]}</p>
          </section>
        ))}
      </div>

      <section className="abc-unis">
        <h2 className="abc-h2">QS-ranked universities in {country.name}</h2>
        {unis.length === 0 ? (
          <p className="abc-missing">
            No university in this destination appears in the QS World University Rankings{" "}
            {ABROAD_100[0].qsEdition} overall table. That is a fact about the ranking, not
            about studying here —{" "}
            <Link to="/admission/abroad/universities">browse the full directory</Link>.
          </p>
        ) : (
          <ul className="abc-uni-grid">
            {unis.map((r) => (
              <li key={r.id}>
                <Link className="abc-uni" to={`${UNIVERSITIES}/${uniSlug(r)}`}>
                  <span className={`abc-uni-rank${r.ranked ? "" : " unranked"}`}>
                    {rankLabel(r)}
                  </span>
                  <span className="abc-uni-tx">
                    <b>{r.name}</b>
                    {r.area && <small>{r.area}</small>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* IN THIS GUIDE — the board's COUNTRY view, from countries/<slug>.json. */}
      {!guide && <div className="abg-skel abc-guide-skel" />}
      {guide && secs.length > 0 && (
        <div className="abg-wrap" ref={guideRef} style={{ "--abg-top": `${headerH}px` }}>
          <nav aria-label="Guide sections" className="abg-side abc-side">
            <h2 className="abc-side-h">In this guide</h2>
            <div className="abc-side-list">
              {secs.map((x, i) => (
                <button type="button" key={i} className={`abc-side-btn${i === ci ? " on" : ""}`}
                        onClick={() => goSec(i)}>{x.title}</button>
              ))}
            </div>
          </nav>
          <div className="abg-main">
            <label className="abg-sel abc-sel">Jump to section
              <select value={String(ci)} onChange={(e) => goSec(+e.target.value)}>
                {secs.map((x, i) => <option key={i} value={String(i)}>{x.title}</option>)}
              </select>
            </label>
            <section className="abc-guidecard">
              <h2 className="abc-guide-h">{cur ? cur.title : ""}</h2>
              <div className="abc-qas">
                {(cur ? cur.qa : []).map((x, k) => (
                  <details key={`${ci}-${k}`} className="abc-qa">
                    <summary><span className="abc-chev" aria-hidden="true">›</span>{x.q}</summary>
                    <div className="abg-prose abc-qa-body">
                      {blocksView(x.blocks).map((b, j) => {
                        if (b.kind === "h") return <h3 key={j}>{b.text}</h3>;
                        if (b.kind === "ul") return <ul key={j}>{b.items.map((li, n) => <li key={n}>{li}</li>)}</ul>;
                        if (b.kind === "p") return <p key={j}>{b.text}</p>;
                        return null; // the board's country template draws no tables
                      })}
                    </div>
                  </details>
                ))}
              </div>
              <div className="abc-pager">
                <button type="button" className="abg-nav" disabled={ci <= 0}
                        style={{ visibility: ci > 0 ? "visible" : "hidden" }}
                        onClick={() => ci > 0 && goSec(ci - 1)}>‹ {ci > 0 ? secs[ci - 1].title : ""}</button>
                <button type="button" className="abg-nav" disabled={ci >= secs.length - 1}
                        style={{ visibility: ci < secs.length - 1 ? "visible" : "hidden" }}
                        onClick={() => ci < secs.length - 1 && goSec(ci + 1)}>{ci < secs.length - 1 ? secs[ci + 1].title : ""} ›</button>
              </div>
            </section>
          </div>
        </div>
      )}

      <p className="ab-source">
        Rankings: QS World University Rankings {ABROAD_100[0].qsEdition}. Course and fee
        details come from official university pages; visa and work rules change often —
        always confirm with the university and the official immigration website before
        applying.
      </p>
    </CounsellingShell>
  );
}
