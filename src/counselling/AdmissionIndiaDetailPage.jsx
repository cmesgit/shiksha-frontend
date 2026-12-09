// /admission/india/all/:rank — the DETAIL screen of the "Admission in India
// v2" board, rebuilt to its markup and values over its own dataset.
// `:rank` is the directory position (`pos`), identical to the old listRank
// for all 980 rows, so existing links keep resolving. ?tab= selects
// overview | courses | fees | admission.
//
// Every derived string (about fallback, facts, course note, fee intro,
// similar institutions) is the board's own rule from its script.

import React from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import AibLayout, { Mono } from "./admissionIndia/AibLayout";
import { useAib } from "./admissionIndia/aibContext";
import { bestOf, detailPath, listLabel, locOf, mono, rankLabel, rnum } from "./admissionIndia/model";

const TABS = [["overview", "Overview"], ["courses", "Courses"], ["fees", "Fees"], ["admission", "Admission"]];

function Facts({ rows, mt = false }) {
  return (
    <div className={`aib-facts${mt ? " mt" : ""}`}>
      {rows.map((f) => (
        <div key={f.k} className="aib-fact">
          <div className="aib-fact-k">{f.k}</div>
          <div className="aib-fact-v">{f.v}</div>
        </div>
      ))}
    </div>
  );
}

function Detail({ pos }) {
  const { data, cmp, cmpToggle, openLead } = useAib();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const sel = data.byPos.get(pos);
  if (!sel) return <Navigate replace to="/admission/india/all" />;

  const tab = TABS.some(([k]) => k === params.get("tab")) ? params.get("tab") : "overview";
  const setTab = (k) => { const n = new URLSearchParams(params); if (k === "overview") n.delete("tab"); else n.set("tab", k); setParams(n, { replace: true }); };

  const b = bestOf(sel);
  const loc = locOf(sel);
  const cmpOn = cmp.includes(sel.pos);
  const fees = sel.fees || [];
  const srcs = [...new Set(fees.map((f) => f.src || ""))];
  const oneSrc = fees.length > 1 && srcs.length === 1 ? srcs[0] : "";
  const srcCol = !oneSrc && srcs.some(Boolean);
  const progs = sel.programmes || [];
  const cg = sel.courses || {};
  const about = sel.about || `${sel.name} is a ${(sel.type || "").toLowerCase()} in ${loc}${b ? `, ranked ${b.rank} in the NIRF ${b.list} 2025 list` : ""}.${sel.areas ? ` Its academic areas cover ${sel.areas.toLowerCase()}.` : ""}`;
  const facts = [
    { k: "Location", v: loc }, { k: "Institution type", v: sel.type }, { k: "Ownership", v: sel.ownership }, { k: "Status", v: sel.status },
    ...(sel.affiliation ? [{ k: "Affiliated to", v: sel.affiliation }] : []),
    { k: "Approvals", v: sel.regulator }, { k: "Streams", v: (sel.streams || []).join(", ") }, { k: "Official website", v: sel.website || "Being verified" },
  ].filter((f) => f.v && String(f.v).trim());
  const rankChips = Object.entries(sel.nirf || {}).sort((a, c) => rnum(a[1]) - rnum(c[1])).map(([k, v]) => ({ list: listLabel(k), rank: v }));
  const ug = sel.ugExams && sel.ugExams.length ? sel.ugExams : ["Not offered or not listed"];
  const pg = sel.pgExams && sel.pgExams.length ? sel.pgExams : ["Not offered or not listed"];
  const admFacts = [
    { k: "Admission / counselling", v: sel.admissionRoute || "Institution admission portal" },
    { k: "Typical programmes", v: sel.typicalProgrammes || "—" },
    { k: "Fees", v: sel.feeKind === "verified" ? "Verified — see Fees tab" : sel.feeKind === "standard" ? "Standard tuition — see Fees tab" : "Not verified yet" },
    { k: "Approvals", v: sel.regulator || "—" },
  ];
  const courseNote = sel.courseStatus === "partial" ? `Partly verified from the official site (${sel.courseSrc}). Items marked “not yet checked” still need confirmation.`
    : sel.courseStatus === "verified" ? `✓ From the official programme list (${sel.courseSrc}). Confirm intake and campus before applying.`
      : sel.courseStatus === "indicative" ? "Indicative only — this university’s full programme list has not been verified yet and may include more courses (for example engineering or management). Check the official website."
        : "Course groups by stream. Specialisations, intake and campus availability vary — confirm on the official website.";
  const courseNoteCls = sel.courseStatus === "indicative" || sel.courseStatus === "partial" ? "warn" : sel.courseStatus === "verified" ? "ok" : "plain";
  const courseGroups = [["Undergraduate", cg.ug], ["Postgraduate", cg.pg], ["Doctoral / research", cg.dr]].filter((x) => x[1] && x[1].length);
  const feeIntro = sel.feeKind === "verified" ? "Verified from the institution’s official fee documents. Fees change each year — confirm the current notice before applying."
    : sel.feeKind === "standard" ? `Standard ${sel.type} tuition, set nationally. Hostel, mess and other institute charges vary — see the official fee notice.`
      : "Fees change every year and differ by course and category.";
  const feeNoteText = sel.feeKind === "standard" || sel.feeKind === "verified" ? sel.feeNoteText || "" : "";
  const similar = data.all.filter((r) => r.pos !== sel.pos && r.type === sel.type && r.state === sel.state)
    .concat(data.all.filter((r) => r.pos !== sel.pos && r.type === sel.type && r.state !== sel.state)).slice(0, 5);
  const url = `https://${sel.website || ""}`;
  const counsel = () => openLead("counsel", sel);

  return (
    <main className="aib-dmain">
      <div className="aib-dhead">
        <Mono r={sel} size={76} />
        <div className="aib-dhead-mid">
          <h1>{sel.name}</h1>
          <div className="aib-dmeta">
            <span>{loc}</span><span>{sel.type}</span><span>{sel.ownership}</span>
            {sel.website && (
              <span>
                <a href={url} target="_blank" rel="noopener noreferrer">{sel.website} ↗<span className="sr-only"> (opens in a new tab)</span></a>
                {sel.websiteVerify && <small> (verify)</small>}
              </span>
            )}
          </div>
        </div>
        <div className="aib-dhead-r">
          <div className="aib-bestrank">
            <div className="aib-bestrank-v">{b ? `#${b.rank}` : "—"}</div>
            <div className="aib-bestrank-l">{b ? `NIRF ${b.list} 2025` : "Not in NIRF 2025 lists"}</div>
          </div>
          <div className="aib-dbtns">
            <button type="button" className="aib-btn-brochure" onClick={() => openLead("brochure", sel)}>Request brochure</button>
            <button type="button" className="aib-btn-outline" aria-pressed={cmpOn} onClick={() => cmpToggle(sel.pos)}>{cmpOn ? "✓ In compare" : "+ Add to compare"}</button>
          </div>
        </div>
      </div>

      <div role="tablist" aria-label="Institution sections" className="aib-dtabs">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`aib-dtab${tab === k ? " on" : ""}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      <div className="aib-dcols">
        <section className="aib-dbody">
          {tab === "overview" && (
            <>
              <h2>About {sel.name}</h2>
              <p className="aib-about-p">{about}</p>
              <Facts rows={facts} />
              {rankChips.length > 0 && (
                <>
                  <h3 className="sub">NIRF India Rankings 2025</h3>
                  <div className="aib-rchips">
                    {rankChips.map((c) => <span key={c.list} className="aib-rchip">{c.list} <b>{c.rank}</b></span>)}
                  </div>
                </>
              )}
            </>
          )}

          {tab === "admission" && (
            <>
              <h2 className="tight">How admission works</h2>
              <p className="aib-note">The usual route for this type of institution. Exams, eligibility and dates can differ by programme — check the official admission notice.</p>
              <div className="aib-boxgrid">
                <div className="aib-box"><h3>Undergraduate</h3><ul>{ug.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div className="aib-box"><h3>Postgraduate &amp; research</h3><ul>{pg.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <Facts rows={admFacts} mt />
            </>
          )}

          {tab === "courses" && (
            <>
              <h2 className="tight">Courses offered</h2>
              <p className={`aib-note ${courseNoteCls}`}>{courseNote}</p>
              <div className="aib-boxgrid courses">
                {courseGroups.map(([label, items]) => (
                  <div key={label} className="aib-box"><h3>{label}</h3><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></div>
                ))}
              </div>
              {progs.length > 0 && (
                <>
                  <h3 className="progs">Programmes on the institution’s official pages</h3>
                  <p className="aib-progs-note">Observed on official pages. Confirm intake and campus before applying.</p>
                  <ul className="aib-progs">{progs.map((p) => <li key={p}>{p}</li>)}</ul>
                </>
              )}
            </>
          )}

          {tab === "fees" && (
            <>
              <h2 className="tight">Fees</h2>
              <p className="aib-note fees">{feeIntro}</p>
              {!fees.length ? (
                <div className="aib-feenone">
                  Course-wise fees for this institution have not been verified yet. Check the current fee notice on{" "}
                  {sel.website
                    ? <a href={url} target="_blank" rel="noopener noreferrer">{sel.website}<span className="sr-only"> (opens in a new tab)</span></a>
                    : "the official website"}
                  , or <button type="button" onClick={counsel}>talk to a counsellor</button>.
                </div>
              ) : (
                <>
                  <div className="aib-feewrap">
                    <table className={`aib-feetable${srcCol ? " src" : ""}`}>
                      <thead><tr>
                        <th scope="col">Programme</th><th scope="col">Amount</th><th scope="col">Basis</th>
                        {srcCol && <th scope="col">Source</th>}
                      </tr></thead>
                      <tbody>
                        {fees.map((f, i) => (
                          <tr key={`${f.prog}-${i}`}>
                            <td className="aib-ft-prog">{f.prog}</td>
                            <td className="aib-ft-amt">{f.amt}</td>
                            <td className="aib-ft-basis">{f.basis}</td>
                            {srcCol && <td className="aib-ft-src">{f.src}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {oneSrc && <p className="aib-fee-src"><b>Source:</b> {oneSrc}</p>}
                  {feeNoteText && <p className="aib-fee-note">{feeNoteText}</p>}
                </>
              )}
            </>
          )}
        </section>

        <aside className="aib-daside">
          <div className="aib-helpcard">
            <h2>Need help applying here?</h2>
            <p>A ShikshaCom counsellor can walk you through eligibility, entrance exams and deadlines.</p>
            <button type="button" onClick={counsel}>Talk to counsellor</button>
          </div>
          {similar.length > 0 && (
            <div className="aib-similar">
              <h2>Similar institutions</h2>
              <div className="aib-similar-list">
                {similar.map((r) => (
                  <button key={r.pos} type="button" className="aib-sim" onClick={() => { navigate(detailPath(r)); window.scrollTo(0, 0); }}>
                    <span aria-hidden="true" className="aib-sim-mono">{mono(r.name)}</span>
                    <span style={{ minWidth: 0 }}>
                      <span className="aib-sim-n">{r.name}</span>
                      <span className="aib-sim-s">{rankLabel(r)} · {r.state}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

function DetailCrumbs({ pos }) {
  const { data } = useAib() || {};
  return data?.byPos.get(pos)?.name || "";
}

export default function AdmissionIndiaDetailPage() {
  const { rank } = useParams();
  const pos = parseInt(rank, 10);
  if (!Number.isFinite(pos)) return <Navigate replace to="/admission/india/all" />;
  return (
    <AibLayout crumbs={[
      { label: "Admission in India", to: "/admission/india" },
      { label: "All institutions", to: "/admission/india/all" },
      { label: <DetailCrumbs pos={pos} /> },
    ]}>
      <Detail key={pos} pos={pos} />
    </AibLayout>
  );
}
