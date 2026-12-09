// PLACEMENT: src/counselling/AbroadUniversitiesPage.jsx
//
// Admission Abroad → Universities, at /admission/abroad/universities.
//
// Rebuilt 2026-11-18 to the board
// (claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga#artboard-e1ccdaae93d6), read by
// DRIVING it rather than screenshotting it. The previous version was a
// facet-tab grid over flat rows; the board is a two-column directory with a
// filter sidebar, a results toolbar and two card densities.
//
// ── What the board actually specifies, with the evidence ─────────────
//   * H1 is FACET-AWARE. Unfiltered it reads "Top universities abroad";
//     with a subject area, "Sciences & Mathematics universities abroad";
//     with a country, "Universities in United States". All three observed.
//   * The sub-line names the SORT, not a constant: "In QS World University
//     Rankings 2027 order" became "Sorted by country" when the sort changed.
//   * Sort has exactly three options — QS 2027 rank, Name A–Z, Country A–Z
//     (cycled with the keyboard; the select stops at the third).
//   * Sidebar counts are GLOBAL totals, not counts within the current
//     filter: picking United States left Europe at 41.
//   * The quick country chips are the country filter, not a separate one —
//     ticking United States lit the "USA" chip.
//
// ── Inferred, flagged as such ────────────────────────────────────────
// The board was never observed with a REGION or FUNDING filter alone, so
// those two H1 forms follow the country and subject patterns respectively.
// Everything else above was seen.
//
// ── 2026-12-10: restyled to the board exactly (abx-list.css, axl- classes; the
// old abd-* rules are no longer used). Directory now paginates 10 per page
// like the board (?page=), quick pills REPLACE the country filter like the
// board's, and the tie "=" / fee badge follow the board (abroadListHelpers).
//
// ── Honesty rules this screen keeps (see data/abroad100.js) ──────────
//   * A fee is shown WITH its evidence label, verbatim; the chip is driven
//     by feeEvidence, never by "does this contain a digit".
//   * Fee periods are never annualised or compared.
//   * qsRank renders as given: "NR" stays "NR", "1001-1200" stays a range.
//     Sorting uses qsSort so neither masquerades as a position.

import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import AdmissionHelpModal from "./AdmissionHelpModal";
import { useAbroadCompare } from "./useAbroadCompare";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import { SUBJECT_AREAS, EXTRA_FLAGS, fundingOf, uniSlug } from "./data/abroadFacets";
import { csv } from "./abroadShared";
import { boardFeeKind, FEE_BADGE, groupsOf, qsLabel } from "./abroadListHelpers";
import "./abx-list.css";

// The board's row of shortcuts, in its order. Each is a COUNTRY filter —
// the label is the board's short form, the value is the dataset's name.
const QUICK = [
  ["USA", "United States"],
  ["UK", "United Kingdom"],
  ["Canada", "Canada"],
  ["Australia", "Australia"],
  ["Germany", "Germany"],
  ["Singapore", "Singapore"],
  ["Ireland", "Ireland"],
  ["France", "France"],
];

const SORTS = [
  ["qs", "QS 2027 rank", "In QS World University Rankings 2027 order"],
  ["name", "Name A–Z", "Sorted A–Z"],
  ["country", "Country A–Z", "Sorted by country"],
];

// Geographic, matching the Home screen's region rail rather than count order.
const REGION_ORDER = ["North America", "Europe", "Asia", "Oceania", "Middle East", "Africa", "Latin America"];

const TOP_N = 50;
const PAGE_SIZE = 10;

const SELF = "/admission/abroad/universities";

// Module-level (a component declared inside render is remounted every render).
function Chk({ on, label, count, onChange }) {
  return (
    <label className="axl-opt">
      <input type="checkbox" checked={on} onChange={onChange} />
      <span className="axl-opt-t">{label}</span>
      {count != null && <span className="axl-opt-n">{count}</span>}
    </label>
  );
}

// The board's page window: first, last, current ±1, and the first/last three
// when near an end; a gap marker between non-adjacent numbers.
function pageWindow(pg, pages) {
  const win = new Set([1, pages, pg - 1, pg, pg + 1].filter((x) => x >= 1 && x <= pages));
  if (pg <= 3) [2, 3, 4].forEach((x) => x <= pages && win.add(x));
  if (pg >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((x) => x >= 1 && win.add(x));
  const nums = [...win].sort((a, b) => a - b);
  const items = [];
  nums.forEach((x, i) => {
    if (i && x - nums[i - 1] > 1) items.push({ gap: true, key: `g${x}` });
    items.push({ page: x, key: `p${x}` });
  });
  return items;
}

export default function AbroadUniversitiesPage() {
  const [params, setParams] = useSearchParams();
  const [countryQuery, setCountryQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  // The compare tray is cross-page (the board's own bar survives a visit to
  // a university's own page and back), so it lives in AbroadCompareContext,
  // mounted once in AdmissionAbroadRoute — not local state re-created every
  // time this screen mounts.
  const { inCompare, toggle: toggleCompare } = useAbroadCompare();
  const [helpRow, setHelpRow] = useState(null);

  const q = params.get("q") || "";
  const sort = params.get("sort") || "qs";
  const view = params.get("view") === "compact" ? "compact" : "detailed";
  const feeOnly = params.get("fee") === "published";
  const topOnly = params.get("top") === String(TOP_N);
  const pageParam = parseInt(params.get("page") || "1", 10) || 1;

  const countries = useMemo(() => csv(params.get("country")), [params]);
  const regions = useMemo(() => csv(params.get("region")), [params]);
  const subjects = useMemo(() => csv(params.get("subject")), [params]);
  const funding = useMemo(() => csv(params.get("funding")), [params]);

  // Any change other than paging itself returns to page 1, as the board does.
  const patch = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && (Array.isArray(value) ? value.length : true)) {
      next.set(key, Array.isArray(value) ? value.join(",") : value);
    } else next.delete(key);
    if (key !== "page" && key !== "view") next.delete("page");
    setParams(next, { replace: true });
  };
  const listFor = (key) =>
    key === "country" ? countries : key === "region" ? regions : key === "funding" ? funding : subjects;
  const toggle = (key, value) => {
    const list = listFor(key);
    patch(key, list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const edition = ABROAD_100[0].qsEdition;

  const flagOf = useMemo(() => {
    const m = new Map();
    ABROAD_COUNTRIES.forEach((c) => { if (c.flag) m.set(c.qsKey || c.name, c.flag); });
    Object.entries(EXTRA_FLAGS).forEach(([n, f]) => { if (!m.has(n)) m.set(n, f); });
    return m;
  }, []);

  // GLOBAL counts — the board keeps these fixed as filters are applied, so a
  // facet never reads "0" and becomes unpickable once you've narrowed.
  const counts = useMemo(() => {
    const tally = (fn) => {
      const m = new Map();
      ABROAD_100.forEach((r) => fn(r).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
      return m;
    };
    return {
      region: tally((r) => [r.region]),
      country: tally((r) => [r.country]),
      subject: tally(groupsOf),
      funding: tally((r) => [fundingOf(r)]),
    };
  }, []);

  const regionList = useMemo(() => {
    const have = [...counts.region.keys()];
    return [...REGION_ORDER.filter((r) => have.includes(r)), ...have.filter((r) => !REGION_ORDER.includes(r))];
  }, [counts]);

  const countryList = useMemo(() => {
    const all = [...counts.country.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const needle = countryQuery.trim().toLowerCase();
    return needle ? all.filter(([n]) => n.toLowerCase().includes(needle)) : all;
  }, [counts, countryQuery]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = ABROAD_100.filter((r) => {
      if (countries.length && !countries.includes(r.country)) return false;
      if (regions.length && !regions.includes(r.region)) return false;
      // A ?subject= token may be either vocabulary: the browse cards send a
      // subject AREA, but ?subject=engineering was a live shareable link
      // before the areas existed and still has to resolve.
      if (subjects.length) {
        const areas = groupsOf(r);
        if (!subjects.some((s) => areas.includes(s) || r.subjects.includes(s))) return false;
      }
      if (funding.length && !funding.includes(fundingOf(r))) return false;
      if (feeOnly && boardFeeKind(r) !== "published") return false;
      if (topOnly && !(r.qsSort <= TOP_N)) return false;
      if (!needle) return true;
      // The board's search haystack: name, country, state, region, type,
      // subjects and subject areas.
      return [r.name, r.country, r.area, r.region, r.type, r.subjects.join(" "), groupsOf(r).join(" ")]
        .join(" ").toLowerCase().includes(needle);
    });
    // qsSort, never qsRank: "NR" and "1001-1200" are not numbers.
    if (sort === "name") return out.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "country") return out.sort((a, b) => a.country.localeCompare(b.country) || a.qsSort - b.qsSort);
    // NO name tiebreak. Array.prototype.sort is stable, so equal qsSort keeps
    // dataset order — which is the order the board prints: Stanford above
    // Imperial at =2. Adding a tiebreak reverses that pair, and the Home
    // screen's five-row preview already relies on the same rule.
    return out.sort((a, b) => a.qsSort - b.qsSort);
  }, [q, countries, regions, subjects, funding, feeOnly, topOnly, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pg = Math.min(Math.max(1, pageParam), pages);
  const pageRows = rows.slice((pg - 1) * PAGE_SIZE, pg * PAGE_SIZE);
  const goPage = (p) => {
    patch("page", p > 1 ? String(p) : "");
    try { window.scrollTo(0, 0); } catch { /* non-browser */ }
  };

  // Facet chips, in the board's order: region, country, subject, funding —
  // then the two toggles.
  const active = useMemo(() => [
    ...regions.map((v) => ["region", v, v]),
    ...countries.map((v) => ["country", v, v]),
    ...subjects.map((v) => ["subject", v, v]),
    ...funding.map((v) => ["funding", v, v]),
  ], [regions, countries, subjects, funding]);
  const chips = [
    ...active.map(([key, value, label]) => ({ key: `${key}:${value}`, label, aria: `Remove filter ${label}`, remove: () => toggle(key, value) })),
    ...(feeOnly ? [{ key: "fee", label: "Published fee", aria: "Remove published fee filter", remove: () => patch("fee", "") }] : []),
    ...(topOnly ? [{ key: "top", label: "QS top 50", aria: "Remove QS top 50 filter", remove: () => patch("top", "") }] : []),
  ];

  // "Top universities abroad" unless exactly ONE facet is active — with two
  // filters there is no honest single noun for the page, so it falls back.
  const heading = useMemo(() => {
    // Board: a lone QS-top-50 toggle or a lone search term retitles the page.
    if (!active.length && topOnly) return "QS top 50 universities abroad";
    if (!active.length && q.trim()) return `Results for “${q.trim()}”`;
    if (active.length !== 1) return "Top universities abroad";
    const [key, value] = active[0];
    if (key === "country" || key === "region") return `Universities in ${value}`;
    return `${value} universities abroad`;
  }, [active, topOnly, q]);

  const sortNote = (SORTS.find(([k]) => k === sort) || SORTS[0])[2];
  const clearAll = () => {
    const next = new URLSearchParams();
    if (view === "compact") next.set("view", "compact");
    if (sort !== "qs") next.set("sort", sort);
    setParams(next, { replace: true });
    setCountryQuery("");
  };


  const quickOn = (value) => (value ? countries.length === 1 && countries[0] === value : countries.length === 0);

  return (
    <CounsellingShell nav={<AbroadNav current="universities" />}>
      <div className="axl-page">
        <nav className="axl-crumbbar" aria-label="Breadcrumb">
          <div className="axl-crumb">
            <span className="axl-crumb-i">
              <Link className="axl-crumb-link" to="/admission/abroad">Admission Abroad</Link>
              <span className="axl-crumb-sep" aria-hidden="true">/</span>
            </span>
            <span className="axl-crumb-i">
              <span className="axl-crumb-cur" aria-current="page">Universities</span>
            </span>
          </div>
        </nav>

        <div className="axl-hero">
          <div className="axl-hero-in">
            <h1 className="axl-h1">{heading}</h1>
            <p className="axl-hero-sub">
              {rows.length} {rows.length === 1 ? "university" : "universities"} · {sortNote}
            </p>
          </div>
        </div>

        <main className="axl-main">
          <button className="axl-filterbtn" aria-expanded={filtersOpen ? "true" : "false"}
                  onClick={() => setFiltersOpen((o) => !o)}>
            {(filtersOpen ? "Hide filters" : "Show filters") + (chips.length ? ` (${chips.length})` : "")}
          </button>
          <div className="axl-cols">
            <aside className="axl-aside" data-open={filtersOpen ? "true" : "false"} aria-label="Filters">
              <div className="axl-aside-head">
                <h2 className="axl-aside-h">Filters</h2>
                <button className="axl-clear-s" onClick={clearAll}>Clear all</button>
              </div>

              <fieldset className="axl-fs">
                <legend className="axl-lg">Region</legend>
                <div className="axl-opts">
                  {regionList.map((r) => (
                    <Chk key={r} on={regions.includes(r)} label={r} count={counts.region.get(r)}
                         onChange={() => toggle("region", r)} />
                  ))}
                </div>
              </fieldset>

              <fieldset className="axl-fs">
                <legend className="axl-lg">Country</legend>
                <label htmlFor="axl-cq" className="axl-sr">Find a country</label>
                <input id="axl-cq" className="axl-find" placeholder="Find a country"
                       value={countryQuery} onChange={(e) => setCountryQuery(e.target.value)} />
                <div className="axl-opts axl-opts-c">
                  {countryList.map(([n, c]) => (
                    <Chk key={n} on={countries.includes(n)} label={n} count={c}
                         onChange={() => toggle("country", n)} />
                  ))}
                </div>
              </fieldset>

              <fieldset className="axl-fs">
                <legend className="axl-lg">Subject area</legend>
                <div className="axl-opts axl-opts-g">
                  {SUBJECT_AREAS.map((s) => (
                    <Chk key={s} on={subjects.includes(s)} label={s} count={counts.subject.get(s)}
                         onChange={() => toggle("subject", s)} />
                  ))}
                </div>
              </fieldset>

              <fieldset className="axl-fs">
                <legend className="axl-lg">Funding</legend>
                <div className="axl-opts">
                  {["Public", "Private"].map((f) => (
                    <Chk key={f} on={funding.includes(f)} label={f} count={counts.funding.get(f)}
                         onChange={() => toggle("funding", f)} />
                  ))}
                </div>
              </fieldset>

              <label className="axl-opt-b axl-opt-b-first">
                <input type="checkbox" checked={feeOnly} onChange={() => patch("fee", feeOnly ? "" : "published")} />
                Published fee available
              </label>
              <label className="axl-opt-b">
                <input type="checkbox" checked={topOnly} onChange={() => patch("top", topOnly ? "" : String(TOP_N))} />
                {`QS top ${TOP_N} only`}
              </label>
            </aside>

            <div className="axl-res">
              <div className="axl-bar">
                <div className="axl-search">
                  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none"
                       stroke="rgba(20,32,26,.6)" strokeWidth="2.2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
                  </svg>
                  <label htmlFor="axl-q2" className="axl-sr">Search within results</label>
                  <input id="axl-q2" placeholder="Search within results" value={q}
                         onChange={(e) => patch("q", e.target.value)} />
                </div>
                <label className="axl-sort">Sort
                  <select value={sort} onChange={(e) => patch("sort", e.target.value === "qs" ? "" : e.target.value)}>
                    {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                  </select>
                </label>
                <div className="axl-view" role="group" aria-label="Result view">
                  <button aria-pressed={view === "detailed" ? "true" : "false"} onClick={() => patch("view", "")}>Detailed</button>
                  <button aria-pressed={view === "compact" ? "true" : "false"} onClick={() => patch("view", "compact")}>Compact</button>
                </div>
              </div>

              <div className="axl-pills" role="group" aria-label="Quick destination filter">
                <button className="axl-pill" aria-pressed={quickOn(null) ? "true" : "false"}
                        onClick={() => patch("country", "")}>All</button>
                {QUICK.map(([label, value]) => {
                  const on = quickOn(value);
                  return (
                    <button key={value} className="axl-pill" aria-pressed={on ? "true" : "false"}
                            onClick={() => patch("country", on ? "" : value)}>{label}</button>
                  );
                })}
              </div>

              {chips.length > 0 && (
                <div className="axl-chips">
                  {chips.map((c) => (
                    <button key={c.key} className="axl-chip" aria-label={c.aria} onClick={c.remove}>
                      {c.label} <span aria-hidden="true">✕</span>
                    </button>
                  ))}
                  <button className="axl-clear" onClick={clearAll}>Clear all</button>
                </div>
              )}

              {view === "compact" && rows.length > 0 && (
                <div className="axl-rows">
                  {pageRows.map((r) => {
                    const fk = boardFeeKind(r);
                    return (
                      <div key={r.id} className="axl-row">
                        <span className="axl-row-qs">{qsLabel(r)}</span>
                        <div className="axl-row-tx">
                          <Link className="axl-row-name" to={`${SELF}/${uniSlug(r)}`}>{r.name}</Link>
                          <div className="axl-row-sub">{flagOf.get(r.country)} {[r.area, r.country].filter(Boolean).join(", ")} · {r.type}</div>
                        </div>
                        <span className={`axl-fee axl-fee-${fk}`}>{FEE_BADGE[fk]}</span>
                        <label className="axl-cmp">
                          <input type="checkbox" checked={inCompare(r.id)} onChange={() => toggleCompare(r.id)} />Compare
                        </label>
                        <Link className="axl-vbtn" to={`${SELF}/${uniSlug(r)}`} aria-label={`View details for ${r.name}`}>View</Link>
                      </div>
                    );
                  })}
                </div>
              )}

              {view === "detailed" && pageRows.map((r) => {
                const fk = boardFeeKind(r);
                return (
                  <article key={r.id} className="axl-card">
                    <span aria-hidden="true" className="axl-flag">{flagOf.get(r.country)}</span>
                    <div className="axl-body">
                      <div className="axl-badges">
                        <span className="axl-qs">QS {qsLabel(r)}</span>
                        <span className="axl-cont">{r.region}</span>
                        <span className={`axl-fee axl-fee-${fk}`}>{FEE_BADGE[fk]}</span>
                      </div>
                      <h2 className="axl-name">
                        <Link className="axl-name-b" to={`${SELF}/${uniSlug(r)}`}>{r.name}</Link>
                      </h2>
                      <div className="axl-loc">
                        {[r.area, r.country].filter(Boolean).join(", ")}
                        {r.website && (
                          <>
                            {" · "}
                            <a href={r.website} target="_blank" rel="noopener noreferrer">
                              {r.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                              <span className="axl-sr"> (opens in a new tab)</span>
                            </a>
                          </>
                        )}
                      </div>
                      <div className="axl-tags">
                        {groupsOf(r).slice(0, 4).map((a) => (
                          <span key={a} className="axl-tag">{a}</span>
                        ))}
                      </div>
                      <div className="axl-foot">
                        <span>{r.type}</span>
                        <span><b>Fee year:</b> {r.feeYear || "—"}</span>
                      </div>
                    </div>
                    <div className="axl-side">
                      <button className="axl-help" onClick={() => setHelpRow(r)}>Get admission help</button>
                      <Link className="axl-details" to={`${SELF}/${uniSlug(r)}`}>View details</Link>
                      <label className="axl-addcmp">
                        <input type="checkbox" checked={inCompare(r.id)} onChange={() => toggleCompare(r.id)} />
                        Add to compare
                      </label>
                    </div>
                  </article>
                );
              })}

              {rows.length === 0 && (
                <div className="axl-empty">
                  No universities match these filters.{" "}
                  <button onClick={clearAll}>Clear filters</button>
                </div>
              )}

              {pages > 1 && (
                <nav className="axl-pager" aria-label="Results pages">
                  <div className="axl-pager-row">
                    <button className="axl-pg axl-pg-step" disabled={pg <= 1} aria-label="Previous page"
                            onClick={() => goPage(pg - 1)}>‹ Prev</button>
                    {pageWindow(pg, pages).map((it) => it.gap ? (
                      <span key={it.key} className="axl-gap" aria-hidden="true">…</span>
                    ) : (
                      <button key={it.key} className="axl-pg" aria-label={`Page ${it.page}`}
                              aria-current={it.page === pg ? "page" : "false"}
                              onClick={() => goPage(it.page)}>{it.page}</button>
                    ))}
                    <button className="axl-pg axl-pg-step" disabled={pg >= pages} aria-label="Next page"
                            onClick={() => goPage(pg + 1)}>Next ›</button>
                  </div>
                  <div className="axl-pager-info" role="status">
                    {`Showing ${(pg - 1) * PAGE_SIZE + 1}–${Math.min(pg * PAGE_SIZE, rows.length)} of ${rows.length} · Page ${pg} of ${pages}`}
                  </div>
                </nav>
              )}

              {/* Provenance belongs on the page, not in a footnote nobody reads. */}
              <p className="axl-source">
                Source: QS World University Rankings {edition} and official university pages. Tuition is
                shown with its evidence label and is not verified for every programme — always confirm
                current details before applying.
              </p>
            </div>
          </div>
        </main>
      </div>

      <AdmissionHelpModal
        open={!!helpRow}
        onClose={() => setHelpRow(null)}
        title="Get admission help"
        subtitle={helpRow ? `Share your details and we'll help you plan your application to ${helpRow.name}.` : ""}
        defaultCountry={helpRow?.country || ""}
        universityName={helpRow?.name}
      />
    </CounsellingShell>
  );
}
