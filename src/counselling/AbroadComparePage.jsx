// PLACEMENT: src/counselling/AbroadComparePage.jsx   (NEW FILE)
//
// Admission Abroad → Compare, at /admission/abroad/compare. The screen
// "Compare now" on the sticky bar opens — a side-by-side table of whatever
// is in the tray (1-3 universities), each its own column: name + Remove,
// QS rank, country, region, type, subject areas, fee reference, tuition,
// fee evidence, website. Read off Imperial College London's own column on
// the board; every field is one already on the row (see abroad100.js),
// nothing composed or invented.
//
// An empty tray is not an error state — it is what every visitor who has
// not clicked "+ Add to compare" yet sees, so this renders an invitation
// back to the directory rather than a "nothing to compare" dead end.

import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import { useAbroadCompare } from "./useAbroadCompare";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import "./abx-detail.css";
import { EXTRA_FLAGS, uniSlug, capFirst } from "./data/abroadFacets";

const DIRECTORY = "/admission/abroad/universities";

const ROWS = [
  ["QS 2027 rank", (r, rankLabel) => rankLabel(r)],
  ["Country", (r, _, flagOf) => <>{flagOf.get(r.country)} {r.country}</>],
  ["Region", (r) => r.area || "—"],
  ["Type", (r) => r.type],
  // capFirst, not CSS: abroad100.js stores these lowercase, and
  // `::first-letter` does not apply here at all — the CSS Pseudo-Elements
  // spec excludes flex containers, and .sc-fchip (used on the Courses tab
  // for the same data) is inline-flex. See abroadFacets.js's comment.
  ["Subject areas", (r) => r.subjects.map(capFirst).join(", ")],
  ["Fee reference", (r) => r.feeYear || "—"],
  ["Tuition & fees", (r) => r.feeDetail || "—"],
  ["Fee evidence", (r) => r.feeEvidence || "—"],
  ["Website", (r) => r.website ? r.website.replace(/^https?:\/\//, "").replace(/\/$/, "") : "—"],
];

export default function AbroadComparePage() {
  const { ids, remove } = useAbroadCompare();

  const flagOf = useMemo(() => {
    const m = new Map();
    ABROAD_COUNTRIES.forEach((c) => { if (c.flag) m.set(c.qsKey || c.name, c.flag); });
    Object.entries(EXTRA_FLAGS).forEach(([n, f]) => { if (!m.has(n)) m.set(n, f); });
    return m;
  }, []);

  const tiedRanks = useMemo(
    () => ABROAD_100.reduce((m, r) => m.set(r.qsRank, (m.get(r.qsRank) || 0) + 1), new Map()),
    []
  );
  const rankLabel = (r) => (r.ranked ? `${(tiedRanks.get(r.qsRank) || 0) > 1 ? "=" : "#"}${r.qsRank}` : "NR");

  const rows = ids.map((id) => ABROAD_100.find((r) => r.id === id)).filter(Boolean);

  return (
    <CounsellingShell nav={<AbroadNav current="universities" />}>
      <div className="axd-root">
        <nav className="axd-crumb" aria-label="Breadcrumb">
          <div className="axd-crumb-in">
            <span className="axd-crumb-item">
              <Link className="axd-crumb-link" to="/admission/abroad">Admission Abroad</Link>
              <span className="axd-crumb-sep" aria-hidden="true">/</span>
            </span>
            <span className="axd-crumb-item">
              <span className="axd-crumb-cur" aria-current="page">Compare</span>
            </span>
          </div>
        </nav>

        <main className="axd-main">
          <h1 className="axd-cmp-h1">Compare universities</h1>

          {rows.length === 0 ? (
            <div className="axd-cmp-empty">
              You haven't added any universities yet. Tick “Add to compare” on up to 3 universities.
              <br />
              <Link className="axd-cmp-browse" to={DIRECTORY}>Browse universities</Link>
            </div>
          ) : (
            <div className="axd-cmp">
              <div className="axd-cmp-in" role="table" aria-label="Compare universities" style={{ "--axd-cols": rows.length }}>
                <div className="axd-cmp-row" role="row">
                  <div className="axd-cmp-corner" role="columnheader" />
                  {rows.map((r) => (
                    <div className="axd-cmp-col" role="columnheader" key={r.id}>
                      <Link className="axd-cmp-name" to={`${DIRECTORY}/${uniSlug(r)}`}>{r.name}</Link>
                      <button className="axd-cmp-rm" onClick={() => remove(r.id)}>Remove</button>
                    </div>
                  ))}
                </div>
                {ROWS.map(([label, render]) => (
                  <div className="axd-cmp-row" role="row" key={label}>
                    <div className="axd-cmp-lab" role="rowheader">{label}</div>
                    {rows.map((r) => <div className="axd-cmp-val" role="cell" key={r.id}>{render(r, rankLabel, flagOf)}</div>)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        <footer className="axd-foot">
          <span>
            Rankings: QS World University Rankings {ABROAD_100[0].qsEdition}. Course and fee details come from official
            university pages; visa and work rules change often — always confirm with the university and
            official immigration website before applying.
          </span>
          <span className="axd-foot-c">© 2026 ShikshaCom · Empowerment Through Education</span>
        </footer>
      </div>
    </CounsellingShell>
  );
}
