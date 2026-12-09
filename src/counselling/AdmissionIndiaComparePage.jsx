// /admission/india/compare — the COMPARE screen of the "Admission in India
// v2" board: up to three institutions side by side, rows and labels as the
// board defines them (cmpRows in its script).

import React from "react";
import { useNavigate } from "react-router-dom";
import AibLayout from "./admissionIndia/AibLayout";
import { useAib } from "./admissionIndia/aibContext";
import { bestOf, detailPath } from "./admissionIndia/model";

const ROWS = [
  ["Best NIRF 2025", (r) => { const b = bestOf(r); return b ? `${b.list} #${b.rank}` : "Not ranked"; }],
  ["Location", (r) => [r.city, r.state].filter(Boolean).join(", ")],
  ["Type", (r) => r.type],
  ["Ownership", (r) => r.ownership],
  ["UG entrance", (r) => (r.ugExams || []).join("; ") || "—"],
  ["PG entrance", (r) => (r.pgExams || []).join("; ") || "—"],
  ["Admission route", (r) => r.admissionRoute || "—"],
  ["Streams", (r) => (r.streams || []).join(", ")],
  ["Fees", (r) => (r.fees && r.fees[0] ? `${r.fees[0].prog}: ${r.fees[0].amt}` : "Not verified")],
  ["Website", (r) => r.website || "Being verified"],
];

function Compare() {
  const { cmpRecs, cmpToggle } = useAib();
  const navigate = useNavigate();
  const n = Math.max(cmpRecs.length, 1);
  const gridStyle = { "--cols": n };

  return (
    <main className="aib-cmain">
      <h1>Compare institutions</h1>
      {!cmpRecs.length ? (
        <div className="aib-empty">
          You haven't added any institutions yet. Tick “Add to compare” on up to 3 institutions.<br />
          <button type="button" className="aib-cmp-empty-btn" onClick={() => navigate("/admission/india/all")}>Browse institutions</button>
        </div>
      ) : (
        <>
          <p className="aib-swipe">Swipe sideways to see every institution →</p>
          <div className="aib-cmp-box">
            <div style={{ minWidth: 130 + n * 200 }}>
              <div className="aib-cmp-grid" style={gridStyle}>
                <div className="aib-cmp-hcell" />
                {cmpRecs.map((r) => (
                  <div key={r.pos} className="aib-cmp-hcell">
                    <button type="button" className="aib-cmp-name" onClick={() => navigate(detailPath(r))}>{r.name}</button>
                    <button type="button" className="aib-cmp-remove" onClick={() => cmpToggle(r.pos)}>Remove</button>
                  </div>
                ))}
              </div>
              {ROWS.map(([label, f]) => (
                <div key={label} className="aib-cmp-grid" style={gridStyle}>
                  <div className="aib-cmp-label">{label}</div>
                  {cmpRecs.map((r) => <div key={r.pos} className="aib-cmp-val">{f(r)}</div>)}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </main>
  );
}

export default function AdmissionIndiaComparePage() {
  return (
    <AibLayout onCompareScreen crumbs={[{ label: "Admission in India", to: "/admission/india" }, { label: "Compare" }]}>
      <Compare />
    </AibLayout>
  );
}
