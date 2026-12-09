// PLACEMENT: src/counselling/AbroadCompareBar.jsx
//
// The compare tray the board shows once anything is in it: "Compare (N/3)",
// one removable chip per university ("🇺🇸 QS #1"), "Compare now". Renders
// nothing when the tray is empty, and — like the board — not on the compare
// page itself. Styled by abx-list.css (axl-tray*), copied from the board's
// <!-- COMPARE TRAY --> block.

import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAbroadCompare } from "./useAbroadCompare";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import { EXTRA_FLAGS } from "./data/abroadFacets";
import { qsLabel } from "./abroadListHelpers";
import "./abx-list.css";

export default function AbroadCompareBar() {
  const { ids, remove, max } = useAbroadCompare();
  const { pathname } = useLocation();

  const flagOf = useMemo(() => {
    const m = new Map();
    ABROAD_COUNTRIES.forEach((c) => { if (c.flag) m.set(c.qsKey || c.name, c.flag); });
    Object.entries(EXTRA_FLAGS).forEach(([n, f]) => { if (!m.has(n)) m.set(n, f); });
    return m;
  }, []);

  const rows = ids.map((id) => ABROAD_100.find((r) => r.id === id)).filter(Boolean);
  if (rows.length === 0 || /\/compare\/?$/.test(pathname)) return null;

  return (
    <div className="axl-tray" role="region" aria-label="Compare tray">
      <div className="axl-tray-in">
        <b className="axl-tray-count">Compare ({rows.length}/{max})</b>
        {rows.map((r) => (
          <span key={r.id} className="axl-tray-chips">
            {flagOf.get(r.country)} QS {qsLabel(r)}{" "}
            <button onClick={() => remove(r.id)} aria-label={`Remove ${r.name} from compare`}>✕</button>
          </span>
        ))}
        <span className="axl-tray-sp"></span>
        <Link className="axl-tray-go" to="/admission/abroad/compare">Compare now</Link>
      </div>
    </div>
  );
}
