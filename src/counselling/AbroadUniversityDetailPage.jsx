// PLACEMENT: src/counselling/AbroadUniversityDetailPage.jsx   (NEW FILE)
//
// Admission Abroad → one university, at
// /admission/abroad/universities/:slug. Built to the board
// (claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga#artboard-e1ccdaae93d6), read by
// clicking "View details" on MIT and Imperial College London and driving
// every tab, not by screenshotting the resting state.
//
// ── Why this exists ───────────────────────────────────────────────────
// The board gives every university its own routable page — breadcrumb,
// 4 tabs (Overview/Courses/Fees/Admission), a "Similar universities" rail
// and a country-context sidebar. The live site opened the SAME content
// (verified: every sentence below matches a field already shown there,
// word for word) in a `cf-drawer` instead — no URL, no Similar
// universities, no country sidebar. This page is that content restructured
// into the board's shape; no new data was written, only arranged.
//
// ── Everything here is a field already on the row, or boilerplate the
//    board itself repeats verbatim across universities ──────────────────
//   * Overview paragraph    = row.overview        (unchanged from Drawer)
//   * Courses intro         = row.academic         (unchanged from Drawer)
//   * Admission intro       = row.applying         (unchanged from Drawer)
//   * Fees intro, the 4 Admission cards' one-line blurbs = static copy,
//     because the board repeats the SAME sentences on MIT and Imperial —
//     these are the board's own boilerplate, not a claim about one school.
//
// ── Similar universities ────────────────────────────────────────────────
// Verified against TWO cards, not inferred from one: MIT → 5 other US
// universities by QS rank; Imperial → the other 5 UK universities by QS
// rank (UK only has 6 total, so that case alone wouldn't have distinguished
// "all others" from "top 5" — checking MIT, where the US has 10, did).
// Rule: same country, qsSort order, top 5, excluding self.
//
// ── QS tie marker ───────────────────────────────────────────────────────
// Same rule as AbroadCountryPage/AdmissionAbroadPage: counted across all
// 100 rows, not per-country. Known to under-claim ties QS holds outside our
// 100 (Manchester prints "#40" here, "=40" on the board) — the safe
// direction, not a bug to chase; see AbroadCountryPage's header comment.

import React, { useMemo, useState } from "react";
import CounsellorCta from "./CounsellorCta";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { guidePath } from "./abroadGuide";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import AdmissionHelpModal from "./AdmissionHelpModal";
import { useAbroadCompare } from "./useAbroadCompare";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import "./abx-detail.css";
import { QS_SOURCES, FEE_KINDS, COUNTRY_FACTS } from "./data/abroadBoardMeta";
import { chipAreasOf, uniSlug, countrySlug, EXTRA_FLAGS, capFirst } from "./data/abroadFacets";

const DIRECTORY = "/admission/abroad/universities";
const COUNTRIES = "/admission/abroad/countries";

const TABS = [
  ["overview", "Overview"],
  ["courses", "Courses"],
  ["fees", "Fees"],
  ["admission", "Admission"],
];

// The board's own repeated sentence, not a per-university claim.
const FEES_INTRO =
  "Postgraduate tuition from the university's official fee pages. Fees differ by " +
  "programme, fee status and year — always confirm the current amount before applying.";

// Same four cards, same one-line blurbs, on both universities the board was
// driven on — this is the board's generic admission-planning copy, not
// something to vary per school.
// Each opens its phase of the board's own guide (board admCards: 6, 7, 8, 9).
const ADMISSION_CARDS = [
  ["Eligibility & requirements", "Academic, language-test and document requirements explained.", 6],
  ["Application process", "SOPs, LORs, CVs, portfolios, deadlines and interviews.", 7],
  ["Scholarships & funding", "Scholarships, education loans and proof of funds.", 8],
  ["Student visa", "Offer acceptance, visa documents, biometrics and arrival.", 9],
];

export default function AbroadUniversityDetailPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get("tab")) ? params.get("tab") : "overview";
  const [helpOpen, setHelpOpen] = useState(false);
  const { inCompare, toggle } = useAbroadCompare();

  const row = useMemo(() => ABROAD_100.find((r) => uniSlug(r) === slug), [slug]);

  const flagOf = useMemo(() => {
    const m = new Map();
    ABROAD_COUNTRIES.forEach((c) => { if (c.flag) m.set(c.qsKey || c.name, c.flag); });
    Object.entries(EXTRA_FLAGS).forEach(([n, f]) => { if (!m.has(n)) m.set(n, f); });
    return m;
  }, []);

  const tiedRanks = useMemo(
    () => ABROAD_100.reduce((m, r) => m.set(r.qsRank, (m.get(r.qsRank) || 0) + 1), new Map()),
    []
  );

  // An unknown slug is a wrong URL, not an error worth a page — same
  // precedent as AbroadCountryPage.
  if (!row) return <Navigate to={DIRECTORY} replace />;

  const country = ABROAD_COUNTRIES.find((c) => (c.qsKey || c.name) === row.country);
  const rankOf = (r) => (r.ranked ? `${(tiedRanks.get(r.qsRank) || 0) > 1 ? "=" : "#"}${r.qsRank}` : "NR");
  const rankLabel = rankOf(row);
  const website = row.website ? row.website.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
  const flag = flagOf.get(row.country);
  // The board's three-way fee verdict (published / policy / none).
  const feeKind = FEE_KINDS[uniSlug(row)] || "policy";
  const FEE_BADGE_LABEL = { published: "Published fee", policy: "Fee policy", none: "Fee not verified" };

  // The board's similar list: same country by QS rank, then same continent.
  const bySort = (a, b) => a.qsSort - b.qsSort;
  const similar = ABROAD_100
    .filter((r) => r.country === row.country && r.id !== row.id)
    .sort(bySort)
    .concat(
      ABROAD_100.filter((r) => r.country !== row.country && r.region === row.region && r.id !== row.id).sort(bySort)
    )
    .slice(0, 5);

  const setTab = (next) => {
    const p = new URLSearchParams(params);
    if (next === "overview") p.delete("tab");
    else p.set("tab", next);
    setParams(p, { replace: true });
  };

  const cFacts = (country && COUNTRY_FACTS[countrySlug(country)]) || {};
  const countryTo = country ? `${COUNTRIES}/${countrySlug(country)}` : null;

  return (
    <CounsellingShell nav={<AbroadNav current="universities" />}>
      <div className="axd-root">
        <nav className="axd-crumb" aria-label="Breadcrumb">
          <div className="axd-crumb-in">
            <span className="axd-crumb-item">
              <Link className="axd-crumb-link" to="/admission/abroad">Admission Abroad</Link>
              <span className="axd-crumb-sep" aria-hidden="true">/</span>
            </span>
            <span className="axd-crumb-item">
              <Link className="axd-crumb-link" to={DIRECTORY}>Universities</Link>
              <span className="axd-crumb-sep" aria-hidden="true">/</span>
            </span>
            <span className="axd-crumb-item">
              <span className="axd-crumb-cur" aria-current="page">{row.name}</span>
            </span>
          </div>
        </nav>

        <main className="axd-main axd-main--col">
          <div className="axd-head">
            <span className="axd-flag" aria-hidden="true">{flag}</span>
            <div className="axd-head-tx">
              <h1 className="axd-h1">{row.name}</h1>
              <div className="axd-meta">
                <span>{[row.area, row.country].filter(Boolean).join(", ")}</span>
                <span>{row.type}</span>
                {row.website && (
                  <a href={row.website} target="_blank" rel="noopener noreferrer">
                    {website} ↗<span className="axd-sr"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>
            <div className="axd-head-side">
              <div className="axd-rank">
                <div className="axd-rank-n">{rankLabel}</div>
                <div className="axd-rank-l">QS World Rankings {row.qsEdition}</div>
              </div>
              <div className="axd-head-btns">
                <button className="axd-btn-help" onClick={() => setHelpOpen(true)}>Get admission help</button>
                <button className="axd-btn-cmp" aria-pressed={inCompare(row.id)} onClick={() => toggle(row.id)}>
                  {inCompare(row.id) ? "✓ In compare" : "+ Add to compare"}
                </button>
              </div>
            </div>
          </div>

          <AdmissionHelpModal
            open={helpOpen}
            onClose={() => setHelpOpen(false)}
            title="Get admission help"
            subtitle={`Share your details and we'll help you plan your application to ${row.name}.`}
            defaultCountry={row.country}
            universityName={row.name}
          />

          <div className="axd-tabs" role="tablist" aria-label="University sections">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                className={`axd-tab${tab === key ? " on" : ""}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="axd-body">
            <section className="axd-card">
              {tab === "overview" && (
                <>
                  <h2 className="axd-h2">About {row.name}</h2>
                  <p className="axd-p-over">{row.overview}</p>
                  <div className="axd-facts">
                    {[
                      ["Country", `${flag || ""} ${row.country}`],
                      ["State / region", row.area || "—"],
                      ["Region", row.region],
                      ["Institution type", row.type],
                      [`QS World Rankings ${row.qsEdition}`, rankLabel],
                      ["Official website", website],
                    ].map(([k, v]) => (
                      <div className="axd-fact" key={k}>
                        <div className="axd-fact-k">{k}</div>
                        <div className="axd-fact-v">{v}</div>
                      </div>
                    ))}
                  </div>
                  <p className="axd-src">
                    Ranking source:{" "}
                    <a href={QS_SOURCES[uniSlug(row)]} target="_blank" rel="noopener noreferrer">
                      QS institution profile<span className="axd-sr"> (opens in a new tab)</span>
                    </a>
                  </p>
                </>
              )}

              {tab === "courses" && (
                <>
                  <h2 className="axd-h2 axd-h2--6">Postgraduate courses</h2>
                  <p className="axd-lead">{row.academic}</p>
                  <h3 className="axd-h3">Main subject areas</h3>
                  <div className="axd-subj">
                    {row.subjects.map((s) => <div key={s} className="axd-subj-i">{capFirst(s)}</div>)}
                  </div>
                  <h3 className="axd-h3 axd-h3--20">Subject groups</h3>
                  <div className="axd-groups">
                    {chipAreasOf(row).map((a) => (
                      <Link key={a} className="axd-group" to={`${DIRECTORY}?subject=${encodeURIComponent(a)}`}>
                        {a} →
                      </Link>
                    ))}
                  </div>
                  {row.catalogue && (
                    <a className="axd-cat" href={row.catalogue} target="_blank" rel="noopener noreferrer">
                      Open the official course catalogue ↗<span className="axd-sr"> (opens in a new tab)</span>
                    </a>
                  )}
                </>
              )}

              {tab === "fees" && (
                <>
                  <h2 className="axd-h2 axd-h2--6">Tuition &amp; fees</h2>
                  <p className="axd-lead">{FEES_INTRO}</p>
                  <div className="axd-fee">
                    <div className="axd-fee-head">
                      <span className="axd-fee-ref">Fee reference · {row.feeYear || "—"}</span>
                      <span className={`axd-badge axd-badge--${feeKind}`}>{row.feeEvidence || "—"}</span>
                    </div>
                    <p className="axd-fee-text">{row.feeDetail}</p>
                  </div>
                  {feeKind === "none" && (
                    <div className="axd-notice">
                      A current tuition amount has not been verified for this university. Check the
                      official fee page below or{" "}
                      <button type="button" onClick={() => setHelpOpen(true)}>ask a counsellor</button>.
                    </div>
                  )}
                  <div className="axd-fee-btns">
                    {row.feeSource && (
                      <a className="axd-fee-src" href={row.feeSource} target="_blank" rel="noopener noreferrer">
                        Official fee source ↗<span className="axd-sr"> (opens in a new tab)</span>
                      </a>
                    )}
                    <Link className="axd-fee-fin" to={guidePath(8, 0)}>
                      Scholarships &amp; financial planning →
                    </Link>
                  </div>
                </>
              )}

              {tab === "admission" && (
                <>
                  <h2 className="axd-h2 axd-h2--6">Admission planning</h2>
                  <p className="axd-p-plan">{row.applying}</p>
                  <div className="axd-adm">
                    {ADMISSION_CARDS.map(([title, blurb, n]) => (
                      <Link key={title} className="axd-adm-c" to={guidePath(n, 0)}>
                        <b className="axd-adm-t">{title}</b>
                        <span className="axd-adm-d">{blurb}</span>
                      </Link>
                    ))}
                  </div>
                  {country && (
                    <div className="axd-country">
                      <span className="axd-country-tx">
                        <b>{flag} Studying in {row.country}?</b> Our country guide covers the education
                        system, costs, visas, work rights and life after graduation.
                      </span>
                      <Link className="axd-country-btn" to={countryTo}>Read the {row.country} guide →</Link>
                    </div>
                  )}
                </>
              )}
            </section>

            <aside className="axd-side">
              <div className="axd-s-cta">
                <h2>Need help applying here?</h2>
                <p>A ShikshaCom counsellor can review your profile, documents, tests and visa timeline.</p>
                <CounsellorCta as="link" className="axd-s-btn" title="Talk to a study abroad counsellor" domain="abroad" defaultCountry={row.country}>Talk to counsellor</CounsellorCta>
              </div>

              {country && (
                <div className="axd-s-card">
                  <h2>{flag} {row.country} at a glance</h2>
                  <dl className="axd-dl">
                    {[["Intakes", country.intakes], ["Student visa", cFacts.visa || country.visa], ["Work while studying", cFacts.work || country.work]]
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt className="axd-dt">{k}</dt>
                          <dd className="axd-dd">{v}</dd>
                        </div>
                      ))}
                  </dl>
                  <Link className="axd-full" to={countryTo}>Full country guide →</Link>
                </div>
              )}

              <div className="axd-s-card">
                <h2>Similar universities</h2>
                <div className="axd-sim">
                  {similar.map((r) => (
                    <Link key={r.id} className="axd-sim-i" to={`${DIRECTORY}/${uniSlug(r)}`}>
                      <span className="axd-sim-f" aria-hidden="true">{flagOf.get(r.country)}</span>
                      <span className="axd-sim-b">
                        <span className="axd-sim-n">{r.name}</span>
                        <span className="axd-sim-q">QS {rankOf(r)} · {r.country}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </main>

        <footer className="axd-foot">
          <span>
            Rankings: QS World University Rankings {row.qsEdition}. Course and fee details come from official
            university pages; visa and work rules change often — always confirm with the university and
            official immigration website before applying.
          </span>
          <span className="axd-foot-c">© 2026 ShikshaCom · Empowerment Through Education</span>
        </footer>
      </div>
    </CounsellingShell>
  );
}
