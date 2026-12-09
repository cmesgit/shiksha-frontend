// PLACEMENT: src/counselling/CareerDetailPage.jsx
//
// The full career profile at /counselling/careers/:key — sticky header,
// India/Abroad switch, five tabs (Overview · Specialisations · Exams & Prep
// · Colleges · Jobs & Salary) and the role drawer.
//
// 🔴 Rebuilt 2026-12-09 on the v3 board's OWN markup and logic. The old
// page was a hand-written approximation of an earlier board and drifted on
// structure, copy and every size/colour. Now:
//   * the JSX below is the board's `CAREER FULL DETAIL` template converted
//     mechanically (dc template → JSX; inline styles kept as the board has
//     them — this screen is inline-styled on the board itself);
//   * the view-model is ./careerFullVM.js, the board's own code, verbatim;
//   * the data is the board's: careerFullDetail / careerDetail /
//     careerColleges / degreeInfo (byte-identical copies), plus
//     careerPathMeta, careerSubjects and careerAbroadFull (the board's
//     files, added for this page).
// Only the wiring differs: back/counsellor/admissions buttons go to real
// routes, and where the visitor came from arrives as router state.
//
// To change this screen, re-convert from the board rather than editing the
// markup by hand — that is how the previous version drifted.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import { toCareerKey } from "./careerVocab";
import { CAREER_DETAIL } from "./data/careerDetail";
import { buildCareerFull } from "./careerFullVM";

// Where the visitor came from, set by the linking page as router state
// `{ from }`. A direct visit behaves like arriving from Study in India.
const FROM = {
  "hub-india": { cfFrom: "hub", hubReg: "india" },
  "hub-abroad": { cfFrom: "hub", hubReg: "abroad" },
  path: { cfFrom: "", hubReg: "india" },
};

// The board's career header is sticky at top:0 and its tab strip at 66px —
// under the board's own (non-fixed) header. Ours is position:fixed and
// 72–118px tall (announcement bar, breakpoint, scrolled state), so both
// would slide underneath it. Measure the live spacer, as AboutUs.jsx does,
// and counselling.css adds it to both offsets via --cf-header-h.
function useHeaderOffset(ref) {
  useEffect(() => {
    const root = ref.current;
    const spacer = document.querySelector(".skn-spacer");
    if (!root || !spacer) return undefined;
    const apply = () => {
      const h = Math.round(spacer.getBoundingClientRect().height);
      if (h > 0) root.style.setProperty("--cf-header-h", `${h}px`);
    };
    apply();
    if (!("ResizeObserver" in window)) {
      window.addEventListener("resize", apply, { passive: true });
      return () => window.removeEventListener("resize", apply);
    }
    const ro = new ResizeObserver(apply);
    ro.observe(spacer);
    return () => ro.disconnect();
  }, [ref]);
}

export default function CareerDetailPage() {
  const { key } = useParams();
  return <CareerDetailReader key={key} careerSlug={key} />;
}

function CareerDetailReader({ careerSlug }) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = FROM[location.state?.from] || FROM["hub-india"];
  const careerKey = useMemo(() => toCareerKey(careerSlug), [careerSlug]);

  const [st, setSt] = useState(() => ({
    careerFullTab: "overview",
    collegeRegion: from.hubReg === "abroad" ? "abroad" : "india",
    viewedTabs: ["overview"],
    collegeTypeFilter: "All",
    collegeSort: "rank",
    expandedDegree: null,
    roleDetailSel: null,
    admissionsModal: null,
  }));
  const set = (patch) => setSt((s) => ({ ...s, ...patch }));
  const shellRef = useRef(null);
  useHeaderOffset(shellRef);

  useEffect(() => { window.scrollTo(0, 0); }, [careerSlug]);

  if (!careerKey || !CAREER_DETAIL[careerKey]) {
    return (
      <CounsellingShell crumb=" / Careers" board>
        <div className="sc-empty">
          <b>We couldn&apos;t find that career.</b><br />
          The link may be mistyped or out of date. All thirty careers are listed on Study in India.<br />
          <Link className="sc-btn" style={{ marginTop: 12 }} to="/counselling/india?tab=careers">Browse careers →</Link>
        </div>
      </CounsellingShell>
    );
  }

  const S = {
    ...st,
    careerFullKey: careerKey,
    cfFrom: from.cfFrom,
    hubReg: from.hubReg,
    cameFromDash: false,
    path: null,
    locations: [],
    profileComplete: false,
  };
  const careerFull = buildCareerFull(S, set);
  // The board's admissions buttons open design artboards; ours go to the
  // site's own admission pages.
  const ADM = { india: "/admission/india", abroad: "/admission/abroad" };
  const reg = S.collegeRegion === "abroad" ? "abroad" : "india";
  careerFull.openAdmissionsIndia = () => navigate(ADM.india);
  careerFull.openAdmissionsAbroad = () => navigate(ADM.abroad);
  careerFull.exploreMainTo = ADM[reg];
  careerFull.exploreAltTo = ADM[reg === "abroad" ? "india" : "abroad"];

  const isCareerFull = true;
  const stopProp = (e) => e.stopPropagation();
  const goMatchesFull = () => navigate("/counselling/counsellors");
  const goBackFromFull = () => {
    if (S.cfFrom === "hub") navigate(`/counselling/${S.hubReg}?tab=careers`);
    else navigate("/counselling/path");
  };
  const backFromFullLabel = S.cfFrom === "hub"
    ? (S.hubReg === "abroad" ? "← Study abroad" : "← Study in India")
    : "← Back";
  const crumb = ` / ${S.cfFrom === "hub" ? (S.hubReg === "abroad" ? "Study abroad" : "Study in India") : "My report"} / ${careerFull.title}`;

  return (
    <CounsellingShell crumb={crumb} board>
      <div className="stu-shell-content" ref={shellRef}>
          {/* ════ CAREER FULL DETAIL ════ */}
          {!!(isCareerFull) && (<>
            {!!(careerFull.admissionsModalOpen) && (<>
              <div className="lm-overlay" onClick={careerFull.closeAdmissionsModal}>
                <div className="lm" onClick={stopProp} style={{ maxWidth: "420px", textAlign: "center" }}>
                  <button className="lm-close" onClick={careerFull.closeAdmissionsModal}>
                    ×
                  </button>
                  <h2 style={{ fontSize: "19px", margin: "10px 0 8px" }}>
                    <span className="sc-interp">{careerFull.admissionsModalTitle}</span>
                  </h2>
                  <p className="lm-sub" style={{ marginBottom: "18px" }}>
                    <span className="sc-interp">{careerFull.admissionsModalBody}</span>
                  </p>
                  <button className="sc-btn" style={{ width: "100%", justifyContent: "center" }} onClick={careerFull.closeAdmissionsModal}>
                    Got it
                  </button>
                </div>
              </div>
            </>)}
            {/* Portalled to <body> and lifted over the site's fixed header
              (z-index 1000) — on the board nothing sits above the drawer.
              .ccb keeps the board stylesheet in scope out there. */}
          {careerFull.roleDetailOpen && createPortal(
            <div className="ccb" style={{ position: "relative", zIndex: 1100 }}>
              <div style={{ position: "fixed", inset: "0", background: "rgba(10,20,14,.45)", zIndex: "200" }} onClick={careerFull.roleDetail.close}>
                <div style={{ position: "fixed", top: "0", right: "0", bottom: "0", background: "#fff", width: "min(520px,100vw)", maxWidth: "100vw", boxShadow: "-8px 0 32px rgba(10,20,14,.18)", overflowY: "auto", display: "flex", flexDirection: "column" }} onClick={stopProp}>
                  <div style={{ position: "sticky", top: "0", zIndex: "1", background: "#fff", borderBottom: "1px solid rgba(18,45,30,.08)", padding: "22px 26px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "14px" }}>
                    <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", minWidth: "0" }}>
                      <span style={{ flex: "none", fontSize: "22px", lineHeight: "1.3" }}>
                        <span className="sc-interp">{careerFull.roleDetail.icon}</span>
                      </span>
                      <div style={{ minWidth: "0" }}>
                        <div style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em", marginBottom: "4px" }}>
                          <span className="sc-interp">{careerFull.roleDetail.kicker}</span>
                        </div>
                        <div style={{ font: "700 19px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.3px" }}>
                          <span className="sc-interp">{careerFull.roleDetail.title}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={careerFull.roleDetail.close} style={{ flex: "none", width: "30px", height: "30px", borderRadius: "8px", border: "1px solid rgba(18,45,30,.14)", background: "none", color: "rgba(20,32,26,.5)", font: "600 16px sans-serif", cursor: "pointer", lineHeight: "1" }}>
                      ×
                    </button>
                  </div>
                  <div style={{ padding: "24px 26px 40px" }}>
                    <p style={{ font: "400 13.5px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)", margin: "0 0 20px" }}>
                      <span className="sc-interp">{careerFull.roleDetail.summary}</span>
                    </p>
                    {!!(careerFull.roleDetail.demand) && (<>
                      <div style={{ display: "flex", gap: "28px", marginBottom: "22px", padding: "14px 16px", background: "#f4f7f4", borderRadius: "10px" }}>
                        <div>
                          <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                            Demand
                          </div>
                          <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a" }}>
                            <span className="sc-interp">{careerFull.roleDetail.demand}</span>
                          </div>
                        </div>
                        <div>
                          <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                            Typical salary
                          </div>
                          <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a" }}>
                            <span className="sc-interp">{careerFull.roleDetail.salary}</span>
                          </div>
                        </div>
                      </div>
                    </>)}
                    {!!(careerFull.roleDetail.workDesc) && (<>
                      <div style={{ marginBottom: "22px" }}>
                        <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "8px", letterSpacing: "-.1px" }}>
                          What the work involves
                        </div>
                        <p style={{ font: "400 13px/1.75 'Poppins',sans-serif", color: "rgba(20,32,26,.65)", margin: "0" }}>
                          <span className="sc-interp">{careerFull.roleDetail.workDesc}</span>
                        </p>
                      </div>
                    </>)}
                    {!!(careerFull.roleDetail.outlook) && (<>
                      <div style={{ marginBottom: "22px", borderLeft: "2px solid #125027", paddingLeft: "14px" }}>
                        <div style={{ font: "700 12px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "4px" }}>
                          Outlook
                        </div>
                        <p style={{ font: "400 13px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)", margin: "0" }}>
                          <span className="sc-interp">{careerFull.roleDetail.outlook}</span>
                        </p>
                      </div>
                    </>)}
                    <div style={{ marginBottom: "22px" }}>
                      <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "14px", letterSpacing: "-.1px" }}>
                        How to get there
                      </div>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        {(careerFull.roleDetail.pathSteps || []).map((ps, psIdx) => (<React.Fragment key={psIdx}>
                          <div style={{ position: "relative", borderLeft: "2px solid rgba(18,80,39,.15)", marginLeft: "4px", padding: "0 0 18px 18px" }}>
                            <span style={{ position: "absolute", left: "-5px", top: "1px", width: "8px", height: "8px", borderRadius: "50%", background: "#125027" }}>
                            </span>
                            <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a", marginBottom: "2px" }}>
                              <span className="sc-interp">{ps.label}</span>
                            </div>
                            <div style={{ font: "400 12.5px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.65)" }}>
                              <span className="sc-interp">{ps.detail}</span>
                            </div>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                    {!!(careerFull.roleDetail.subjects.length) && (<>
                      <div style={{ marginBottom: "22px" }}>
                        <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "10px", letterSpacing: "-.1px" }}>
                          Core skills & subjects
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          {(careerFull.roleDetail.subjects || []).map((s, sIdx) => (<React.Fragment key={sIdx}>
                            <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                              <span className="sc-interp">{s}</span>
                            </span>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </>)}
                    {!!(careerFull.roleDetail.recruiters.length) && (<>
                      <div style={{ marginBottom: "22px" }}>
                        <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "10px", letterSpacing: "-.1px" }}>
                          Who hires for this
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          {(careerFull.roleDetail.recruiters || []).map((rec, recIdx) => (<React.Fragment key={recIdx}>
                            <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                              <span className="sc-interp">{rec}</span>
                            </span>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </>)}
                    {!!(careerFull.roleDetail.relatedRoles.length) && (<>
                      <div style={{ marginBottom: "24px" }}>
                        <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "10px", letterSpacing: "-.1px" }}>
                          Related roles
                        </div>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          {(careerFull.roleDetail.relatedRoles || []).map((rr, rrIdx) => (<React.Fragment key={rrIdx}>
                            <button onClick={rr.openRole} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "9px 0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", borderBottom: "1px solid rgba(18,45,30,.06)", font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                              <span className="sc-interp">{rr.title}</span>
                              <span style={{ color: "#125027", fontWeight: "600" }}>
                                →
                              </span>
                            </button>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </>)}
                    <button className="sc-btn sm" onClick={goMatchesFull} style={{ borderRadius: "8px", width: "100%" }}>
                      Talk to a counsellor about this →
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )}
            <div className="dsh" style={{ padding: "0", background: "#fff" }}>
              <div style={{ position: "sticky", top: "0", zIndex: "40", background: "#fff", borderBottom: "1px solid rgba(18,45,30,.08)", padding: "16px clamp(14px,2.5vw,28px)", display: "flex", alignItems: "center", gap: "16px" }}>
                <button onClick={goBackFromFull} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "1px solid rgba(18,45,30,.16)", borderRadius: "7px", padding: "7px 12px", font: "600 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.6)", cursor: "pointer", flex: "none", whiteSpace: "nowrap" }}>
                  <span className="sc-interp">{backFromFullLabel}</span>
                </button>
                <div style={{ flex: "1", minWidth: "0" }}>
                  <div style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em" }}>
                    <span className="sc-interp">{careerFull.streamLabel}</span>
                  </div>
                  <div style={{ font: "700 17px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <span className="sc-interp">{careerFull.title}</span>
                  </div>
                </div>
                {!!(careerFull.regDecided) && (<>
                  <span className={careerFull.regPillCls}>
                    <span className="sc-interp">{careerFull.regPill}</span>
                  </span>
                </>)}
                {!!(careerFull.regOpen) && (<>
                  <div className="rep-tabs sm" role="tablist" aria-label="Show this career for India or abroad" style={{ flex: "none" }}>
                    {(careerFull.cRegTabs || []).map((t, tIdx) => (<React.Fragment key={tIdx}>
                      <button className={t.cls} role="tab" aria-selected={t.sel} onClick={t.onClick}>
                        <span className="sc-interp">{t.label}</span>
                      </button>
                    </React.Fragment>))}
                  </div>
                </>)}
                <button className="sc-btn sm" onClick={goMatchesFull} style={{ borderRadius: "8px", flex: "none" }}>
                  Find a counsellor →
                </button>
              </div>
              {!!(careerFull.isAbroadView) && (<>
                <div className="ab-banner">
                  <span className="sc-interp">{careerFull.abBannerText}</span>
                </div>
              </>)}
              <div className="cftab-bar" style={{ background: "#fff", borderBottom: "1px solid rgba(18,45,30,.08)", position: "sticky", top: "66px", zIndex: "39", padding: "10px clamp(14px,2.5vw,28px)" }}>
                <div style={{ display: "flex", gap: "3px", background: "#f1f4f0", borderRadius: "11px", padding: "4px", minWidth: "max-content" }}>
                  <button className={careerFull.tabOverviewCls} onClick={careerFull.goTabOverview}>
                    Overview
                  </button>
                  <button className={careerFull.tabBranchesCls} onClick={careerFull.goTabBranches}>
                    <span className="sc-interp">{careerFull.branchesLabel}</span>
                  </button>
                  <button className={careerFull.tabExamsCls} onClick={careerFull.goTabExams}>
                    Exams & Prep
                  </button>
                  <button className={careerFull.tabCollegesCls} onClick={careerFull.goTabColleges}>
                    Colleges
                  </button>
                  <button className={careerFull.tabCareersCls} onClick={careerFull.goTabCareers}>
                    Jobs & Salary
                  </button>
                </div>
              </div>
              <div style={{ maxWidth: "920px", margin: "0 auto", padding: "clamp(20px,3vw,36px) clamp(14px,2.5vw,28px) 64px" }}>
                {/* OVERVIEW TAB */}
                {!!(careerFull.isTabOverview) && (<>
                  <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
                    <div style={{ font: "500 13px/1.5 'Poppins',sans-serif", color: "rgba(20,32,26,.6)" }}>
                      <span className="sc-interp">{careerFull.whoFor}</span>
                    </div>
                    {!!(careerFull.hasSubj) && (<>
                      <div className="cf-subj">
                        <span className="cf-subj-ic" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z">
                            </path>
                          </svg>
                        </span>
                        <div>
                          <span className="cf-subj-k">
                            <span className="sc-interp">{careerFull.subjLabel}</span>
                          </span>
                          <b>
                            <span className="sc-interp">{careerFull.subjShort}</span>
                          </b>
                          <span className="cf-subj-d">
                            <span className="sc-interp">{careerFull.subjLong}</span>
                          </span>
                        </div>
                      </div>
                    </>)}
                    {/* Key stats */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "10px" }}>
                      {(careerFull.overviewStats || []).map((st, stIdx) => (<React.Fragment key={stIdx}>
                        <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "11px", padding: "14px 16px", background: "#fbfcfb" }}>
                          <div style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em", marginBottom: "7px" }}>
                            <span className="sc-interp">{st.label}</span>
                          </div>
                          <div style={{ font: "700 17px 'Montserrat',sans-serif", color: "#125027", letterSpacing: "-.3px", fontSize: "15px" }}>
                            <span className="sc-interp">{st.value}</span>
                          </div>
                        </div>
                      </React.Fragment>))}
                    </div>
                    {/* Quick facts */}
                    <div className="cf-qf" style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "18px 20px" }}>
                      <div style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em", marginBottom: "14px" }}>
                        Quick facts
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "20px" }}>
                        <div>
                          <div style={{ font: "600 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)", marginBottom: "9px" }}>
                            <span className="sc-interp">{careerFull.L.degrees}</span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                            {(careerFull.degrees || []).map((d, dIdx) => (<React.Fragment key={dIdx}>
                              <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                                <span className="sc-interp">{d}</span>
                              </span>
                            </React.Fragment>))}
                          </div>
                        </div>
                        <div>
                          <div style={{ font: "600 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)", marginBottom: "9px" }}>
                            <span className="sc-interp">{careerFull.L.exams}</span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                            {(careerFull.examNames || []).map((e, eIdx) => (<React.Fragment key={eIdx}>
                              <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                                <span className="sc-interp">{e}</span>
                              </span>
                            </React.Fragment>))}
                          </div>
                        </div>
                        <div>
                          <div style={{ font: "600 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)", marginBottom: "9px" }}>
                            Skills to build
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                            {(careerFull.skills || []).map((s, sIdx) => (<React.Fragment key={sIdx}>
                              <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                                <span className="sc-interp">{s}</span>
                              </span>
                            </React.Fragment>))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h2 style={{ font: "700 20px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 10px", letterSpacing: "-.3px" }}>
                        {"What is "}<span className="sc-interp">{careerFull.title}</span>?
                      </h2>
                      <p style={{ font: "400 14.5px/1.8 'Poppins',sans-serif", color: "rgba(20,32,26,.7)", margin: "0", textWrap: "pretty" }}>
                        <span className="sc-interp">{careerFull.intro}</span>
                      </p>
                    </div>
                    <div style={{ borderLeft: "2px solid #125027", paddingLeft: "16px" }}>
                      <div style={{ font: "500 14.5px/1.6 'Poppins',sans-serif", color: "#14201a", fontStyle: "normal" }}>
                        <span className="sc-interp">{careerFull.tagline}</span>
                      </div>
                    </div>
                    <div>
                      <h3 style={{ font: "700 14px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 8px", letterSpacing: "-.1px" }}>
                        Career outlook
                      </h3>
                      <p style={{ font: "400 13.5px/1.75 'Poppins',sans-serif", color: "rgba(20,32,26,.65)", margin: "0", textWrap: "pretty" }}>
                        <span className="sc-interp">{careerFull.outlook}</span>
                      </p>
                    </div>
                    <div>
                      <h3 style={{ font: "700 14px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 12px", letterSpacing: "-.1px" }}>
                        A day in the life
                      </h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "11px" }}>
                        {(careerFull.dayInLife || []).map((d, dIdx) => (<React.Fragment key={dIdx}>
                          <div style={{ display: "flex", gap: "11px", alignItems: "flex-start" }}>
                            <span style={{ color: "#125027", flex: "none", font: "700 13px 'Poppins',sans-serif", lineHeight: "1.6" }}>
                              ·
                            </span>
                            <span style={{ font: "400 13.5px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                              <span className="sc-interp">{d}</span>
                            </span>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "24px" }}>
                      <div>
                        <h3 style={{ font: "700 14px 'Montserrat',sans-serif", color: "#125027", margin: "0 0 10px", letterSpacing: "-.1px" }}>
                          Why it works
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
                          {(careerFull.pros || []).map((pr, prIdx) => (<React.Fragment key={prIdx}>
                            <div style={{ display: "flex", gap: "9px", alignItems: "flex-start" }}>
                              <span style={{ color: "#125027", flex: "none", font: "700 12px 'Poppins',sans-serif", lineHeight: "1.6" }}>
                                +
                              </span>
                              <span style={{ font: "400 13px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                                <span className="sc-interp">{pr}</span>
                              </span>
                            </div>
                          </React.Fragment>))}
                        </div>
                      </div>
                      <div>
                        <h3 style={{ font: "700 14px 'Montserrat',sans-serif", color: "rgba(20,32,26,.55)", margin: "0 0 10px", letterSpacing: "-.1px" }}>
                          Worth knowing
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
                          {(careerFull.cons || []).map((co, coIdx) => (<React.Fragment key={coIdx}>
                            <div style={{ display: "flex", gap: "9px", alignItems: "flex-start" }}>
                              <span style={{ color: "rgba(20,32,26,.4)", flex: "none", font: "700 12px 'Poppins',sans-serif", lineHeight: "1.6" }}>
                                −
                              </span>
                              <span style={{ font: "400 13px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                                <span className="sc-interp">{co}</span>
                              </span>
                            </div>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>)}
                {/* BRANCHES TAB */}
                {!!(careerFull.isTabBranches) && (<>
                  <div style={{ display: "flex", flexDirection: "column", gap: "34px" }}>
                    {!!(careerFull.degreeCards.length) && (<>
                      <div>
                        <div style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em", marginBottom: "6px" }}>
                          Degree programmes
                        </div>
                        <p style={{ font: "400 13px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.55)", margin: "0 0 16px", maxWidth: "600px" }}>
                          The broad degree you'd enrol for. Expand a card to see the specialisations offered within it.
                        </p>
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          {(careerFull.degreeCards || []).map((dg, dgIdx) => (<React.Fragment key={dgIdx}>
                            <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", overflow: "hidden" }}>
                              <button onClick={dg.toggle} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "18px 22px", cursor: "pointer", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "14px" }}>
                                <div style={{ minWidth: "0" }}>
                                  <div style={{ display: "flex", alignItems: "baseline", gap: "9px", flexWrap: "wrap", marginBottom: "2px" }}>
                                    <span style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.2px" }}>
                                      <span className="sc-interp">{dg.name}</span>
                                    </span>
                                    {!!(dg.duration) && (<>
                                      <span style={{ font: "600 11px 'Poppins',sans-serif", color: "#125027", background: "rgba(18,80,39,.07)", borderRadius: "5px", padding: "2px 8px" }}>
                                        <span className="sc-interp">{dg.duration}</span>
                                      </span>
                                    </>)}
                                  </div>
                                  {!!(dg.full) && (<>
                                    <div style={{ font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)" }}>
                                      <span className="sc-interp">{dg.full}</span>
                                    </div>
                                  </>)}
                                </div>
                                {!!(dg.hasExpandable) && (<>
                                  <span style={{ flex: "none", font: "600 12px 'Poppins',sans-serif", color: "#125027", display: "flex", alignItems: "center", gap: "5px", whiteSpace: "nowrap", paddingTop: "2px" }}>
                                    <span className="sc-interp">{dg.toggleBtnLabel}</span>
                                    <span style={{ fontSize: "10px" }}>
                                      <span className="sc-interp">{dg.chevron}</span>
                                    </span>
                                  </span>
                                </>)}
                              </button>
                              <div style={{ padding: "0 22px 18px" }}>
                                <p style={{ font: "400 13px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.65)", margin: "0", maxWidth: "660px" }}>
                                  <span className="sc-interp">{dg.about}</span>
                                </p>
                              </div>
                              {!!(dg.isOpen) && (<>
                                <div style={{ background: "#f9faf8", borderTop: "1px solid rgba(18,45,30,.08)", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "20px" }}>
                                  {!!(dg.hasSpecializations) && (<>
                                    <div>
                                      <div style={{ font: "600 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "10px" }}>
                                        Specialisations within this degree
                                      </div>
                                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "12px" }}>
                                        {(dg.specializations || []).map((sp, spIdx) => (<React.Fragment key={spIdx}>
                                          <div style={{ background: "#fff", border: "1px solid rgba(18,45,30,.08)", borderRadius: "9px", padding: "11px 13px" }}>
                                            <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a", marginBottom: "3px" }}>
                                              <span className="sc-interp">{sp.name}</span>
                                            </div>
                                            <div style={{ font: "400 12px/1.5 'Poppins',sans-serif", color: "rgba(20,32,26,.6)" }}>
                                              <span className="sc-interp">{sp.desc}</span>
                                            </div>
                                          </div>
                                        </React.Fragment>))}
                                      </div>
                                    </div>
                                  </>)}
                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "20px" }}>
                                    <div>
                                      <div style={{ font: "600 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "9px" }}>
                                        What you'll study
                                      </div>
                                      <p style={{ font: "400 12px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.68)", margin: "0" }}>
                                        <span className="sc-interp">{dg.subjectsLine}</span>
                                      </p>
                                    </div>
                                    <div>
                                      <div style={{ font: "600 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "9px" }}>
                                        Career options after this degree
                                      </div>
                                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                        {(dg.careerOptions || []).map((co, coIdx) => (<React.Fragment key={coIdx}>
                                          <div>
                                            <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                              <span className="sc-interp">{co.title}</span>
                                            </div>
                                            <div style={{ font: "400 12px/1.55 'Poppins',sans-serif", color: "rgba(20,32,26,.6)", marginTop: "2px" }}>
                                              <span className="sc-interp">{co.desc}</span>
                                            </div>
                                          </div>
                                        </React.Fragment>))}
                                      </div>
                                    </div>
                                  </div>
                                  {!!(dg.entryExams) && (<>
                                    <div style={{ borderLeft: "2px solid #125027", paddingLeft: "12px", font: "500 12.5px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.72)" }}>
                                      <b style={{ fontWeight: "700" }}>
                                        <span className="sc-interp">{careerFull.L.route}</span>
                                      </b>
                                      {" "}<span className="sc-interp">{dg.entryExams}</span>{" — see the Exams & Prep tab for eligibility and cutoffs."}
                                    </div>
                                  </>)}
                                  {!!(dg.entryExams) && (<>
                                    <div style={{ borderLeft: "2px solid #125027", paddingLeft: "12px", font: "500 12.5px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.72)" }}>
                                      <b style={{ fontWeight: "700" }}>
                                        <span className="sc-interp">{careerFull.L.route}</span>
                                      </b>
                                      {" "}<span className="sc-interp">{dg.entryExams}</span>{" — see the Exams & Prep tab for eligibility and cutoffs."}
                                    </div>
                                  </>)}
                                  {!!(dg.further) && (<>
                                    <div style={{ borderLeft: "2px solid #125027", paddingLeft: "12px", font: "500 12.5px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.72)" }}>
                                      <b style={{ fontWeight: "700" }}>
                                        Further study:
                                      </b>
                                      {" "}<span className="sc-interp">{dg.further}</span>
                                    </div>
                                  </>)}
                                </div>
                              </>)}
                            </div>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </>)}
                    <div>
                      <div style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em", marginBottom: "6px" }}>
                        <span className="sc-interp">{careerFull.branchSectionTitle}</span>
                      </div>
                      <p style={{ font: "400 13px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.55)", margin: "0 0 16px", maxWidth: "600px" }}>
                        <span className="sc-interp">{careerFull.branchSectionDesc}</span>
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                        {(careerFull.branches || []).map((b, bIdx) => (<React.Fragment key={bIdx}>
                          <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px" }}>
                            {!!(b.hasOwnName) && (<>
                              <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap", marginBottom: "6px" }}>
                                <span style={{ fontSize: "17px", lineHeight: "1" }}>
                                  <span className="sc-interp">{b.icon}</span>
                                </span>
                                <div style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.2px" }}>
                                  <span className="sc-interp">{b.name}</span>
                                </div>
                              </div>
                              <div style={{ font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)", marginBottom: "10px" }}>
                                <span className="sc-interp">{b.demand}</span>{" demand · "}<span className="sc-interp">{b.salary}</span>
                              </div>
                            </>)}
                            <p style={{ font: "400 13.5px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)", margin: "0 0 14px", maxWidth: "640px" }}>
                              <span className="sc-interp">{b.about}</span>
                            </p>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "16px" }}>
                              {!!(b.subjects.length) && (<>
                                <div>
                                  <div style={{ font: "600 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "7px" }}>
                                    <span className="sc-interp">{b.subjectsLabel}</span>
                                  </div>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                    {(b.subjects || []).map((s, sIdx) => (<React.Fragment key={sIdx}>
                                      <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 11.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.68)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "6px", padding: "4px 9px", lineHeight: "1.3" }}>
                                        <span className="sc-interp">{s}</span>
                                      </span>
                                    </React.Fragment>))}
                                  </div>
                                </div>
                              </>)}
                              <div>
                                <div style={{ font: "600 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "8px" }}>
                                  Job roles
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                  {(b.roles || []).map((r, rIdx) => (<React.Fragment key={rIdx}>
                                    <button onClick={r.openRole} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "8px 0", cursor: "pointer", display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "10px", borderBottom: "1px solid rgba(18,45,30,.06)" }}>
                                      <div style={{ minWidth: "0" }}>
                                        <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                          <span className="sc-interp">{r.title}</span>
                                        </div>
                                        {!!(r.desc) && (<>
                                          <div style={{ font: "400 12px/1.55 'Poppins',sans-serif", color: "rgba(20,32,26,.6)", marginTop: "2px" }}>
                                            <span className="sc-interp">{r.desc}</span>
                                          </div>
                                        </>)}
                                      </div>
                                      <span style={{ flex: "none", font: "600 11px 'Poppins',sans-serif", color: "#125027", whiteSpace: "nowrap" }}>
                                        Details →
                                      </span>
                                    </button>
                                  </React.Fragment>))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                  </div>
                </>)}
                {/* EXAMS & PREP TAB */}
                {!!(careerFull.isTabExams) && (<>
                  <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "14px" }}>
                        <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0", letterSpacing: "-.1px" }}>
                          <span className="sc-interp">{careerFull.L.examHeading}</span>
                        </h3>
                        <span style={{ font: "600 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".09em" }}>
                          <span className="sc-interp">{careerFull.examCount}</span>{" "}<span className="sc-interp">{careerFull.L.examUnit}</span>
                        </span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                        {(careerFull.exams || []).map((ex, exIdx) => (<React.Fragment key={exIdx}>
                          <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "18px 22px" }}>
                            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginBottom: "3px" }}>
                              <div style={{ font: "700 14px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.1px" }}>
                                <span className="sc-interp">{ex.name}</span>
                              </div>
                              <span style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                <span title="Indicative — based on exam level, not official selectivity data" style={{ font: "600 10.5px 'Poppins',sans-serif", color: "#a35b00", background: "rgba(255,142,1,.1)", borderRadius: "5px", padding: "2px 8px", whiteSpace: "nowrap", cursor: "help" }}>
                                  <span className="sc-interp">{ex.difficulty}</span>{" ⓘ"}
                                </span>
                                <span style={{ font: "500 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", whiteSpace: "nowrap" }}>
                                  <span className="sc-interp">{ex.level}</span>
                                </span>
                              </span>
                            </div>
                            <div style={{ font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)", marginBottom: "14px" }}>
                              <span className="sc-interp">{ex.full}</span>{" · by "}<span className="sc-interp">{ex.by}</span>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: "12px", padding: "12px 0", borderTop: "1px solid rgba(18,45,30,.07)", borderBottom: "1px solid rgba(18,45,30,.07)" }}>
                              <div>
                                <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                  For
                                </div>
                                <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                  <span className="sc-interp">{ex.for}</span>
                                </div>
                              </div>
                              <div>
                                <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                  Sessions
                                </div>
                                <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                  <span className="sc-interp">{ex.sessions}</span>
                                </div>
                              </div>
                              <div>
                                <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                  <span className="sc-interp">{careerFull.L.seats}</span>
                                </div>
                                <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                  <span className="sc-interp">{ex.seats}</span>
                                </div>
                              </div>
                              <div>
                                <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                  <span className="sc-interp">{careerFull.L.cutoff}</span>
                                </div>
                                <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                  <span className="sc-interp">{ex.cutoff}</span>
                                </div>
                              </div>
                            </div>
                            <div style={{ marginTop: "12px", font: "400 13px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                              <b style={{ color: "#14201a", fontWeight: "600" }}>
                                Eligibility:
                              </b>
                              {" "}<span className="sc-interp">{ex.eligibility}</span>
                            </div>
                            <div style={{ marginTop: "6px", font: "400 13px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                              <b style={{ color: "#14201a", fontWeight: "600" }}>
                                Pattern:
                              </b>
                              {" "}<span className="sc-interp">{ex.pattern}</span>
                            </div>
                            <div style={{ marginTop: "12px", borderLeft: "2px solid #125027", paddingLeft: "12px", font: "500 12.5px/1.65 'Poppins',sans-serif", color: "rgba(20,32,26,.72)" }}>
                              <span className="sc-interp">{ex.tip}</span>
                            </div>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                    <div>
                      <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 14px", letterSpacing: "-.1px" }}>
                        <span className="sc-interp">{careerFull.L.admission}</span>
                      </h3>
                      <div>
                        {(careerFull.admissionSteps || []).map((st, stIdx) => (<React.Fragment key={stIdx}>
                          <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "12px 0", borderBottom: "1px solid rgba(18,45,30,.06)" }}>
                            <div style={{ flex: "none", width: "24px", height: "24px", borderRadius: "50%", background: "rgba(18,80,39,.08)", color: "#125027", font: "700 11px 'Poppins',sans-serif", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <span className="sc-interp">{st.step}</span>
                            </div>
                            <div style={{ flex: "1", paddingTop: "1px" }}>
                              <div style={{ font: "700 13.5px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "3px", letterSpacing: "-.1px" }}>
                                <span className="sc-interp">{st.title}</span>
                              </div>
                              <div style={{ font: "400 13px/1.7 'Poppins',sans-serif", color: "rgba(20,32,26,.65)" }}>
                                <span className="sc-interp">{st.desc}</span>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                    <div>
                      <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 8px", letterSpacing: "-.1px" }}>
                        How to prepare
                      </h3>
                      <p style={{ font: "400 13.5px/1.75 'Poppins',sans-serif", color: "rgba(20,32,26,.6)", margin: "0 0 16px" }}>
                        <span className="sc-interp">{careerFull.prepOverview}</span>
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
                        {(careerFull.prepPhases || []).map((ph, phIdx) => (<React.Fragment key={phIdx}>
                          <div style={{ borderLeft: "2px solid rgba(18,45,30,.14)", paddingLeft: "14px" }}>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "3px" }}>
                              <span style={{ font: "700 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                <span className="sc-interp">{ph.phase}</span>
                              </span>
                              <span style={{ font: "500 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)" }}>
                                <span className="sc-interp">{ph.duration}</span>
                              </span>
                            </div>
                            <div style={{ font: "400 13px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.65)", marginBottom: "4px" }}>
                              <span className="sc-interp">{ph.focus}</span>
                            </div>
                            <div style={{ font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)" }}>
                              <span className="sc-interp">{ph.subjectsLine}</span>
                            </div>
                          </div>
                        </React.Fragment>))}
                      </div>
                      {!!(careerFull.hasBooks) && (<>
                        <h4 style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 10px" }}>
                          Recommended books
                        </h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
                          {(careerFull.prepBooks || []).map((bk, bkIdx) => (<React.Fragment key={bkIdx}>
                            <div style={{ font: "400 13px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                              <b style={{ color: "#14201a", fontWeight: "600" }}>
                                <span className="sc-interp">{bk.subject}</span>:
                              </b>
                              {" "}<span className="sc-interp">{bk.titlesLine}</span>
                            </div>
                          </React.Fragment>))}
                        </div>
                      </>)}
                      <h4 style={{ font: "700 13px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 10px" }}>
                        Expert tips
                      </h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {(careerFull.prepTips || []).map((tip, tipIdx) => (<React.Fragment key={tipIdx}>
                          <div style={{ display: "flex", alignItems: "flex-start", gap: "9px" }}>
                            <span style={{ color: "#125027", flex: "none", font: "700 13px 'Poppins',sans-serif" }}>
                              ·
                            </span>
                            <span style={{ font: "400 13px/1.6 'Poppins',sans-serif", color: "rgba(20,32,26,.68)" }}>
                              <span className="sc-interp">{tip}</span>
                            </span>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                  </div>
                </>)}
                {/* COLLEGES TAB */}
                {!!(careerFull.isTabColleges) && (<>
                  {!!(careerFull.hasNewColleges) && (<>
                    <div className="cols-head">
                      <h3>
                        <span className="sc-interp">{careerFull.cHeading}</span>
                      </h3>
                    </div>
                    <p className="cols-src">
                      <span className="sc-interp">{careerFull.cSource}</span>
                    </p>
                    {!!(careerFull.hasCNote) && (<>
                      <div className="ab-warn" style={{ marginBottom: "12px" }}>
                        <span className="sc-interp">{careerFull.cNote}</span>
                      </div>
                    </>)}
                    {!!(careerFull.cEmpty) && (<>
                      <div className="sc-empty">
                        <span className="sc-interp">{careerFull.cEmptyNote}</span>
                      </div>
                    </>)}
                    <ol className="cols-list">
                      {(careerFull.newColleges || []).map((col, colIdx) => (<React.Fragment key={colIdx}>
                        <li className="col-card">
                          <span className="col-n" aria-hidden="true">
                            <span className="sc-interp">{col.n}</span>
                          </span>
                          <div className="col-b">
                            <div className="col-top">
                              <h4>
                                <span className="sc-interp">{col.name}</span>
                              </h4>
                              <span className={col.rankCls}>
                                <span className="sc-interp">{col.rank}</span>
                              </span>
                            </div>
                            <div className="col-meta">
                              <span>
                                <span className="sc-interp">{col.location}</span>
                              </span>
                              <span className="dot" aria-hidden="true">
                              </span>
                              <span>
                                <span className="sc-interp">{col.type}</span>
                              </span>
                            </div>
                            {!!(col.hasEntry) && (<>
                              <div className="col-row">
                                <span>
                                  Admission
                                </span>
                                <span className="sc-interp">{col.entry}</span>
                              </div>
                            </>)}
                            {!!(col.hasFocus) && (<>
                              <div className="col-row">
                                <span>
                                  Known for
                                </span>
                                <span className="sc-interp">{col.focus}</span>
                              </div>
                            </>)}
                            <div className="col-links">
                              {!!(col.hasWeb) && (<>
                                <a href={col.web} target="_blank" rel="noopener noreferrer">
                                  Official website ↗
                                </a>
                              </>)}
                              {!!(col.hasCourses) && (<>
                                <a href={col.coursesUrl} target="_blank" rel="noopener noreferrer">
                                  Courses ↗
                                </a>
                              </>)}
                              {!!(col.hasFee) && (<>
                                <a href={col.feeUrl} target="_blank" rel="noopener noreferrer">
                                  Fees ↗
                                </a>
                              </>)}
                            </div>
                          </div>
                        </li>
                      </React.Fragment>))}
                    </ol>
                    <div className="cols-cta">
                      <Link className="sc-btn" to={careerFull.exploreMainTo} style={{ borderRadius: "10px", textDecoration: "none" }}>
                        <span className="sc-interp">{careerFull.exploreMainLabel}</span>
                      </Link>
                      <div className="cols-alt">
                        <Link to={careerFull.exploreAltTo} style={{ color: "inherit", textDecoration: "none" }}>
                          {"or browse "}<span className="sc-interp">{careerFull.exploreAltLabel}</span>{" ↗"}
                        </Link>
                      </div>
                    </div>
                  </>)}
                  {!!(careerFull.noNewColleges) && (<>
                    {!!(careerFull.hasColleges) && (<>
                      <div>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "6px" }}>
                          <p style={{ font: "400 12.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", margin: "0" }}>
                            Rankings and fees based on NIRF 2024 and public data.
                          </p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "14px", background: "#f7faf6", border: "1px solid rgba(18,45,30,.08)", borderRadius: "11px", padding: "10px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span style={{ font: "700 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".07em" }}>
                              Type
                            </span>
                            {(careerFull.collegeTypeFilters || []).map((tf, tfIdx) => (<React.Fragment key={tfIdx}>
                              <button onClick={tf.onClick} className={tf.cls}>
                                <span className="sc-interp">{tf.label}</span>
                              </button>
                            </React.Fragment>))}
                          </div>
                          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ font: "700 10.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.4)", textTransform: "uppercase", letterSpacing: ".07em" }}>
                              Sort by
                            </span>
                            <select value={careerFull.collegeSort} onChange={careerFull.onCollegeSortChange} style={{ border: "1px solid rgba(18,45,30,.15)", borderRadius: "8px", padding: "6px 10px", font: "600 12px 'Poppins',sans-serif", color: "#125027", background: "#fff", cursor: "pointer" }}>
                              <option value="rank">
                                Rank (best first)
                              </option>
                              <option value="fee">
                                Fee (lowest first)
                              </option>
                              <option value="placement">
                                Placement (highest first)
                              </option>
                            </select>
                          </label>
                        </div>
                        {!!(careerFull.collegesFilteredEmpty) && (<>
                          <div className="sc-empty">
                            No colleges match this filter.
                          </div>
                        </>)}
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" }}>
                          {(careerFull.colleges || []).map((col, colIdx) => (<React.Fragment key={colIdx}>
                            <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "16px 20px" }}>
                              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginBottom: "3px" }}>
                                <div style={{ font: "700 14px 'Montserrat',sans-serif", color: "#14201a", letterSpacing: "-.1px" }}>
                                  <span className="sc-interp">{col.name}</span>
                                </div>
                                <span style={{ font: "500 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)" }}>
                                  <span className="sc-interp">{col.rank}</span>
                                </span>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "12px", flexWrap: "wrap" }}>
                                <span style={{ font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)" }}>
                                  <span className="sc-interp">{col.location}</span>
                                </span>
                                <span className={col.typeBadgeCls}>
                                  <span className="sc-interp">{col.type}</span>
                                </span>
                              </div>
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: "10px" }}>
                                <div>
                                  <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                    Entry
                                  </div>
                                  <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                    <span className="sc-interp">{col.entry}</span>
                                  </div>
                                </div>
                                <div>
                                  <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                    Fee
                                  </div>
                                  <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                    <span className="sc-interp">{col.fee}</span>
                                  </div>
                                </div>
                                <div>
                                  <div style={{ font: "500 10px 'Poppins',sans-serif", color: "rgba(20,32,26,.42)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>
                                    Placements
                                  </div>
                                  <div style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                                    <span className="sc-interp">{col.placement}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </>)}
                    {!!(careerFull.hasColleges) && (<>
                    </>)}
                    <div style={{ marginTop: "18px", border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px", textAlign: "center", background: "#f7faf6" }}>
                      <div style={{ font: "700 14px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "5px" }}>
                        <span className="sc-interp">{careerFull.collegeCtaTitle}</span>
                      </div>
                      <p style={{ font: "400 13px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)", margin: "0 0 14px" }}>
                        <span className="sc-interp">{careerFull.collegeCtaBody}</span>
                      </p>
                      <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
                        <button className="sc-btn sm ghost" onClick={careerFull.openAdmissionsIndia} style={{ borderRadius: "8px" }}>
                          Explore colleges in India →
                        </button>
                        <button className="sc-btn sm ghost" onClick={careerFull.openAdmissionsAbroad} style={{ borderRadius: "8px" }}>
                          Explore colleges abroad →
                        </button>
                      </div>
                    </div>
                  </>)}
                </>)}
                {/* JOBS & SALARY TAB */}
                {!!(careerFull.isTabCareers) && (<>
                  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                    <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px" }}>
                      <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 4px", letterSpacing: "-.1px" }}>
                        <span className="sc-interp">{careerFull.L.salHeading}</span>
                      </h3>
                      <p style={{ font: "400 12.5px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)", margin: "0 0 16px" }}>
                        <span className="sc-interp">{careerFull.L.salDesc}</span>
                      </p>
                      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.6fr) repeat(3,minmax(0,1fr))", gap: "3px 14px", alignItems: "center" }}>
                        <div>
                        </div>
                        <div style={{ font: "600 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)" }}>
                          <span className="sc-interp">{careerFull.L.c1}</span>
                        </div>
                        <div style={{ font: "600 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)" }}>
                          <span className="sc-interp">{careerFull.L.c2}</span>
                        </div>
                        <div style={{ font: "600 11px 'Poppins',sans-serif", color: "rgba(20,32,26,.45)" }}>
                          <span className="sc-interp">{careerFull.L.c3}</span>
                        </div>
                        {(careerFull.salaryTable || []).map((row, rowIdx) => (<React.Fragment key={rowIdx}>
                          <div style={{ gridColumn: "1/-1", height: "1px", background: "rgba(18,45,30,.1)", margin: "9px 0 7px" }}>
                          </div>
                          <div style={{ font: "500 13px 'Poppins',sans-serif", color: "rgba(20,32,26,.8)" }}>
                            <span className="sc-interp">{row.branch}</span>
                          </div>
                          <div style={{ font: "700 13px 'Poppins',sans-serif", color: "#14201a" }}>
                            <span className="sc-interp">{row.fresher}</span>
                          </div>
                          <div style={{ font: "700 13px 'Poppins',sans-serif", color: "#14201a" }}>
                            <span className="sc-interp">{row.mid}</span>
                          </div>
                          <div style={{ font: "700 13px 'Poppins',sans-serif", color: "#14201a" }}>
                            <span className="sc-interp">{row.senior}</span>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </div>
                    {!!(careerFull.isAbroadView) && (<>
                      <p className="cols-src" style={{ margin: "-12px 0 0" }}>
                        Source:{" "}
                        <a href={careerFull.salSourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#0b5e4f", fontWeight: "600" }}>
                          <span className="sc-interp">{careerFull.salSource}</span>
                        </a>
                        . Pay differs by country, city and visa — use this as a benchmark.
                      </p>
                    </>)}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "24px" }}>
                      <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px" }}>
                        <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 10px", letterSpacing: "-.1px" }}>
                          All job roles
                        </h3>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                          {(careerFull.allRoles || []).map((role, roleIdx) => (<React.Fragment key={roleIdx}>
                            <button onClick={role.openRole} style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3", cursor: "pointer" }}>
                              <span className="sc-interp">{role.title}</span>
                            </button>
                          </React.Fragment>))}
                        </div>
                      </div>
                      <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px" }}>
                        <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 10px", letterSpacing: "-.1px" }}>
                          <span className="sc-interp">{careerFull.L.recruiters}</span>
                        </h3>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                          {(careerFull.recruiters || []).map((rec, recIdx) => (<React.Fragment key={recIdx}>
                            <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                              <span className="sc-interp">{rec}</span>
                            </span>
                          </React.Fragment>))}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "24px" }}>
                      <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px" }}>
                        <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 14px", letterSpacing: "-.1px" }}>
                          Career progression
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          {(careerFull.progression || []).map((step, stepIdx) => (<React.Fragment key={stepIdx}>
                            <div style={{ position: "relative", borderLeft: "2px solid rgba(18,80,39,.15)", marginLeft: "4px", padding: "0 0 16px 18px" }}>
                              <span style={{ position: "absolute", left: "-5px", top: "1px", width: "8px", height: "8px", borderRadius: "50%", background: "#125027" }}>
                              </span>
                              <span style={{ font: "400 13px/1.4 'Poppins',sans-serif", color: "rgba(20,32,26,.75)" }}>
                                <span className="sc-interp">{step}</span>
                              </span>
                            </div>
                          </React.Fragment>))}
                        </div>
                      </div>
                      <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "20px 22px" }}>
                        <h3 style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", margin: "0 0 10px", letterSpacing: "-.1px" }}>
                          <span className="sc-interp">{careerFull.L.certs}</span>
                        </h3>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", marginBottom: "18px" }}>
                          {(careerFull.certifications || []).map((cert, certIdx) => (<React.Fragment key={certIdx}>
                            <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", font: "500 12px 'Poppins',sans-serif", color: "rgba(20,32,26,.72)", background: "#f4f7f4", border: "1px solid rgba(18,45,30,.08)", borderRadius: "7px", padding: "5px 11px", lineHeight: "1.3" }}>
                              <span className="sc-interp">{cert}</span>
                            </span>
                          </React.Fragment>))}
                        </div>
                        <div style={{ borderLeft: "2px solid #125027", paddingLeft: "14px" }}>
                          <div style={{ font: "600 12px 'Poppins',sans-serif", color: "#14201a", marginBottom: "5px" }}>
                            Study & work abroad
                          </div>
                          <p style={{ font: "400 13px/1.75 'Poppins',sans-serif", color: "rgba(20,32,26,.65)", margin: "0" }}>
                            <span className="sc-interp">{careerFull.abroadOptions}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div style={{ border: "1px solid rgba(18,45,30,.1)", borderRadius: "12px", padding: "22px 24px", textAlign: "center" }}>
                    <div style={{ font: "700 15px 'Montserrat',sans-serif", color: "#14201a", marginBottom: "5px" }}>
                      Ready to take the next step?
                    </div>
                    <p style={{ font: "400 13px 'Poppins',sans-serif", color: "rgba(20,32,26,.5)", margin: "0 0 14px" }}>
                      {"Talk to a counsellor who specialises in "}<span className="sc-interp">{careerFull.title}</span>.
                    </p>
                    <button className="sc-btn sm" onClick={goMatchesFull} style={{ borderRadius: "8px" }}>
                      Find a counsellor →
                    </button>
                  </div>
                </>)}
                {!!(careerFull.showAlt) && (<>
                  <div className="cf-alt">
                    <span>
                      <span className="sc-interp">{careerFull.altText}</span>
                    </span>
                    <button type="button" className="cf-alt-b" onClick={careerFull.onAlt}>
                      <span className="sc-interp">{careerFull.altLabel}</span>
                    </button>
                  </div>
                </>)}
              </div>
            </div>
          </>)}
          
      </div>
    </CounsellingShell>
  );
}
