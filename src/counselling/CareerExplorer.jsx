// PLACEMENT: src/counselling/CareerExplorer.jsx
//
// The board's "Explore careers" tab, shared by /counselling/india and
// /counselling/abroad. Both screens draw the identical control set — stream
// chips, interest-area rail with live counts, sidebar search, two-option
// sort, removable filter pills, empty state, 2-up card grid — and differ
// only in their dataset and in the three labels on the card's tinted strip:
//
//   India   Course · Entrance exam · Starting salary
//   Abroad  Course · Tests · US median pay
//
// So the strip is passed in as `facts` rather than branched on inside, and
// the component holds no India- or abroad-specific knowledge at all.
//
// 2026-12-09: markup moved onto the board's own (.ex-* classes, styled by
// ccBoard.css) — the previous hand-copied sii-* version drifted on every
// size and colour. Must render inside a `.hubp` wrapper (StudyInIndiaPage /
// StudyAbroadPage), whose `.ab` modifier gives the abroad colours.
//
// Extracted from StudyInIndiaPage on 2026-11-18 when the abroad tab was
// built. Behaviour is unchanged from the India version — the comments below
// record findings that were verified by driving the board, and are the
// reason several obvious-looking simplifications would be wrong.

import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { careerIconPath } from "./ccIconPaths";

const SORTS = [
  ["popular", "Most popular"],
  ["az", "A to Z"],
];

// The board's second line on each stream chip (its EXS table), verbatim.
const STREAM_SUB = {
  all: "Show everything",
  pcm: "Physics, Chemistry, Maths",
  pcb: "Physics, Chemistry, Biology",
  commerce: "Accounts, Business, Economics",
  arts: "History, Pol. Sci., Psychology…",
};

const sv = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export default function CareerExplorer({ careers, areas: INTEREST_AREAS, streams: STREAMS, facts, note, from }) {
  const navigate = useNavigate();
  const [stream, setStream] = useState("all");
  const [picked, setPicked] = useState(() => new Set());
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");
  const [showF, setShowF] = useState(false);

  const needle = q.trim().toLowerCase();

  // The sidebar's counts are computed over stream + search but NOT over the
  // area checkboxes — verified on the board: ticking one area leaves the
  // other eight counts untouched.
  const base = useMemo(
    () => careers.filter(
      (c) => (stream === "all" || c.streams.includes(stream)) &&
             (!needle || c.haystack.includes(needle))
    ),
    [careers, stream, needle]
  );

  const counts = useMemo(() => {
    const out = Object.fromEntries(INTEREST_AREAS.map((a) => [a, 0]));
    base.forEach((c) => { out[c.area] += 1; });
    return out;
  }, [base, INTEREST_AREAS]);

  const rows = useMemo(() => {
    const kept = picked.size ? base.filter((c) => picked.has(c.area)) : base;
    // "Most popular" IS the dataset's array order, so it needs no sort.
    return sort === "az" ? [...kept].sort((a, b) => a.label.localeCompare(b.label)) : kept;
  }, [base, picked, sort]);

  const toggleArea = (area) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(area)) next.delete(area); else next.add(area);
      return next;
    });
  };

  const clearAll = () => { setStream("all"); setPicked(new Set()); setQ(""); };

  const applied = [];
  if (stream !== "all") applied.push({ label: STREAMS.find(([k]) => k === stream)?.[1], aria: "Remove stream filter", remove: () => setStream("all") });
  INTEREST_AREAS.filter((a) => picked.has(a)).forEach((a) => applied.push({ label: a, aria: "Remove " + a, remove: () => toggleArea(a) }));
  if (needle) applied.push({ label: `"${q.trim()}"`, aria: "Clear search", remove: () => setQ("") });

  return (
    <div className="hubp-pane ex">
      <div className="ex-step">
        <span className="ex-step-k">Your stream in Class 11–12</span>
        <div className="ex-streams" role="group" aria-label="Your stream">
          {STREAMS.map(([key, label]) => (
            <button key={key} type="button" className={`ex-st${stream === key ? " on" : ""}`}
              aria-pressed={stream === key} onClick={() => setStream(key)}>
              <span className="ex-st-t">{label}</span><span className="ex-st-s">{STREAM_SUB[key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ex-grid">
        <button type="button" className="ex-ftoggle" onClick={() => setShowF(!showF)} aria-expanded={showF}>
          <svg width="16" height="16" {...sv} strokeWidth="2.2"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
          <span>{(showF ? "Hide filters" : "Filters") + (applied.length ? ` (${applied.length})` : "")}</span>
        </button>
        <aside className={`ex-side${showF ? " open" : ""}`} aria-label="Filters">
          <div className="ex-side-sec">
            <span className="ex-step-k">Interest area</span>
            <ul className="ex-checks">
              {INTEREST_AREAS.map((area) => {
                const on = picked.has(area);
                const n = counts[area];
                return (
                  <li key={area}>
                    <button type="button" className={`ex-ck${on ? " on" : ""}${n === 0 && !on ? " zero" : ""}`}
                      role="checkbox" aria-checked={on} onClick={() => toggleArea(area)}>
                      <span className="ex-box"><svg width="12" height="12" {...sv} strokeWidth="3.2"><path d="M5 12l5 5 9-10" /></svg></span>
                      <span className="ex-ck-l">{area}</span><span className="ex-ck-n">{n}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="ex-side-sec">
            <label className="ex-step-k" htmlFor="ex-q">Search careers</label>
            <div className="ex-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
              <input id="ex-q" placeholder="e.g. doctor, design, pilot" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
        </aside>

        <section className="ex-res" aria-live="polite">
          <div className="ex-bar hubp-bar">
            <label className="ex-sort"><span>Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          </div>
          {applied.length > 0 && (
            <div className="ex-applied">
              {applied.map((a) => (
                <button key={a.aria} type="button" className="ex-tag" onClick={a.remove} aria-label={a.aria}>
                  <span>{a.label}</span><span className="ex-tag-x" aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className="ex-clear" onClick={clearAll}>Clear all</button>
            </div>
          )}
          <div className="ex-cards">
            {rows.map((c) => (
              <button key={c.key} type="button" className="ex-card"
                onClick={() => navigate(`/counselling/careers/${encodeURIComponent(c.key)}`, { state: { from } })}>
                <span className="ex-card-top">
                  <span className="ex-ic" aria-hidden="true"><svg width="20" height="20" {...sv} strokeWidth="1.9"><path d={careerIconPath(c.key)} /></svg></span>
                  <span className="ex-card-h"><span className="ex-name">{c.label}</span><span className="ex-grp">{c.area}</span></span>
                </span>
                <span className="ex-sum">{c.blurb}</span>
                <span className="ex-subj">
                  <svg width="13" height="13" {...sv} strokeWidth="2.2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                  Subjects: <b>{c.subjects}</b>
                </span>
                <span className="ex-facts">
                  {facts.map(([label, field]) => (
                    <span key={field} className="ex-f"><span className="ex-fk">{label}</span><span className="ex-fv">{c[field]}</span></span>
                  ))}
                </span>
                <span className="ex-go">View career details<svg width="14" height="14" {...sv} strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
              </button>
            ))}
          </div>
          {rows.length === 0 && (
            <div className="sc-empty"><b>No careers match these filters.</b><br />Try removing an area or choosing &quot;All streams&quot;.<br />
              <button type="button" className="ex-clear" style={{ marginTop: 10 }} onClick={clearAll}>Clear all filters</button>
            </div>
          )}
          {/* Abroad only: the board's footnote naming the careers it hides
              and the source of the pay column. */}
          {note && <p className="ex-note">{note}</p>}
        </section>
      </div>
    </div>
  );
}
