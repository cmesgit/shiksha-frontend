import { useEffect, useState } from "react";
import "../../css/ShikshaHome.css";
import Hero from "./Hero";
import WhyShiksha from "./WhyShiksha";
import TeachersStudents from "./TeachersStudents";
import SkillDevBand from "./SkillDevBand";
import BrowseCategories from "./BrowseCategories";
import FeaturedCourses from "./FeaturedCourses";
import WhyChooseShiksha from "./WhyChooseShiksha";
import Resources from "./Resources";
import Collaborate from "./Collaborate";
import Faq from "./Faq";
import Cta from "./Cta";
import TickerBand from "./TickerBand";
import DownloadAppHome from "./DownloadAppHome";
import { getHomeSectionOrder } from "../../api/contentApi";

// Keys match content.HomeSection on the backend exactly.
const SECTION_COMPONENTS = {
  hero: Hero,
  why_shiksha: WhyShiksha,
  teachers_students: TeachersStudents,
  skill_dev: SkillDevBand,
  browse_categories: BrowseCategories,
  featured_courses: FeaturedCourses,
  why_choose: WhyChooseShiksha,
  resources: Resources,
  collaborate: Collaborate,
  faq: Faq,
  cta: Cta,
  ticker_band: TickerBand,
  download_app: DownloadAppHome,
};

// Same order as the current site and the design handoff's own composer —
// used for the first paint (no flash of blank homepage) and as a fallback
// if the CMS order table is ever empty/unreachable, so admin-configurable
// ordering can never take the homepage down.
const DEFAULT_ORDER = [
  // Requested running order: hero → who it's for → live collaboration →
  // what's on offer (featured, then categories) → support → why us → faq → cta.
  //
  // why_shiksha sits next to why_choose on purpose. They are two separate CMS
  // sections that both answer "why ShikshaCom" ("Why learners choose Shiksha"
  // and "Why choose ShikshaCom?"), and splitting them across the page read as
  // the same pitch twice. Adjacent, they read as one block — and either can be
  // hidden outright with its HomeSectionOrder.is_visible toggle in the admin
  // page editor without touching this list.
  // skill_dev (design_handoff_homepage_v5 §3.4) reads as a pair with
  // teachers_students, so it's inserted right after it here. The full
  // running-order rework (§2's new default — featured_courses before
  // teachers_students, hiding collaborate/why_shiksha/browse_categories/
  // download_app) is Phase 9's job, done on the live HomeSectionOrder CMS
  // table, not this fallback array.
  "hero", "teachers_students", "skill_dev", "collaborate", "featured_courses",
  // The noticeboard sits where visitors are already choosing what to open —
  // right after the course cards — not after the closing CTA (see
  // placeTickerBand below for the same rule applied to the CMS order).
  "ticker_band",
  "browse_categories", "resources", "why_choose", "why_shiksha", "faq", "cta",
  // Same "append last" reasoning as ticker_band above (see content/00XX's
  // migration docstring) — an admin can drag it anywhere else via the
  // Content Studio page editor once it exists.
  "download_app",
];

// Revised from design_handoff_homepage_v5 §3.7's original two-column
// wrapper: when why_choose is immediately followed by faq in the resolved
// order, both still render with their `compact` content/styling (the clean
// kicker+heading+2x2-grid look, no illustration panel — never the plain
// `compact={false}` fallback, which is the OLD pre-v5 layout, kept only for
// when one of the two is hidden/reordered away from the other), but STACKED
// full-width rather than side by side. Neither section component may reach
// into the other — this is the one place that decides it, by looking at the
// resolved `order` array itself.
const PAIR_CSS = `.hm-stack-sec{padding:80px 0}
.hm-stack-wrap{max-width:1440px;margin:0 auto;padding:0 24px}
.hm-stack-wrap + .hm-stack-wrap{margin-top:64px}
@media (max-width:620px){.hm-stack-sec{padding:48px 0}}

/* ── Homepage rhythm (scoped to .hm-main, so the same components rendered
   on other pages keep their own spacing) ─────────────────────────────────
   One vertical rhythm and one section-heading size for every band, instead
   of the 0/56/64/80/86/100px paddings and 22-42px H2s the sections had
   accumulated one at a time. The learner + Skill Dev cards stay a pair
   (24px apart, §3.4), and the Resources band stays the lighter, tighter
   one by design. */
.hm-main{--hm-sec-y:clamp(56px,7vw,96px);--hm-h2:clamp(28px,3.1vw,40px);--hm-head-gap:clamp(28px,3.4vw,44px)}
.hm-main .sec{padding:var(--hm-sec-y) 0}
.hm-main .sec-head{margin-bottom:var(--hm-head-gap)}
.hm-main .sec-head h2,
.hm-main .faq-compact-head h2,
.hm-main .announce-section .an-title{font-size:var(--hm-h2);line-height:1.15;letter-spacing:-.015em}
.hm-main .lc-sec{padding-top:var(--hm-sec-y)}
.hm-main .sdb-sec{padding-bottom:var(--hm-sec-y)}
.hm-main .hm-stack-sec{padding:var(--hm-sec-y) 0}
.hm-main .hm-stack-wrap + .hm-stack-wrap{margin-top:var(--hm-sec-y);padding-top:var(--hm-sec-y);border-top:1px solid var(--sk-line-2)}
.hm-main .res-sec{padding:clamp(48px,5.5vw,72px) 0}
.hm-main .cta2-sec{padding:var(--hm-sec-y) 0}
.hm-main .announce-section{padding:var(--hm-sec-y) 0}
.hm-main .announce-section .an-wrap{max-width:1440px}

/* FAQ: heading on the left, questions on the right (the common two-column
   FAQ pattern), so answers no longer run the full 1400px. Collapses to one
   column below 900px. */
@media (min-width:900px){
  .hm-main #faq > div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.8fr);column-gap:clamp(40px,5vw,80px);align-items:start;grid-template-rows:auto auto auto 1fr}
  .hm-main #faq .faq-compact-kicker{grid-column:1;grid-row:1}
  .hm-main #faq .faq-compact-head{grid-column:1;grid-row:2}
  .hm-main #faq .faq-compact{grid-column:2;grid-row:1 / -1;margin-top:0}
  .hm-main #faq > div > :not(.faq-compact-kicker):not(.faq-compact-head):not(.faq-compact){grid-column:1}
}

/* More on ShikshaCom: a 3-up grid, so six cards make two even rows instead
   of five plus one orphan stretched across the page. */
.hm-main .res-head h2{font-size:clamp(22px,2.2vw,28px);font-weight:700}
.hm-main .res-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:24px}
.hm-main .res-item{padding:18px 16px}
.hm-main .res-item--feature{padding:18px 16px}
.hm-main .res-item--feature .res-thumb{width:64px;height:64px;border-radius:10px}
.hm-main .res-item--feature .res-title{font-size:15px}
@media (max-width:980px){.hm-main .res-row{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.hm-main .res-row{grid-template-columns:1fr}}`;

/* The closing CTA ("Your learning starts here") is the page's last word
   before the footer. content/0039 appended the ticker_band HomeSectionOrder
   row LAST, so on both boxes the noticeboard rendered after it — a second
   board straight on top of the footer's "Latest updates". If the CMS order
   puts the band after the CTA, it is moved to just after the course cards
   (or just before the CTA when there are none). Any position an admin picks
   BEFORE the CTA is left exactly as arranged. */
function placeTickerBand(order) {
  const band = order.indexOf("ticker_band");
  const cta = order.indexOf("cta");
  if (band < 0 || cta < 0 || band < cta) return order;
  const rest = order.filter((s) => s !== "ticker_band");
  const featured = rest.indexOf("featured_courses");
  const at = featured >= 0 ? featured + 1 : rest.indexOf("cta");
  rest.splice(at, 0, "ticker_band");
  return rest;
}

function renderSections(order) {
  const nodes = [];
  for (let i = 0; i < order.length; i++) {
    const section = order[i];
    if (section === "why_choose" && order[i + 1] === "faq") {
      nodes.push(
        <section className="hm-stack-sec" key="why_choose+faq">
          <div className="hm-stack-wrap">
            <WhyChooseShiksha compact />
          </div>
          {/* Faq's own id="faq" anchor only exists on its full-width
              return — carry the anchor here so Phase 5's learner-card
              "How it works" link (#faq) still resolves when stacked. */}
          <div className="hm-stack-wrap" id="faq">
            <Faq compact />
          </div>
        </section>
      );
      i += 1; // faq is consumed by the stack, skip it on the next iteration
      continue;
    }
    const Section = SECTION_COMPONENTS[section];
    if (Section) nodes.push(<Section key={section} />);
  }
  return nodes;
}

export default function ShikshaHome() {
  const [order, setOrder] = useState(DEFAULT_ORDER);

  useEffect(() => {
    let alive = true;
    getHomeSectionOrder().then((rows) => {
      if (!alive) return;
      const sections = (rows || [])
        .map((r) => r.section)
        .filter((section) => SECTION_COMPONENTS[section]);
      if (sections.length) setOrder(placeTickerBand(sections));
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="hm-main">
      <style dangerouslySetInnerHTML={{ __html: PAIR_CSS }} />
      {renderSections(order)}
    </main>
  );
}
