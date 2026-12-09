// PLACEMENT: src/counselling/AbroadGuidePage.jsx   (landing/frontend app)
//
// Admission Abroad → GUIDE, at /admission/abroad/guide/:n/:i — the Admission
// Abroad board's own study-abroad guide reader (its GUIDE view), ported from
// the board's template and view-model (`g`, `blocksView`, `navBtn`,
// `loadPhase`, `loadP12`) in "Admission Abroad.dc.html".
//
// Owner decision 2026-12-09: "ignore CMS", "dont take anything from CMS".
// So this replaces the CMS guide (/counselling/guides/study-abroad, 17
// chapters / 2,655 topics) everywhere Admission Abroad links a guide. The
// data is the board's own, copied verbatim (sha256-checked) into
// public/abroad-guide/: index.json (16 phases, 697 sections), phase-N.json
// and the 144 course guides in p12/. It is fetched the way the board fetches
// it — the index once, a phase when opened, a course guide when shown.
//
// The board's hash routes `#/guide/<n>/<i>` become real paths, so a phase or
// section is linkable and the back button walks sections like the board's.
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import AdmissionHelpModal from "./AdmissionHelpModal";
import useCounsellorCtaAction from "./useCounsellorCtaAction";
import { AxgCrumb } from "./abxGuideParts";
import { loadGuideIndex, guidePath, GUIDE_BASE, blocksView, useLiveHeaderH } from "./abroadGuide";

const COUNTRIES = "/admission/abroad/countries";

const getJson = (path) =>
  fetch(GUIDE_BASE + path).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });

export default function AbroadGuidePage() {
  const params = useParams();
  const navigate = useNavigate();
  const headerH = useLiveHeaderH();
  const [index, setIndex] = useState(null);
  const [phases, setPhases] = useState({}); // n → phase-n.json
  const [p12s, setP12s] = useState({});     // file → p12/<i>.json
  const [helpOpen, setHelpOpen] = useState(false);
  const talkToCounsellor = useCounsellorCtaAction(() => setHelpOpen(true));

  useEffect(() => {
    let alive = true;
    loadGuideIndex().then((gi) => alive && setIndex(gi));
    return () => { alive = false; };
  }, []);

  const GI = index || [];
  // board: gIdx = GI.findIndex(p => p.n === s.gN); gp = GI[gIdx] || GI[0]
  const wantN = +params.n || 1;
  const gp = GI.find((p) => p.n === wantN) || GI[0] || { n: 1, title: "", sections: [] };

  // board loadPhase(n): fetch phase-n.json once; on failure {n, sections: []}.
  useEffect(() => {
    if (!index || phases[gp.n]) return undefined;
    let alive = true;
    const n = gp.n;
    getJson(`phase-${n}.json`)
      .catch(() => ({ n, sections: [] }))
      .then((ph) => alive && setPhases((m) => ({ ...m, [n]: ph })));
    return () => { alive = false; };
  }, [index, gp.n, phases]);

  const gd = phases[gp.n] || null;
  const gSecs = (gd && gd.sections) || gp.sections || [];
  const gi = Math.min(+params.i || 0, Math.max(0, gSecs.length - 1));
  const gs = gSecs[gi] || {};

  // board loadP12(file): a phase-12 section is a pointer to its own file.
  useEffect(() => {
    const file = gs.file;
    if (!file || p12s[file]) return undefined;
    let alive = true;
    getJson(file)
      .catch(() => ({ blocks: [] }))
      .then((j) => alive && setP12s((m) => ({ ...m, [file]: j })));
    return () => { alive = false; };
  }, [gs.file, p12s]);

  const gBlocks = gs.file ? (p12s[gs.file] ? p12s[gs.file].blocks || [] : null) : (gs.blocks || null);
  const loading = !index || !gd || (gs.file && !gBlocks);
  const blocks = blocksView(gBlocks || []);

  // board: prev/next walk the whole guide, crossing phase boundaries.
  const flat = [];
  GI.forEach((p) => p.sections.forEach((x, i) => flat.push({ n: p.n, i, title: x.title })));
  const fpos = flat.findIndex((x) => x.n === gp.n && x.i === gi);
  const fprev = fpos > 0 ? flat[fpos - 1] : null;
  const fnext = fpos >= 0 ? flat[fpos + 1] : null;

  const go = (n, i) => {
    navigate(guidePath(n, i));
    window.scrollTo(0, 0);
  };

  return (
    <CounsellingShell nav={<AbroadNav current="guide" />}>
      <div className="axg-page">
        <AxgCrumb items={[{ label: "Admission Abroad", to: "/admission/abroad" }, { label: "Study abroad guide", to: guidePath(GI[0] ? GI[0].n : 1, 0) }, { label: gp.title }]} />
        <div className="axg-hero">
          <div className="axg-hero-in">
            <div className="axg-kicker">Phase {gp.n} of the study abroad guide</div>
            <h1 className="axg-h1">{gp.title}</h1>
            <p className="axg-sub">{`${gSecs.length} sections · section ${gi + 1} of ${gSecs.length}`}</p>
          </div>
        </div>
        <main className="axg-main">
          <div className="axg-split" style={{ "--abg-top": `${headerH}px` }}>
            <nav aria-label="Guide phases" className="axg-side is-phases">
              {GI.map((p) => {
                const on = p.n === gp.n;
                return (
                  <div key={p.n}>
                    <button type="button" className={`axg-ph${on ? " on" : ""}`}
                            aria-current={on ? "true" : "false"} onClick={() => go(p.n, 0)}>
                      <span className="axg-ph-n">{p.n}</span><span>{p.title}</span>
                    </button>
                    {on && (
                      <div className="axg-secs">
                        {gSecs.map((x, i) => (
                          <button type="button" key={i} className={`axg-sec${i === gi ? " on" : ""}`}
                                  aria-current={i === gi ? "true" : "false"} onClick={() => go(gp.n, i)}>
                            {x.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Link className="axg-ph is-all" to={COUNTRIES}>
                <span className="axg-ph-n">13</span><span>Country-wise education guides →</span>
              </Link>
            </nav>

            <div className="axg-body">
              <div className="axg-sel is-pair">
                <label>Phase
                  <select value={String(gp.n)} onChange={(e) => go(+e.target.value, 0)}>
                    {GI.map((p) => <option key={p.n} value={String(p.n)}>{p.n}. {p.title}</option>)}
                  </select>
                </label>
                <label>Section
                  <select value={String(gi)} onChange={(e) => go(gp.n, +e.target.value)}>
                    {gSecs.map((x, i) => <option key={i} value={String(i)}>{x.title}</option>)}
                  </select>
                </label>
              </div>

              <article className="axg-card is-guide">
                <div className="axg-seclab">{gs.file ? "Course guide" : `Section ${gs.id || ""}`}</div>
                <h2 className="axg-h2">{gs.title || ""}</h2>
                {loading && <div className="axg-skel" style={{ height: 200 }} />}
                <div className="axg-prose">
                  {blocks.map((b, k) => {
                    if (b.kind === "h") return <h3 key={k}>{b.text}</h3>;
                    if (b.kind === "ul") return <ul key={k}>{b.items.map((li, j) => <li key={j}>{li}</li>)}</ul>;
                    if (b.kind === "table") {
                      return (
                        <div key={k} className="axg-tbl">
                          <table>
                            <thead><tr>{b.head.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr></thead>
                            <tbody>
                              {b.rows.map((row, r) => (
                                <tr key={r}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    }
                    return <p key={k}>{b.text}</p>;
                  })}
                </div>
                <div className="axg-pager is-guide">
                  <button type="button" className="axg-nav" disabled={!fprev}
                          onClick={() => fprev && go(fprev.n, fprev.i)}>‹ {fprev ? fprev.title : ""}</button>
                  <button type="button" className="axg-nav" disabled={!fnext}
                          onClick={() => fnext && go(fnext.n, fnext.i)}>{fnext ? fnext.title : ""} ›</button>
                </div>
              </article>

              <div className="axg-help">
                <span>Questions about this step? Get one-to-one help from a ShikshaCom counsellor.</span>
                <button type="button" onClick={talkToCounsellor}>Talk to counsellor</button>
              </div>
            </div>
          </div>
        </main>
      </div>

      <AdmissionHelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Talk to a study abroad counsellor"
        subtitle="Share your details and a ShikshaCom counsellor will call you back."
      />
    </CounsellingShell>
  );
}
