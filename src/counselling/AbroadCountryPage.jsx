// Admission Abroad → one destination (/admission/abroad/countries/:slug): the
// board's COUNTRY view. The hero, four fact cards and "In this guide" come
// from the board's countries/index.json + countries/<slug>.json (owner
// decision 2026-12-09: board data, not CMS); the university grid is the QS
// rows in abroad100.js whose country is this destination. Styles:
// abx-guide.css.
import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import AdmissionHelpModal from "./AdmissionHelpModal";
import useCounsellorCtaAction from "./useCounsellorCtaAction";
import { AxgCrumb } from "./abxGuideParts";
import { boardQsLabel, qsRowsFor, useCountryIndex } from "./abxCountryData";
import { blocksView, loadCountryGuide, scrollToUnderHeader, useLiveHeaderH } from "./abroadGuide";
import { uniSlug } from "./data/abroadFacets";

const COUNTRIES = "/admission/abroad/countries";
const UNIVERSITIES = "/admission/abroad/universities";

// The board's IC.cal / coin / visa / work, with its labels and order.
const FACTS = [
  ["intakes", "Intakes", "M3 5h18v16H3zM16 3v4M8 3v4M3 10h18"],
  ["cost", "Cost of study", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"],
  ["visa", "Student visa", "M4 3h16v18H4zM9 8h6M12 11a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8 19h8"],
  ["work", "Work while studying", "M3 7h18v13H3zM8 7V4h8v3"],
];

export default function AbroadCountryPage() {
  const { slug } = useParams();
  const [helpOpen, setHelpOpen] = useState(false);
  const talkToCounsellor = useCounsellorCtaAction(() => setHelpOpen(true));
  const idx = useCountryIndex();
  const [guides, setGuides] = useState({}); // slug → countries/<slug>.json
  const [secBySlug, setSecBySlug] = useState({});
  const guideRef = useRef(null);
  const headerH = useLiveHeaderH();

  useEffect(() => {
    if (!slug || guides[slug]) return undefined;
    let alive = true;
    loadCountryGuide(slug).then((g) => alive && setGuides((m) => ({ ...m, [slug]: g })));
    return () => { alive = false; };
  }, [slug, guides]);

  const ct = idx ? idx.find((c) => c.slug === slug) : null;
  const guide = guides[slug] || null;
  const sec = secBySlug[slug] || 0;

  // A wrong URL is not worth a page — send the reader to the grid.
  if (idx && !ct) return <Navigate to={COUNTRIES} replace />;

  const unis = ct ? qsRowsFor(slug) : [];
  const secs = (guide && guide.sections) || [];
  const ci = Math.min(sec, Math.max(0, secs.length - 1));
  const cur = secs[ci];
  // The board scrolls to the page top; here the hero, facts and university
  // list sit above the guide, so bring the guide's top under the header.
  const goSec = (i) => {
    setSecBySlug((m) => ({ ...m, [slug]: i }));
    scrollToUnderHeader(guideRef.current);
  };
  const facts = ct ? FACTS.filter(([k]) => ct[k]) : [];

  return (
    <CounsellingShell nav={<AbroadNav current="countries" />}>
      <div className="axg-page">
        <AxgCrumb items={[{ label: "Admission Abroad", to: "/admission/abroad" }, { label: "Country guides", to: COUNTRIES }, { label: ct ? ct.name : "" }]} />
        {!ct ? (
          <div className="axg-main"><div className="axg-skel" style={{ height: 220 }} /></div>
        ) : (
          <>
            <div className="axg-hero">
              <div className="axg-hero-in is-country">
                <span aria-hidden="true" className="axg-flag54">{ct.flag}</span>
                <div className="axg-ct-tx">
                  <h1 className="axg-h1-ct">Study in {ct.name}</h1>
                  <p className="axg-why">{ct.why}</p>
                </div>
                <button type="button" className="axg-cta" onClick={talkToCounsellor}>Talk to a counsellor</button>
              </div>
            </div>
            <main className="axg-main is-col gap16">
              <div className="axg-facts">
                {facts.map(([k, label, d]) => (
                  <div key={k} className="axg-fact">
                    <div className="axg-fact-h">
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#125027" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
                      <b className="axg-fact-k">{label}</b>
                    </div>
                    <div className="axg-fact-v">{ct[k]}</div>
                  </div>
                ))}
              </div>
              {unis.length > 0 && (
                <section className="axg-unis">
                  <h2 className="axg-unis-h">QS-ranked universities in {ct.name}</h2>
                  <div className="axg-unis-grid">
                    {unis.map((r) => (
                      <Link key={r.id} className="axg-uni" to={`${UNIVERSITIES}/${uniSlug(r)}`}>
                        <span className="axg-uni-rk">{boardQsLabel(r)}</span>
                        <span className="axg-uni-tx">
                          <span className="axg-uni-n">{r.name}</span>
                          <span className="axg-uni-r">{r.area}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
              {!guide && <div className="axg-skel" style={{ height: 240 }} />}
              {guide && secs.length > 0 && (
                <div className="axg-split" ref={guideRef} style={{ "--abg-top": `${headerH}px` }}>
                  <nav aria-label="Guide sections" className="axg-side">
                    <h2 className="axg-side-h">In this guide</h2>
                    <div className="axg-side-list">
                      {secs.map((x, i) => (
                        <button type="button" key={i} className={`axg-side-b${i === ci ? " on" : ""}`}
                                onClick={() => goSec(i)}>{x.title}</button>
                      ))}
                    </div>
                  </nav>
                  <div className="axg-body">
                    <label className="axg-sel">Jump to section
                      <select value={String(ci)} onChange={(e) => goSec(+e.target.value)}>
                        {secs.map((x, i) => <option key={i} value={String(i)}>{x.title}</option>)}
                      </select>
                    </label>
                    <section className="axg-card is-ct">
                      <h2 className="axg-card-h">{cur ? cur.title : ""}</h2>
                      <div className="axg-qas">
                        {(cur ? cur.qa : []).map((x, k) => (
                          <details key={`${ci}-${k}`} className="axg-qa">
                            <summary><span className="axg-chev" aria-hidden="true">›</span>{x.q}</summary>
                            <div className="axg-prose axg-qa-body">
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
                      <div className="axg-pager">
                        <button type="button" className="axg-nav" disabled={ci <= 0} onClick={() => ci > 0 && goSec(ci - 1)}>‹ {ci > 0 ? secs[ci - 1].title : ""}</button>
                        <button type="button" className="axg-nav" disabled={ci >= secs.length - 1} onClick={() => ci < secs.length - 1 && goSec(ci + 1)}>{ci < secs.length - 1 ? secs[ci + 1].title : ""} ›</button>
                      </div>
                    </section>
                  </div>
                </div>
              )}
            </main>
          </>
        )}
      </div>

      <AdmissionHelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Talk to a study abroad counsellor"
        subtitle="Share your details and a ShikshaCom counsellor will call you back."
        defaultCountry={ct ? ct.name : ""}
      />
    </CounsellingShell>
  );
}
