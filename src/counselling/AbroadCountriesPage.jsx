// Admission Abroad → Countries (/admission/abroad/countries): the board's
// COUNTRIES view. Data is the board's own countries/index.json (56
// destinations); a region pill keeps a destination only if one of its QS rows
// is in that region, as the board's `ctF` does. Styles: abx-guide.css.
import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import AbroadNav from "./AbroadNav";
import { AxgCrumb } from "./abxGuideParts";
import { hasQsRegion, useCountryIndex } from "./abxCountryData";
import { COUNTRY_REGIONS } from "./data/abroadCountries";

const ALL = "All regions";
const sub = (c) => (c.ninst ? `${c.ninst} QS-ranked ${c.ninst === 1 ? "university" : "universities"}` : "Country guide");

export default function AbroadCountriesPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const idx = useCountryIndex();

  // The region rides the URL so a pill is shareable and Back steps between
  // them. An unknown value falls back to All regions.
  const raw = params.get("region");
  const region = COUNTRY_REGIONS.includes(raw) ? raw : ALL;
  const pickRegion = (next) => {
    const p = new URLSearchParams(params);
    if (next === ALL) p.delete("region"); else p.set("region", next);
    setParams(p, { replace: true });
  };

  const shown = useMemo(() => {
    const needle = q.toLowerCase();
    return (idx || []).filter((c) => (!needle || c.name.toLowerCase().includes(needle))
      && (region === ALL || hasQsRegion(c.slug, region)));
  }, [idx, q, region]);

  return (
    <CounsellingShell nav={<AbroadNav current="countries" />}>
      <div className="axg-page">
        <AxgCrumb items={[{ label: "Admission Abroad", to: "/admission/abroad" }, { label: "Country guides" }]} />
        <div className="axg-hero">
          <div className="axg-hero-in">
            <h1 className="axg-h1">Country guides</h1>
            <p className="axg-sub">{idx ? `${idx.length} destinations · ` : ""}education system, costs, intakes, visas, work rights and careers</p>
          </div>
        </div>
        <main className="axg-main is-col gap14">
          <div className="axg-ctl">
            <div className="axg-find">
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(20,32,26,.6)" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <label htmlFor="ab-ctq" className="axg-sr">Find a country</label>
              <input id="ab-ctq" placeholder="Find a country" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="axg-pills" role="group" aria-label="Filter by region">
              {COUNTRY_REGIONS.map((r) => (
                <button key={r} type="button" className="axg-pill" aria-pressed={region === r ? "true" : "false"}
                        onClick={() => pickRegion(r)}>{r}</button>
              ))}
            </div>
          </div>
          <div className="axg-cgrid">
            {shown.map((c) => (
              <Link key={c.slug} className="axg-ccard" to={`/admission/abroad/countries/${c.slug}`}>
                <span className="axg-ccard-top">
                  <span aria-hidden="true" className="axg-flag30">{c.flag}</span>
                  <span><b className="axg-ccard-name">{c.name}</b><span className="axg-ccard-sub">{sub(c)}</span></span>
                </span>
                <span className="axg-ccard-why">{c.why}</span>
                {c.intakes && <span className="axg-ccard-int"><b>Intakes:</b> {c.intakes}</span>}
              </Link>
            ))}
          </div>
          {idx && !shown.length && <div className="axg-none">No country guides match.</div>}
        </main>
      </div>
    </CounsellingShell>
  );
}
