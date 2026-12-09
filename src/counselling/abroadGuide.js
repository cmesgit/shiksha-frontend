import { useEffect as useEffectH, useState as useStateH } from "react";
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

// ── The live header height ───────────────────────────────────────────
// `--skn-header-h` is a fixed 82px, but the real fixed header is 78px, or
// 118px under the announcement bar (72/112px on phones). The guide's sticky
// side list and the section-change scroll both need the REAL figure, or the
// list's top slides under the header (seen on Ireland, 2026-12-10). Read
// it off `.skn-spacer`, the element that holds content below the header.
export const liveHeaderH = () => {
  const el = typeof document !== "undefined" && document.querySelector(".skn-spacer");
  return el ? el.getBoundingClientRect().height : 82;
};
export function useLiveHeaderH() {
  const [h, setH] = useStateH(82);
  useEffectH(() => {
    const el = document.querySelector(".skn-spacer");
    const read = () => setH(liveHeaderH());
    read();
    if (!el || typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", read);
      return () => window.removeEventListener("resize", read);
    }
    const ro = new ResizeObserver(read);   // also fires when the bar is dismissed
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return h;
}

/** Bring the top of `el` to just under the fixed header (instead of the page top). */
export function scrollToUnderHeader(el) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - liveHeaderH() - 12;
  try { window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } catch { window.scrollTo(0, Math.max(0, y)); }
}
