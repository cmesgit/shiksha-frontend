// The Countries list and the Country page both draw on the board's own
// countries/index.json (56 destinations). This joins each destination to the
// QS rows in abroad100.js, the way the board joins `all.guide === slug`.
import { useEffect, useState } from "react";
import { loadCountryIndex } from "./abroadGuide";
import { ABROAD_100 } from "./data/abroad100";
import { ABROAD_COUNTRIES } from "./data/abroadCountries";
import { countrySlug } from "./data/abroadFacets";

// abroad100 names two countries differently ("Czech Republic", "China
// (Mainland)"); ABROAD_COUNTRIES carries that alias as qsKey.
const SLUG_OF_QS = {};
ABROAD_COUNTRIES.forEach((c) => { SLUG_OF_QS[c.qsKey || c.name] = countrySlug(c); });
const slugOfRow = (r) => SLUG_OF_QS[r.country] || countrySlug({ name: r.country });

const BY_SLUG = {};
ABROAD_100.forEach((r) => { (BY_SLUG[slugOfRow(r)] ||= []).push(r); });

/** QS rows for a destination slug, best first (stable on ties). */
export const qsRowsFor = (slug) => (BY_SLUG[slug] || []).slice().sort((a, b) => a.qsSort - b.qsSort);
/** Does any QS row for this destination sit in the given region? */
export const hasQsRegion = (slug, region) => (BY_SLUG[slug] || []).some((r) => r.region === region);

/** countries/index.json once; `null` while loading. */
export function useCountryIndex() {
  const [idx, setIdx] = useState(null);
  useEffect(() => {
    let alive = true;
    loadCountryIndex().then((v) => alive && setIdx(v));
    return () => { alive = false; };
  }, []);
  return idx;
}

// The board's `qsL(r.qs)`: its own `qs` strings carry QS's tie marker ("=20"),
// which abroad100.js's bare `qsRank` does not. These are the ids the board
// prints with "=" (read off its abroad-data.json); everything else is
// "#<rank>", including the three unranked rows, which the board prints "#NR".
const TIED_IDS = new Set([3, 5, 7, 8, 9, 12, 14, 17, 19, 32, 35, 36, 38, 39, 40, 41, 43, 44, 45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 81, 84, 86, 87, 89, 90, 91, 100]);
export const boardQsLabel = (r) => `${TIED_IDS.has(r.id) ? "=" : "#"}${r.qsRank}`;
