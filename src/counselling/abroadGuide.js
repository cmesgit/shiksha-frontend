// The Admission Abroad board's own study-abroad guide — shared by the guide
// reader (AbroadGuidePage) and every screen that links into it (home's
// steps / guide teaser / stats strip, the university page's planning cards).
//
// The data is the board's, verbatim, under public/abroad-guide/ (see
// AbroadGuidePage.jsx). Owner decision 2026-12-09: nothing here comes from
// the CMS.

export const GUIDE_BASE = `${import.meta.env.BASE_URL}abroad-guide/`;

/** The board's `goGuide(n, i)` as a route. */
export const guidePath = (n = 1, i = 0) => `/admission/abroad/guide/${n}/${i}`;

let indexPromise = null;
/** guide/index.json: [{n, title, sections: [{id, title}]}], fetched once. */
export function loadGuideIndex() {
  if (!indexPromise) {
    indexPromise = fetch(`${GUIDE_BASE}index.json`)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((gi) => {
        if (!Array.isArray(gi) || !gi.length) indexPromise = null; // let a later mount retry
        return Array.isArray(gi) ? gi : [];
      });
  }
  return indexPromise;
}

// ── Country guides ───────────────────────────────────────────────────
// The board's countries/index.json (why · intakes · cost · visa · work per
// destination) and countries/<slug>.json (the "In this guide" sections, each
// a list of {q, blocks}), verbatim under public/abroad-countries/. Slugs are
// the board's and equal countrySlug() for all 56 destinations.
export const COUNTRY_BASE = `${import.meta.env.BASE_URL}abroad-countries/`;

let countryIndexPromise = null;
export function loadCountryIndex() {
  if (!countryIndexPromise) {
    countryIndexPromise = fetch(`${COUNTRY_BASE}index.json`)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((idx) => {
        if (!Array.isArray(idx) || !idx.length) countryIndexPromise = null;
        return Array.isArray(idx) ? idx : [];
      });
  }
  return countryIndexPromise;
}

const countryCache = {};
/** board loadCountry(slug): on failure {sections: []}. */
export function loadCountryGuide(slug) {
  if (!countryCache[slug]) {
    countryCache[slug] = fetch(`${COUNTRY_BASE}${slug}.json`)
      .then((r) => (r.ok ? r.json() : { sections: [] }))
      .catch(() => ({ sections: [] }));
  }
  return countryCache[slug];
}

// board blocksView(): {tr} → table (first row is the head), {ul}, {h}, else {p}.
export const blocksView = (bl) =>
  (bl || []).map((b) => {
    if (b.tr) {
      const rows = Array.isArray(b.tr[0]) ? b.tr : [b.tr];
      return { kind: "table", head: rows[0] || [], rows: rows.slice(1) };
    }
    if (b.ul) return { kind: "ul", items: b.ul };
    if (b.h) return { kind: "h", text: b.h };
    return { kind: "p", text: b.p || "" };
  });
