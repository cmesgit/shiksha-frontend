// The Career Counselling v3 board's guide library, as the board itself builds
// it: its eleven short guides (four India stage guides + seven study-abroad
// guides), their card metadata (GMETA) and the view-model helpers the board
// uses to turn a guide into a card — gcInfo, guideMeta, metaCard and the
// library's journey/group lists. Owner decision 2026-12-09: "ignore the cms,
// the design is the truth" — these guides replace the CMS guides everywhere
// the board links a guide (hubs, landing search, library, My Path, reader).
//
// The CMS guides are still served for slugs the board does not have
// (`study-abroad`, `study-in-india`): Admission Abroad / Admission India link
// those, and their reader was matched to a different board.
//
// Data files are the board's own, verbatim: data/guidesIndia.js (INDIA_SHORT)
// and data/guidesAbroadShort.js (the board's guidesAbroad.js, ABROAD_GUIDES).
import { INDIA_SHORT } from "./data/guidesIndia";
import { ABROAD_GUIDES } from "./data/guidesAbroadShort";
import { GMETA, GC_KICKER, mapSlug } from "./data/guideMeta";
import { ICON_PATHS } from "./ccIconPaths";

export { GMETA, mapSlug };

// The board's guidesData, restricted to what GMETA can reach: guides.js's
// long guides are only ever shadowed by INDIA_SHORT (same slugs) or reached
// through mapSlug, so the eleven short guides are the whole readable library.
export const BOARD_GUIDES = [...INDIA_SHORT, ...ABROAD_GUIDES];

export const boardGuide = (slug) => {
  const s = mapSlug(slug);
  return BOARD_GUIDES.find((g) => g.slug === s) || null;
};

/** The board's route for a guide (its `go("guide", {guideSlug})`). */
export const guidePath = (slug) => `/counselling/guides/${slug}`;

// realActivities(): none of the short guides has activities, but keep the
// board's count so the meta line is the board's formula, not a guess.
const NON_ACTIVITY_TITLES = new Set(["introduction", "key takeaways", "remember", "chapter summary", "summary"]);
const realActivities = (list) => (list || []).filter((a) => !NON_ACTIVITY_TITLES.has((a.title || "").trim().toLowerCase()));

/** board gcInfo(g) */
export function gcInfo(g) {
  const ab = g.region === "abroad";
  const K = GC_KICKER[g.slug] || [g.audience, "book"];
  return { stage: ab ? "Study abroad" : "Study in India", kicker: K[0], ip: ICON_PATHS[K[1]], gcCls: "gc sm" + (ab ? " ab" : ""), rec: false };
}

/** board guideMeta(g) */
export function guideMeta(g) {
  const gd = BOARD_GUIDES.find((x) => x.slug === g.slug);
  if (gd && Array.isArray(gd.chapters)) {
    const n = gd.chapters.length;
    const a = realActivities(gd.activities).length;
    const rm = g.readMin || gd.readMin || Math.max(3, Math.round(JSON.stringify(gd.chapters).replace(/"[a-z]+":/g, " ").split(/\s+/).length / 200));
    return rm + " min read · " + n + " topics" + (a ? " · " + a + " activities" : "") + " · Read →";
  }
  return "Read guide →";
}

/** board metaCard(g) — `to` replaces the board's onOpen go("guide", …). */
export function metaCard(g) {
  const meta = guideMeta(g);
  return { ...g, ...gcInfo(g), metaText: meta, metaTopics: meta.replace(/\s*·?\s*Read\s*→\s*$/, ""), to: guidePath(g.slug) };
}

const guideText = (() => {
  const cache = {};
  return (slug) => {
    if (cache[slug] == null) { const gd = BOARD_GUIDES.find((x) => x.slug === slug); cache[slug] = gd ? JSON.stringify(gd).toLowerCase() : ""; }
    return cache[slug];
  };
})();

/** board guideMatch(g, q) */
export const guideMatch = (g, q) =>
  (g.title + " " + g.blurb + " " + g.audience + " " + (g.stage || "")).toLowerCase().includes(q) || guideText(g.slug).includes(q);

// ── Library v2 (the board's v.libJourney / v.libGroups) ──
const GI = { "abroad-basics": "compass", "abroad-country": "globe", "abroad-after-12": "book", "abroad-after-ug": "award", "abroad-apply": "clipboard", "abroad-cost": "coins", "abroad-visa": "plane" };
export const STAGE_K = { "middle-school": "For Class 6–8", "secondary-school": "For Class 9–10", "class-11-12": "For Class 11–12", "undergraduate": "For college students" };
export const AK = { "abroad-basics": "The basics", "abroad-country": "Countries & universities", "abroad-after-12": "After Class 12", "abroad-after-ug": "After graduation", "abroad-apply": "Applications", "abroad-cost": "Costs & scholarships", "abroad-visa": "Visa & moving" };
const AG = [["Getting started", "New to the idea? Begin here.", ["abroad-basics", "abroad-country"]], ["Your route", "Pick the guide for where you are now.", ["abroad-after-12", "abroad-after-ug"]], ["Apply & go", "Tests, money and visas, step by step.", ["abroad-apply", "abroad-cost", "abroad-visa"]]];

/** The board's recommended India / abroad guide for a class level string. */
export function recommendedFor(lvl = "") {
  const recIn = /6/.test(lvl) && /8/.test(lvl) ? "middle-school" : /9|10/.test(lvl) ? "secondary-school" : /11|12/.test(lvl) ? "class-11-12" : lvl ? "undergraduate" : "";
  const late = /Undergraduate|Graduate|Working|Diploma/.test(lvl);
  const recAb = lvl ? (late ? "abroad-after-ug" : /11|12/.test(lvl) ? "abroad-after-12" : "abroad-basics") : "";
  return { recIn, recAb };
}

export function libCard(g, kicker, rec) {
  return {
    ...metaCard(g), kicker, rec: !!rec,
    cls: "lb-card" + (g.region === "abroad" ? " ab" : "") + (rec ? " is-rec" : ""),
    rowCls: "lr" + (g.region === "abroad" ? " ab" : "") + (rec ? " is-rec" : ""),
    ip: ICON_PATHS[GI[g.slug] || "book"],
    readLabel: (g.readMin || 3) + " min read",
  };
}

const bySlug = (sl) => GMETA.find((x) => x.slug === sl);

export function libJourney(recIn = "") {
  return ["middle-school", "secondary-school", "class-11-12", "undergraduate"]
    .map((sl, i) => { const g = bySlug(sl); return g ? { ...libCard(g, STAGE_K[sl], sl === recIn), n: String(i + 1) } : null; })
    .filter(Boolean);
}

export function libGroups(recAb = "") {
  return AG.map(([t, sub, sls], i) => ({
    n: String(i + 1), title: t, sub,
    cards: sls.map(bySlug).filter(Boolean).map((g) => libCard(g, AK[g.slug], g.slug === recAb)),
  }));
}

// The board hub's enrich(): stage label, three "what you'll learn" lines
// from the guide's own highlights, and the .gc class.
const STAGE_ICON = { "middle-school": "bulb", "secondary-school": "target", "class-11-12": "compass", "undergraduate": "award" };
export function hubEnrich(g, stage, ab) {
  const gd = BOARD_GUIDES.find((x) => x.slug === g.slug) || {};
  return { ...g, stage, learn: (gd.highlights || []).slice(0, 3), gcCls: "gc" + (ab ? " ab" : "") + (g.rec ? " is-rec" : ""), ip: ab ? g.ip : ICON_PATHS[STAGE_ICON[g.slug] || "book"] };
}
