// The v3 board's guide card (.gc), element for element — shared by the
// Study in India and Study abroad hubs. Styled by ccBoard.css, so it must
// render inside <CounsellingShell board>. `ab` gives the abroad colours.
import React from "react";

const sv = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

// The board's guide card (.gc), element for element.
export default function GuideStageCard({ stage, kicker, title, blurb, learn, meta, onOpen, ab = false, icon, rec = false }) {
  return (
    <button type="button" className={`gc${ab ? " ab" : ""}${rec ? " is-rec" : ""}`} onClick={onOpen}>
      <span className="gc-cover">
        <span className="gc-ic" aria-hidden="true"><svg width="22" height="22" {...sv} strokeWidth="1.9"><path d={icon} /></svg></span>
        <span className="gc-cv"><span className="gc-stage">{stage}</span><span className="gc-for">{kicker}</span></span>
        {rec && <span className="gc-rec">Recommended for you</span>}
      </span>
      <span className="gc-body">
        <span className="gc-t">{title}</span>
        <span className="gc-d">{blurb}</span>
        <span className="gc-learn-k">What you&apos;ll learn</span>
        <span className="gc-learn">
          {learn.map((l) => (
            <span key={l} className="gc-li"><svg width="14" height="14" {...sv} strokeWidth="2.6"><path d="M5 12l5 5 9-10" /></svg><span>{l}</span></span>
          ))}
        </span>
      </span>
      <span className="gc-foot">
        <span className="gc-meta"><svg width="14" height="14" {...sv} strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{meta}</span>
        <span className="gc-btn">Read guide<svg width="14" height="14" {...sv} strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
      </span>
    </button>
  );
}

