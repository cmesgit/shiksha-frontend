// /admission/india — the HOME screen of the "Admission in India v2" board
// (claude.ai/artifact/4nxDHtLVf2…#artboard-0ddbb1c5e887), rebuilt to the
// board's own markup and inline values (see admissionIndia/admissionIndia.css)
// over the board's own dataset (admissionIndia/model.js).
//
// Order, copy and behaviour follow the board: hero → "at a glance" strip →
// Explore (Stream / Exam / State / Type, 4 tiles then "View all (N)") →
// Top-ranked by NIRF 2025 (stream pills, five rows) → How admission works →
// Guidance + Before you apply (+ "About this data").
//
// Two deliberate wording differences from the board, both in the strip:
//   * "41 entrance exams", not "41+": the dataset maps exactly 41.
//   * "Mapped across the directory", not "Mapped to every college": 253 of
//     the 980 rows list no entrance exam, so "every" would be false.

import React, { useMemo, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import AibLayout from "./admissionIndia/AibLayout";
import { useAib } from "./admissionIndia/aibContext";
import {
  DATA_NOTES, ICONS, PAGE, PLURAL, POPULAR, STEPS, STREAM_CAT, detailPath, locOf, rnum,
} from "./admissionIndia/model";

const listHref = (params = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => [].concat(v).forEach((x) => x && sp.append(k, x)));
  const qs = sp.toString();
  return `/admission/india/all${qs ? `?${qs}` : ""}`;
};

const Icon = ({ d, size = 20, stroke = "#125027", sw = 1.9 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

function Home() {
  const { data, openLead } = useAib();
  const navigate = useNavigate();
  const { all, streams, states, types, exams } = data;

  const [q, setQ] = useState("");
  const [hStream, setHStream] = useState("");
  const [exTab, setExTab] = useState("stream");
  const [exAll, setExAll] = useState(false);
  const [hs, setHs] = useState("All");
  const [aboutOpen, setAboutOpen] = useState(false);

  const go = (params) => navigate(listHref(params));

  const exploreTab = (t) => {
    setExTab(t);
    setExAll(true);
    setTimeout(() => { document.getElementById("adm-explore-h")?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  };

  const exTiles = useMemo(() => {
    if (exTab === "exam") return exams.map(([k, c]) => ({ key: k, label: k, sub: `${c} institutions`, icon: ICONS._exam, params: { exam: k } }));
    if (exTab === "state") return states.map(([k, c]) => ({ key: k, label: k, sub: `${c} institutions`, icon: ICONS._state, params: { state: k } }));
    if (exTab === "type") return types.map(([k, c]) => ({ key: k, label: PLURAL[k] || k, sub: `${c} institutions`, icon: ICONS._type, params: { type: k } }));
    return streams.map(([k, c]) => ({ key: k, label: k, sub: `${c} institutions`, icon: ICONS[k] || ICONS._default, params: { stream: k } }));
  }, [exTab, exams, states, types, streams]);
  const shownTiles = exAll ? exTiles : exTiles.slice(0, 4);

  // Top-ranked: the board's hsList rule.
  const hsCat = STREAM_CAT[hs];
  const hsRows = useMemo(() => {
    const list = hs === "All"
      ? all.filter((r) => r.rank).sort((a, b) => a.rank - b.rank)
      : all.filter((r) => (r.streams || []).includes(hs))
        .map((r) => ({ r, k: hsCat && r.nirf && r.nirf[hsCat] ? rnum(r.nirf[hsCat]) : 9000 + (r.nirfSort || 999) }))
        .sort((a, b) => a.k - b.k).map((x) => x.r);
    return list.slice(0, 5).map((r) => {
      const v = hs === "All" ? r.rank : (hsCat && r.nirf && r.nirf[hsCat]) || "";
      return { r, rankNo: v ? `#${v}` : "—" };
    });
  }, [all, hs, hsCat]);
  const hsTabs = ["All", ...streams.map((x) => x[0]).filter((k) => STREAM_CAT[k])];
  const hsNote = hs === "All" ? "Ranked by NIRF Overall 2025." : hsCat ? `Ranked by the NIRF ${hsCat} 2025 list.` : "Ordered by each institution’s best NIRF 2025 rank.";
  const hsAllLabel = hs === "All" ? `All ${all.length} institutions` : `All ${(streams.find((x) => x[0] === hs) || [0, 0])[1]} in ${hs.toLowerCase()}`;

  const strip = [
    { t: `${all.length.toLocaleString("en-IN")} institutions`, d: "Ranked in NIRF 2025", icon: ICONS._type, aria: `Browse all ${all.length} institutions`, onClick: () => go({}) },
    { t: `${states.length} states & UTs`, d: "Colleges across India", icon: ICONS._state, aria: "Explore institutions by state", onClick: () => exploreTab("state") },
    { t: `${exams.length} entrance exams`, d: "Mapped across the directory", icon: ICONS._exam, aria: "Explore institutions by entrance exam", onClick: () => exploreTab("exam") },
  ];

  return (
    <main className="aib-home">
      <section className="aib-hero">
        <div className="aib-hero-in">
          <div className="aib-eyebrow"><span aria-hidden="true" className="aib-eyebrow-dot" />{PAGE.eyebrow}</div>
          <h1 className="aib-h1">{PAGE.titleA} <span>{PAGE.titleB}</span></h1>
          <p className="aib-sub">
            <span className="aib-sub-long">{PAGE.subtitle}</span>
            <span className="aib-sub-short">{`${all.length} NIRF-ranked institutions — courses, fees, exams and websites in one place.`}</span>
          </p>
          <form role="search" className="aib-search" onSubmit={(e) => { e.preventDefault(); go({ q: q.trim(), stream: hStream }); }}>
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="rgba(20,32,26,.55)" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <label htmlFor="adm-q" className="sr-only">Search college, course, city or exam</label>
            <input id="adm-q" className="aib-search-q" placeholder="College, course, city or exam" value={q} onChange={(e) => setQ(e.target.value)} />
            <label htmlFor="adm-hstream" className="sr-only">Stream</label>
            <select id="adm-hstream" className="aib-search-sel" value={hStream} onChange={(e) => setHStream(e.target.value)}>
              <option value="">All streams</option>
              {streams.map(([k]) => <option key={k} value={k}>{k}</option>)}
            </select>
            <button type="submit" className="aib-search-btn">Search</button>
          </form>
          <div className="aib-trend">
            <span className="aib-trend-label">Popular:</span>
            {POPULAR.map(([label, p]) => (
              <button key={label} type="button" className="aib-trend-chip" onClick={() => go(p)}>{label}</button>
            ))}
          </div>
          <p className="aib-source">
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d7f50" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
            <span>Source: NIRF India Rankings 2025, Ministry of Education · Updated November 2026</span>
          </p>
        </div>
      </section>

      <section aria-label="At a glance" className="aib-feat-band">
        <ul className="aib-feat">
          {strip.map((fs) => (
            <li key={fs.d}>
              <button type="button" className="aib-feat-btn" aria-label={fs.aria} onClick={fs.onClick}>
                <span aria-hidden="true" className="aib-feat-ic"><Icon d={fs.icon} size={24} stroke="#0f4a2a" sw={1.8} /></span>
                <span>
                  <b className="aib-feat-t">{fs.t}</b>
                  <span className="aib-feat-d">{fs.d} <span className="aib-feat-go" aria-hidden="true">→</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="adm-explore-h" className="aib-sec">
        <div className="aib-kicker">Browse</div>
        <h2 id="adm-explore-h" className="aib-h2">Explore institutions</h2>
        <p className="aib-lede">Browse by what matters to you.</p>
        <div role="tablist" aria-label="Explore by" className="aib-extabs">
          {[["stream", "Stream"], ["exam", "Exam"], ["state", "State"], ["type", "Type"]].map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={exTab === k} className={`aib-extab${exTab === k ? " on" : ""}`}
              onClick={() => { setExTab(k); setExAll(false); }}>{l}</button>
          ))}
        </div>
        <div id="adm-ex-grid" className="aib-exgrid">
          {shownTiles.map((tl) => (
            <button key={tl.key} type="button" className="aib-extile" onClick={() => go(tl.params)}>
              <span aria-hidden="true" className="aib-exic"><Icon d={tl.icon} /></span>
              <span style={{ minWidth: 0 }}>
                <span className="aib-extile-l">{tl.label}</span>
                <span className="aib-extile-s">{tl.sub}</span>
              </span>
            </button>
          ))}
        </div>
        {exTiles.length > 4 && (
          <div className="aib-exmore">
            <button type="button" className="aib-outline-pill" aria-expanded={exAll} aria-controls="adm-ex-grid" onClick={() => setExAll((x) => !x)}>
              {exAll ? "Show less" : `View all (${exTiles.length})`}
            </button>
          </div>
        )}
      </section>

      <section aria-labelledby="adm-top-h" className="aib-sec">
        <div className="aib-rk-headrow">
          <div>
            <div className="aib-kicker">Rankings</div>
            <h2 id="adm-top-h" className="aib-h2">Top-ranked by NIRF 2025</h2>
            <p className="aib-lede">{hsNote}</p>
          </div>
          <button type="button" className="aib-textlink" onClick={() => go(hs === "All" ? {} : { stream: hs })}>{hsAllLabel} →</button>
        </div>
        <div role="tablist" aria-label="Streams" className="aib-pills">
          {hsTabs.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={hs === k} className={`aib-pill${hs === k ? " on" : ""}`} onClick={() => setHs(k)}>
              {k === "Arts, Science & Commerce" ? "Colleges" : k}
            </button>
          ))}
        </div>
        <div className="aib-rk">
          <div className="aib-rk-head" aria-hidden="true"><span>Rank</span><span>Institution</span><span className="aib-rk-type">Type</span><span /></div>
          <ol>
            {hsRows.map(({ r, rankNo }) => (
              <li key={r.pos}>
                <button type="button" className="aib-rk-row" aria-label={`View details for ${r.name}`} onClick={() => navigate(detailPath(r))}>
                  <span className="aib-rk-no">{rankNo}</span>
                  <span style={{ minWidth: 0 }}><span className="aib-rk-name">{r.name}</span><span className="aib-rk-loc">{locOf(r)}</span></span>
                  <span className="aib-rk-type">{r.type}</span>
                  <span aria-hidden="true" className="aib-rk-go">›</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="adm-steps-h" className="aib-sec">
        <div className="aib-kicker">Process</div>
        <h2 id="adm-steps-h" className="aib-h2">How admission works</h2>
        <p className="aib-lede">Five steps from choosing a course to confirming your seat.</p>
        <ol className="aib-steps">
          {STEPS.map((st) => (
            <li key={st.n} className="aib-step">
              <div className="aib-step-top"><span aria-hidden="true" className="aib-step-n">{st.n}</span><span aria-hidden="true" className="aib-step-line" /></div>
              <b className="aib-step-t">{st.t}</b>
              <p className="aib-step-d">{st.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="aib-help">
        <div className="aib-help-l">
          <div className="aib-kicker">Guidance</div>
          <h2 className="aib-help-h2">Not sure where to start?</h2>
          <p className="aib-help-p">A ShikshaCom counsellor can help you shortlist institutions, pick the right entrance exam and track deadlines.</p>
          <ul className="aib-ticks"><li>✓ Free one-to-one guidance</li><li>✓ Exam &amp; counselling support</li><li>✓ Shortlist based on your rank</li></ul>
          <button type="button" className="aib-cta" onClick={() => openLead("counsel")}>Talk to a counsellor →</button>
        </div>
        <div className="aib-help-r">
          <h3 className="aib-help-h3">Before you apply</h3>
          <ul className="aib-notices">
            {PAGE.notices.map((n) => <li key={n}><span aria-hidden="true">✓</span><span>{n}</span></li>)}
          </ul>
          <button type="button" className="aib-about-btn" aria-expanded={aboutOpen} aria-controls="adm-about-data" onClick={() => setAboutOpen((x) => !x)}>
            {aboutOpen ? "Hide data notes" : "About this data"}
          </button>
          {aboutOpen && (
            <ul id="adm-about-data" className="aib-about">
              {DATA_NOTES.map((n) => <li key={n}>{n}</li>)}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AdmissionIndiaOverview() {
  const [params] = useSearchParams();
  // /admission/india?program=… was the curated ENGINEERING list's deep-link
  // shape before this overview took the route (career pages + bookmarks).
  const program = params.get("program");
  if (program) {
    return <Navigate replace to={`/admission/india/engineering?program=${encodeURIComponent(program)}`} />;
  }
  return <AibLayout><Home /></AibLayout>;
}
