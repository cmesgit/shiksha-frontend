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
  "browse_categories", "resources", "why_choose", "why_shiksha", "faq", "cta",
  // Appended last for the same reason content/0039 appends its
  // HomeSectionOrder row: this fallback must not reshuffle a homepage an
  // admin has already arranged. The band renders null when empty, so its
  // position only matters once there is something in it.
  "ticker_band",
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
@media (max-width:620px){.hm-stack-sec{padding:48px 0}}`;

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
      if (sections.length) setOrder(sections);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main>
      <style dangerouslySetInnerHTML={{ __html: PAIR_CSS }} />
      {renderSections(order)}
    </main>
  );
}
