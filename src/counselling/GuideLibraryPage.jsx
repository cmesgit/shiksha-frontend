// The Career Counselling v3 board's LIBRARY screen ("Career Guidance
// Library"), converted mechanically to JSX from the board's own template, with
// its view-model (libTabs, libJourney, libGroups, search) ported beside it.
// /counselling/guides used to redirect to /counselling/india; the board has a
// library screen of its own, and the landing's "Search guides" box opens it
// with the query (the board's onHeroSearch → go("library", {libQ})).
import React, { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import { GMETA, guideMatch, libCard, libJourney as buildJourney, libGroups as buildGroups, STAGE_K, AK } from "./boardGuides";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import useGuideRec from "./useGuideRec";

export default function GuideLibraryPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const { recIn, recAb } = useGuideRec();

  const region = params.get("region") === "abroad" ? "abroad" : "india";
  const libQ = params.get("q") || "";
  const setParam = (k, v) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });

  const v = useMemo(() => {
    const lq = libQ.trim().toLowerCase();
    let lib = GMETA.filter((g) => (g.region || "india") === region);
    if (lq) lib = GMETA.filter((g) => guideMatch(g, lq));
    const libTabs = [
      { label: "Study in India", sel: region === "india" ? "true" : "false", onClick: () => setParam("region", "") },
      { label: "Study Abroad", sel: region === "abroad" ? "true" : "false", onClick: () => setParam("region", "abroad") },
    ].map((t) => ({ ...t, cls2: "ex-reg-b" + (t.sel === "true" ? " on" : ""), label2: t.label === "Study Abroad" ? "Study abroad" : t.label }));
    return {
      libTabs,
      libSearching: !!lq,
      libShowIndia: !lq && region === "india",
      libShowAbroad: !lq && region === "abroad",
      libJourney: buildJourney(recIn),
      libGroups: buildGroups(recAb),
      libResults: lq ? lib.map((g) => libCard(g, g.region === "abroad" ? "Study abroad · " + (AK[g.slug] || "") : STAGE_K[g.slug] || g.audience, false)) : [],
      libEmpty: lib.length === 0,
      libCount: String(lib.length),
      libCountTail: (lib.length === 1 ? " guide matches " : " guides match ") + "\u201c" + libQ.trim() + "\u201d",
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, libQ, recIn, recAb]);
  const { libTabs, libSearching, libShowIndia, libShowAbroad, libJourney, libGroups, libResults, libEmpty, libCount, libCountTail } = v;
  const onLibSearch = (e) => setParam("q", e.target.value);
  const onLibClear = () => setParam("q", "");
  const goWizard = () => {
    const to = "/counselling/profile";
    if (isAuthenticated) navigate(to);
    else openAuth({ reason: "counselling", next: to });
  };
  const goMatchesFull = () => navigate("/counselling/counsellors");

  return (
    <CounsellingShell crumb=" / Guides" board>
      <div className="lb2">
        <header className="lb2-head">
          <h1 className="sc-h1" style={{ margin: "0 0 6px" }}>
            Career Guidance Library
          </h1>
          <p className="lb2-intro">
            Short, practical guides for students and parents. Each one takes 2–5 minutes to read.
          </p>
          <div className="lb2-tools">
            <div className="ex-reg" role="group" aria-label="Where do you want to study?">
              {(libTabs || []).map((t, tIdx) => (<React.Fragment key={tIdx}>
                <button type="button" className={t.cls2} aria-pressed={t.sel} onClick={t.onClick}>
                  <span className="sc-interp">{t.label2}</span>
                </button>
              </React.Fragment>))}
            </div>
            <div className="lb2-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7">
                </circle>
                <path d="m21 21-4.3-4.3">
                </path>
              </svg>
              <label htmlFor="lib-q" className="hx-vh">
                Search all guides
              </label>
              <input id="lib-q" placeholder="Search guides — e.g. NEET, visa" value={libQ} onChange={onLibSearch} />
              {!!(libSearching) && (<>
                <button type="button" className="lb-clear" onClick={onLibClear}>
                  Clear
                </button>
              </>)}
            </div>
          </div>
        </header>
        <div className="lb2-grid">
          <div className="lb2-main">
            {!!(libSearching) && (<>
              <section className="lb2-panel">
                <div className="lb2-ph">
                  <h2>
                    <span className="sc-interp">{libCount}</span><span className="sc-interp">{libCountTail}</span>
                  </h2>
                </div>
                <div className="lb2-rows">
                  {(libResults || []).map((g, gIdx) => (<React.Fragment key={gIdx}>
                    <button type="button" className={g.rowCls} onClick={() => navigate(g.to)}>
                      <span className="lr-ic" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d={g.ip}>
                          </path>
                        </svg>
                      </span>
                      <span className="lr-main">
                        <span className="lr-top">
                          <span className="lr-k">
                            <span className="sc-interp">{g.kicker}</span>
                          </span>
                          {!!(g.rec) && (<>
                            <span className="lr-rec">
                              Recommended for you
                            </span>
                          </>)}
                        </span>
                        <span className="lr-t">
                          <span className="sc-interp">{g.title}</span>
                        </span>
                        <span className="lr-d">
                          <span className="sc-interp">{g.blurb}</span>
                        </span>
                      </span>
                      <span className="lr-meta">
                        <span className="lr-time">
                          <span className="sc-interp">{g.readLabel}</span>
                        </span>
                        <span className="lr-go" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 6l6 6-6 6">
                            </path>
                          </svg>
                        </span>
                      </span>
                    </button>
                  </React.Fragment>))}
                </div>
                {!!(libEmpty) && (<>
                  <div className="lb2-empty">
                    <b>
                      No guides match.
                    </b>
                    {" "}Try a shorter word like "exam", "stream" or "visa".
                  </div>
                </>)}
              </section>
            </>)}
            {!!(libShowIndia) && (<>
              <section className="lb2-panel">
                <div className="lb2-ph">
                  <h2>
                    Your guide for every stage
                  </h2>
                  <p>
                    Start with the guide for your class, then read ahead when you're ready.
                  </p>
                </div>
                <div className="lb2-rows lb2-rail">
                  {(libJourney || []).map((g, gIdx) => (<React.Fragment key={gIdx}>
                    <button type="button" className={g.rowCls} onClick={() => navigate(g.to)}>
                      <span className="lr-n" aria-hidden="true">
                        <span className="sc-interp">{g.n}</span>
                      </span>
                      <span className="lr-main">
                        <span className="lr-top">
                          <span className="lr-k">
                            <span className="sc-interp">{g.kicker}</span>
                          </span>
                          {!!(g.rec) && (<>
                            <span className="lr-rec">
                              Recommended for you
                            </span>
                          </>)}
                        </span>
                        <span className="lr-t">
                          <span className="sc-interp">{g.title}</span>
                        </span>
                        <span className="lr-d">
                          <span className="sc-interp">{g.blurb}</span>
                        </span>
                      </span>
                      <span className="lr-meta">
                        <span className="lr-time">
                          <span className="sc-interp">{g.readLabel}</span>
                        </span>
                        <span className="lr-go" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 6l6 6-6 6">
                            </path>
                          </svg>
                        </span>
                      </span>
                    </button>
                  </React.Fragment>))}
                </div>
              </section>
            </>)}
            {!!(libShowAbroad) && (<>
              {(libGroups || []).map((gr, grIdx) => (<React.Fragment key={grIdx}>
                <section className="lb2-panel">
                  <div className="lb2-ph">
                    <h2>
                      <span className="lb2-step">
                        {"Step "}<span className="sc-interp">{gr.n}</span>
                      </span>
                      <span className="sc-interp">{gr.title}</span>
                    </h2>
                    <p>
                      <span className="sc-interp">{gr.sub}</span>
                    </p>
                  </div>
                  <div className="lb2-rows">
                    {(gr.cards || []).map((g, gIdx) => (<React.Fragment key={gIdx}>
                      <button type="button" className={g.rowCls} onClick={() => navigate(g.to)}>
                        <span className="lr-ic" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d={g.ip}>
                            </path>
                          </svg>
                        </span>
                        <span className="lr-main">
                          <span className="lr-top">
                            <span className="lr-k">
                              <span className="sc-interp">{g.kicker}</span>
                            </span>
                            {!!(g.rec) && (<>
                              <span className="lr-rec">
                                Recommended for you
                              </span>
                            </>)}
                          </span>
                          <span className="lr-t">
                            <span className="sc-interp">{g.title}</span>
                          </span>
                          <span className="lr-d">
                            <span className="sc-interp">{g.blurb}</span>
                          </span>
                        </span>
                        <span className="lr-meta">
                          <span className="lr-time">
                            <span className="sc-interp">{g.readLabel}</span>
                          </span>
                          <span className="lr-go" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M9 6l6 6-6 6">
                              </path>
                            </svg>
                          </span>
                        </span>
                      </button>
                    </React.Fragment>))}
                  </div>
                </section>
              </React.Fragment>))}
            </>)}
          </div>
          <aside className="lb2-side">
            <div className="lb2-aside">
              <span className="lb2-aside-ic" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10">
                  </circle>
                  <path d="m16 8-2.5 5.5L8 16l2.5-5.5z">
                  </path>
                </svg>
              </span>
              <h3>
                Not sure which guide fits?
              </h3>
              <p>
                Answer a few questions and get a personal career report for India or abroad.
              </p>
              <button type="button" className="lb2-btn" onClick={goWizard}>
                Get my free report
              </button>
            </div>
            <div className="lb2-aside soft">
              <span className="lb2-aside-ic" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">
                  </path>
                </svg>
              </span>
              <h3>
                Prefer to talk it through?
              </h3>
              <p>
                Book a free 1:1 video session with a counsellor who knows your stream.
              </p>
              <button type="button" className="lb2-link" onClick={goMatchesFull}>
                Find a counsellor →
              </button>
            </div>
          </aside>
        </div>
      </div>
    </CounsellingShell>
  );
}
