// /admission/india/all — the LIST screen of the "Admission in India v2"
// board, rebuilt to the board's markup and values over its own dataset.
//
// Every filter lives in the URL so links from the home screen, the navbar
// search (?q=) and older deep links (?state= / ?stream= / ?exam= / ?type=)
// land pre-filtered. Multi-select facets repeat their key
// (?stream=Law&stream=Medical) because stream names contain commas
// ("Arts, Science & Commerce").
//
// Filtering, ordering, titles, chips and pagination are the board's own
// rules (renderVals in the board script), not re-derived.

import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AibLayout, { Mono } from "./admissionIndia/AibLayout";
import { useAib } from "./admissionIndia/aibContext";
import {
  LIST_LABEL, NIRF_LISTS, PAGE_SIZE, PLURAL, QUICK_PILLS, bestOf, detailPath, feeLine, listLabel, locOf, rnum,
} from "./admissionIndia/model";

function useListState() {
  const [params, setParams] = useSearchParams();
  const s = {
    q: params.get("q") || "",
    fs: params.getAll("stream"), fx: params.getAll("exam"), fst: params.getAll("state"), ft: params.getAll("type"),
    fl: params.get("list") || "",
    sort: ["name", "state"].includes(params.get("sort")) ? params.get("sort") : "rank",
    pg: Math.max(1, parseInt(params.get("page"), 10) || 1),
    compact: params.get("view") === "compact",
    ranked: params.get("ranked") === "1", feesOnly: params.get("fees") === "1", coursesOnly: params.get("courses") === "1",
  };
  // One writer for every control. `resetPage` mirrors the board's pg:1 on
  // any filter change; `replace` keeps typing in the search box out of history.
  const update = (patch, { resetPage = true, replace = false } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
      next.delete(k);
      [].concat(v).forEach((x) => { if (x !== "" && x !== null && x !== undefined && x !== false) next.append(k, x === true ? "1" : x); });
    });
    if (resetPage) next.delete("page");
    setParams(next, { replace });
  };
  return [s, update];
}

function FacetFieldset({ legend, opts, selected, onToggle, short = false, children }) {
  return (
    <fieldset className="aib-fs">
      <legend>{legend}</legend>
      {children}
      <div className={`aib-fs-list${short ? " short" : ""}`}>
        {opts.map(([label, count]) => (
          <label key={label} className="aib-fopt">
            <input type="checkbox" checked={selected.includes(label)} onChange={() => onToggle(label)} />
            <span className="aib-fopt-l">{label}</span><span className="aib-fopt-c">{count}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function List() {
  const { data, cmp, cmpToggle, openLead } = useAib();
  const navigate = useNavigate();
  const { all, streams, states, types, exams } = data;
  const [s, update] = useListState();
  const [stQ, setStQ] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const tog = (key, list, v) => update({ [key]: list.includes(v) ? list.filter((x) => x !== v) : [...list, v] });

  const res = useMemo(() => {
    const q = s.q.trim().toLowerCase();
    let out = all.filter((r) => (!q || [r.name, r.city, r.state, r.type, (r.programmes || []).join(" "), (r.examKeys || []).join(" "), (r.streams || []).join(" ")].join(" ").toLowerCase().includes(q))
      && (!s.fs.length || (r.streams || []).some((x) => s.fs.includes(x)))
      && (!s.fst.length || s.fst.includes(r.state))
      && (!s.ft.length || s.ft.includes(r.type))
      && (!s.fx.length || (r.examKeys || []).some((x) => s.fx.includes(x)))
      && (!s.ranked || bestOf(r))
      && (!s.fl || (r.nirf && r.nirf[s.fl]))
      && (!s.feesOnly || r.feeKind !== "none")
      && (!s.coursesOnly || r.courseStatus === "verified"));
    if (s.fl && s.sort === "rank") out = [...out].sort((a, b) => rnum(a.nirf[s.fl]) - rnum(b.nirf[s.fl]) || a.name.localeCompare(b.name));
    if (s.sort === "name") out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    if (s.sort === "state") out = [...out].sort((a, b) => a.state.localeCompare(b.state) || (a.pos || 9999) - (b.pos || 9999));
    return out;
  }, [all, s.q, s.fs, s.fst, s.ft, s.fx, s.ranked, s.fl, s.feesOnly, s.coursesOnly, s.sort]);

  const pages = Math.max(1, Math.ceil(res.length / PAGE_SIZE));
  const pg = Math.min(s.pg, pages);
  const goPage = (p) => { update({ page: p > 1 ? String(p) : "" }, { resetPage: false }); window.scrollTo(0, 0); };
  const pageItems = useMemo(() => {
    const win = new Set([1, pages, pg - 1, pg, pg + 1].filter((x) => x >= 1 && x <= pages));
    if (pg <= 3) [2, 3, 4].forEach((x) => x <= pages && win.add(x));
    if (pg >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((x) => x >= 1 && win.add(x));
    const nums = [...win].sort((a, b) => a - b);
    const items = [];
    nums.forEach((x, i) => { if (i && x - nums[i - 1] > 1) items.push({ gap: true, key: `g${x}` }); items.push({ n: x, key: `p${x}` }); });
    return items;
  }, [pages, pg]);

  const nF = [s.fs, s.fst, s.ft, s.fx].filter((x) => x.length).length;
  const listTitle = (s.ft.length === 1 && s.fst.length === 1 && nF === 2) ? `${PLURAL[s.ft[0]] || s.ft[0]} in ${s.fst[0]}`
    : (s.fs.length === 1 && s.fst.length === 1 && nF === 2) ? `${s.fs[0]} institutions in ${s.fst[0]}`
      : (s.q.trim() && !nF && !s.fl) ? `Results for “${s.q.trim()}”`
        : (s.fl && !nF) ? `NIRF ${(NIRF_LISTS.find((x) => x[0] === s.fl) || [0, s.fl])[1]} 2025 ranking`
          : (s.fx.length === 1 && !s.fs.length && !s.fst.length) ? `Institutions admitting through ${s.fx[0]}`
            : (s.ft.length === 1 && !s.fs.length && !s.fst.length) ? `${PLURAL[s.ft[0]] || s.ft[0]} in India`
              : (s.fs.length === 1 && !s.fst.length) ? `${s.fs[0]} institutions in India`
                : (s.fst.length === 1 && !s.fs.length) ? `Institutions in ${s.fst[0]}`
                  : "NIRF-ranked institutions in India";
  const resultLabel = `${res.length.toLocaleString("en-IN")}${res.length === 1 ? " institution" : " institutions"}`;
  const sortNote = s.sort === "rank" ? (s.fl ? `In NIRF ${listLabel(s.fl)} 2025 rank order` : "In NIRF order (Overall 1–200, then course-list ranks)") : s.sort === "name" ? "Sorted A–Z" : "Sorted by state";

  const chip = (key, list, v) => ({ key: `${key}:${v}`, label: v, aria: `Remove filter ${v}`, remove: () => tog(key, list, v) });
  const chips = [
    ...s.fs.map((v) => chip("stream", s.fs, v)), ...s.fx.map((v) => chip("exam", s.fx, v)),
    ...s.fst.map((v) => chip("state", s.fst, v)), ...s.ft.map((v) => chip("type", s.ft, v)),
    ...(s.fl ? [{ key: "fl", label: `NIRF ${LIST_LABEL[s.fl] || s.fl}`, aria: "Remove NIRF list filter", remove: () => update({ list: "" }) }] : []),
    ...(s.feesOnly ? [{ key: "fees", label: "Fee details", aria: "Remove fee details filter", remove: () => update({ fees: false }) }] : []),
    ...(s.coursesOnly ? [{ key: "courses", label: "Courses verified", aria: "Remove courses verified filter", remove: () => update({ courses: false }) }] : []),
    ...(s.ranked ? [{ key: "ranked", label: "NIRF-ranked only", aria: "Remove filter NIRF-ranked only", remove: () => update({ ranked: false }) }] : []),
  ];
  const clearAll = () => update({ q: "", stream: [], exam: [], state: [], type: [], list: "", fees: false, courses: false, ranked: false });

  const card = (r) => {
    const b = s.fl && r.nirf && r.nirf[s.fl] ? { list: listLabel(s.fl), rank: r.nirf[s.fl] } : bestOf(r);
    return {
      r,
      loc: locOf(r),
      rankChips: (r.nirfOrder || []).slice(0, 3).map(([k, v]) => ({ list: listLabel(k), rank: v })),
      compactRank: b ? `${b.list} ${b.rank}` : "Not ranked",
      examLine: (r.examKeys || []).slice(0, 4).join(", ") || "See institution notice",
      examShort: (r.examKeys || []).slice(0, 2).join(", ") || "—",
      cmpOn: cmp.includes(r.pos),
    };
  };
  const shown = res.slice((pg - 1) * PAGE_SIZE, pg * PAGE_SIZE).map(card);
  const view = (r) => navigate(detailPath(r));

  return (
    <>
      <div className="aib-listhead">
        <div className="aib-listhead-in">
          <h1>{listTitle}</h1>
          <p>{resultLabel} · {sortNote}</p>
        </div>
      </div>
      <main className="aib-main">
        <button type="button" className="aib-filter-btn" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((x) => !x)}>
          {(filtersOpen ? "Hide filters" : "Show filters") + (chips.length ? ` (${chips.length})` : "")}
        </button>
        <div className="aib-list-cols">
          <aside className="aib-aside" data-open={filtersOpen ? "true" : "false"} aria-label="Filters">
            <div className="aib-aside-head">
              <h2>Filters</h2>
              <button type="button" className="aib-linkbtn" onClick={clearAll}>Clear all</button>
            </div>
            <FacetFieldset legend="Stream" opts={streams} selected={s.fs} onToggle={(v) => tog("stream", s.fs, v)} />
            <FacetFieldset legend="Entrance exam" opts={exams} selected={s.fx} onToggle={(v) => tog("exam", s.fx, v)} />
            <FacetFieldset legend="State / UT" short selected={s.fst} onToggle={(v) => tog("state", s.fst, v)}
              opts={states.filter(([label]) => !stQ || label.toLowerCase().includes(stQ.toLowerCase()))}>
              <label htmlFor="adm-stq" className="sr-only">Find a state</label>
              <input id="adm-stq" className="aib-stq" placeholder="Find a state" value={stQ} onChange={(e) => setStQ(e.target.value)} />
            </FacetFieldset>
            <FacetFieldset legend="Institution type" opts={types} selected={s.ft} onToggle={(v) => tog("type", s.ft, v)} />
            <label className="aib-check first">
              <input type="checkbox" checked={s.ranked} onChange={() => update({ ranked: !s.ranked })} />
              Only NIRF 2025-ranked
            </label>
            <label className="aib-check">
              <input type="checkbox" checked={s.feesOnly} onChange={() => update({ fees: !s.feesOnly })} />
              Fee details available
            </label>
            <label className="aib-check">
              <input type="checkbox" checked={s.coursesOnly} onChange={() => update({ courses: !s.coursesOnly })} />
              Courses verified (✓)
            </label>
            <button type="button" className="aib-apply" onClick={() => { setFiltersOpen(false); window.scrollTo(0, 0); }}>Show {resultLabel}</button>
          </aside>

          <div className="aib-results">
            <div className="aib-toolbar">
              <form className="aib-tb-search" role="search" onSubmit={(e) => e.preventDefault()}>
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(20,32,26,.6)" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <label htmlFor="adm-q2" className="sr-only">Search within results</label>
                <input id="adm-q2" placeholder="Search within results" value={s.q}
                  onChange={(e) => update({ q: e.target.value }, { replace: true })} />
              </form>
              <label className="aib-tb-label">NIRF list
                <select value={s.fl} onChange={(e) => update({ list: e.target.value })}>
                  <option value="">All lists</option>
                  {NIRF_LISTS.map(([k, label]) => <option key={k} value={k}>{`${label} (${all.filter((r) => r.nirf && r.nirf[k]).length})`}</option>)}
                </select>
              </label>
              <label className="aib-tb-label">Sort
                <select value={s.sort} onChange={(e) => update({ sort: e.target.value === "rank" ? "" : e.target.value })}>
                  <option value="rank">NIRF order (directory)</option>
                  <option value="name">Name A–Z</option>
                  <option value="state">State A–Z</option>
                </select>
              </label>
              <div role="group" aria-label="Result view" className="aib-viewtog">
                <button type="button" aria-pressed={!s.compact} className={s.compact ? "" : "on"} onClick={() => update({ view: "" }, { resetPage: false })}>Detailed</button>
                <button type="button" aria-pressed={s.compact} className={s.compact ? "on" : ""} onClick={() => update({ view: "compact" }, { resetPage: false })}>Compact</button>
              </div>
            </div>

            <div className="aib-qpills" role="group" aria-label="Quick stream filter">
              {QUICK_PILLS.map(([label, k]) => {
                const on = k ? (s.fs.length === 1 && s.fs[0] === k) : !s.fs.length;
                return (
                  <button key={label} type="button" aria-pressed={on} className={`aib-qpill${on ? " on" : ""}`}
                    onClick={() => update({ stream: k ? (on ? [] : [k]) : [] })}>{label}</button>
                );
              })}
            </div>

            {chips.length > 0 && (
              <div className="aib-chips">
                {chips.map((c) => (
                  <button key={c.key} type="button" className="aib-chip" aria-label={c.aria} onClick={c.remove}>{c.label} <span aria-hidden="true">✕</span></button>
                ))}
                <button type="button" className="aib-chips-clear" onClick={clearAll}>Clear all</button>
              </div>
            )}

            {s.compact ? (
              shown.length > 0 && (
                <div className="aib-compact">
                  {shown.map((c) => (
                    <div key={c.r.pos} className="aib-crow">
                      <span className="aib-crow-pos">#{c.r.pos}</span>
                      <div className="aib-crow-main">
                        <button type="button" className="aib-cname" onClick={() => view(c.r)}>{c.r.name}</button>
                        <div className="aib-crow-sub">{c.loc} · {c.r.type}</div>
                      </div>
                      <span className="aib-crow-rank">{c.compactRank}</span>
                      <span className="aib-crow-exam">{c.examShort}</span>
                      <label className="aib-check-sm"><input type="checkbox" checked={c.cmpOn} onChange={() => cmpToggle(c.r.pos)} />Compare</label>
                      <button type="button" className="aib-crow-view" aria-label={`View details for ${c.r.name}`} onClick={() => view(c.r)}>View</button>
                    </div>
                  ))}
                </div>
              )
            ) : (
              shown.map((c) => (
                <article key={c.r.pos} className="aib-card">
                  <Mono r={c.r} size={56} />
                  <div className="aib-card-body">
                    <div className="aib-badges">
                      <span className="aib-b-pos">#{c.r.pos}</span>
                      {c.rankChips.map((rc) => <span key={rc.list} className="aib-b-rank">{rc.list} <b>{rc.rank}</b></span>)}
                      {c.r.courseStatus === "verified" && <span className="aib-b-ver">✓ Courses verified</span>}
                    </div>
                    <h2><button type="button" className="aib-card-name" onClick={() => view(c.r)}>{c.r.name}</button></h2>
                    <div className="aib-card-loc">
                      {c.loc}
                      {c.r.website && <> · <a href={`https://${c.r.website}`} target="_blank" rel="noopener noreferrer">{c.r.website}<span className="sr-only"> (opens in a new tab)</span></a></>}
                    </div>
                    <div className="aib-tags">
                      {(c.r.streams || []).slice(0, 5).map((tg) => <span key={tg} className="aib-tag">{tg}</span>)}
                    </div>
                    <div className="aib-card-meta">
                      <span>{c.r.type} · {c.r.ownership}</span>
                      <span><b>Admission through:</b> {c.examLine}</span>
                      <span><b>Fees:</b> {feeLine(c.r)}</span>
                    </div>
                  </div>
                  <div className="aib-cmp-side">
                    <button type="button" className="aib-btn-brochure" onClick={() => openLead("brochure", c.r)}>Request brochure</button>
                    <button type="button" className="aib-btn-outline" onClick={() => view(c.r)}>View details</button>
                    <label className="aib-check-sm"><input type="checkbox" checked={c.cmpOn} onChange={() => cmpToggle(c.r.pos)} />Add to compare</label>
                  </div>
                </article>
              ))
            )}

            {!res.length && (
              <div className="aib-empty">No institutions match these filters. <button type="button" className="aib-empty-link" onClick={clearAll}>Clear filters</button></div>
            )}

            {pages > 1 && (
              <nav aria-label="Results pages" className="aib-pager">
                <div className="aib-pager-row">
                  <button type="button" className="aib-pg nav" disabled={pg <= 1} aria-label="Previous page" onClick={() => goPage(pg - 1)}>‹ Prev</button>
                  {pageItems.map((pi) => pi.gap
                    ? <span key={pi.key} aria-hidden="true" className="aib-pg-gap">…</span>
                    : <button key={pi.key} type="button" className={`aib-pg${pi.n === pg ? " on" : ""}`} aria-label={`Page ${pi.n}`} aria-current={pi.n === pg ? "page" : undefined} onClick={() => goPage(pi.n)}>{pi.n}</button>)}
                  <button type="button" className="aib-pg nav" disabled={pg >= pages} aria-label="Next page" onClick={() => goPage(pg + 1)}>Next ›</button>
                </div>
                <div role="status" className="aib-pg-info">
                  {`Showing ${((pg - 1) * PAGE_SIZE + 1).toLocaleString("en-IN")}–${Math.min(pg * PAGE_SIZE, res.length).toLocaleString("en-IN")} of ${res.length.toLocaleString("en-IN")} · Page ${pg} of ${pages}`}
                </div>
              </nav>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default function AdmissionIndiaAllPage() {
  return (
    <AibLayout crumbs={[{ label: "Admission in India", to: "/admission/india" }, { label: "All institutions" }]}>
      <List />
    </AibLayout>
  );
}

