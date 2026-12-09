// The compact guide card used by My Path and the guide reader's "read next"
// rows. Moved out of LandingPage.jsx when the landing was rebuilt on the v3
// board's markup (which has no use for it) — the two importers are unchanged.
import React from "react";
import { Link } from "react-router-dom";

export function GuideCard({ g }) {
  const count = g.sectionCount ?? g.sections?.length ?? 0;
  return (
    <Link to={`/counselling/guides/${g.slug}`} className={`sc-guide-card lib-card-${g.accent}`}>
      <span className={`sc-badge ${g.accent}`}>{g.audience}</span>
      <span className="sc-guide-title">{g.title}</span>
      <span className="sc-guide-blurb">{g.blurb}</span>
      <div className="sc-guide-foot">
        <span className="sc-guide-meta">{count} section{count === 1 ? "" : "s"}</span>
        <span className="lib-read-arrow">Read →</span>
      </div>
    </Link>
  );
}

export default GuideCard;
