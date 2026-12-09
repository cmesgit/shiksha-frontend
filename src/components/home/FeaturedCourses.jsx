import { homeField, homeCollection } from "../../content/homeDisplay";

import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { FEATURED_COURSES, COURSE_TABS, ALL_TAB } from "./homeData";
import { getPublicFeatured, toFeaturedCard } from "../../api/coursesApi";
import { useHomeContent } from "../../hooks/useHomeContent";
import useEnrollmentStatus, { enrollLabelFor } from "../../hooks/useEnrollmentStatus";
import { useAuth } from "../../contexts/AuthContext";

// Only the .fc-* rules for this grid. The shared tokens and the
// .wrap/.sec/.sec-head/.eyebrow/.btn vocabulary this markup also uses come
// from ShikshaHome.css, imported once by the homepage composer
// (ShikshaHome.jsx) — which is the only place this component renders.
import CourseCard from "../courses/CourseCard";
import CourseBanner from "../courses/CourseBanner";
import "../../css/FeaturedCourses.css";
import ScribbleIcon from "../icons/ScribbleIcon";


// ── Icons (paths copied 1:1 from the original static markup) ──────────────
// NOTE: StarSVG/StarRow lived here and rendered `stars` + `review_count` from
// the showcase card. Those were hand-typed numbers, not an aggregate over any
// review table — the platform has no course-review model at all — so the card
// was showing fabricated social proof. Removed along with the backend columns
// (content migration 0017). Re-add only when real reviews exist to average.
const ArrowSVG = () => <ScribbleIcon name="arrow-right" />;

const CAT_ICON_PATHS = {
  compass: <><circle cx="12" cy="12" r="9" /><path d="m14.8 9.2-1.6 4.8-4.8 1.6 1.6-4.8z" /></>,
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6h5" />,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>,
  bank: <><path d="M4 21V7l7-3 7 3v14" /><path d="M9 21v-5h4v5" /><path d="M8 10h.01M8 14h.01M13 10h.01M13 14h.01" /></>,
  shield: <path d="M12 3l7 3v5c0 5-3 9-7 10-4-1-7-5-7-10V6z" />,
};

// Category keys with a scribble-set equivalent; the rest keep their own paths.
const CAT_SCRIBBLE = {
  book: "book",
  flask: "science",
  calc: "calculator",
  medal: "award",
  institution: "school",
};

function CatIcon({ icon }) {
  if (!CAT_ICON_PATHS[icon]) {
    return <ScribbleIcon name={CAT_SCRIBBLE[icon] || "book"} color="#fff" />;
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {CAT_ICON_PATHS[icon]}
    </svg>
  );
}

/* Adapter: a featured/showcase card -> the shared CourseCard's model.
 *
 * Spreads `c` so the navigation handlers still receive courseId/courseSlug/
 * to/state and keep working untouched. The added keys are display-only.
 */
function homeBanner(c) {
  const m = /class\s*(\d{1,2})/i.exec(c.title || "");
  const stream = ["Science", "Commerce", "Arts"].find((x) => new RegExp(x, "i").test(`${c.title} ${c.lvl}`));
  return m
    ? <CourseBanner classLevel={Number(m[1])} subtitle={stream} />
    : <CourseBanner exam />;
}

function toHomeCard(c) {
  return {
    ...c,
    categories: c.cats,
    image: c.img,
    // No photo: a generated banner (class/stream art, or the exam art for
    // competitive and board cards) on top of the cycling tint, so no card
    // is a bare colour block. A real photo wins and suppresses it.
    banner: c.img ? null : homeBanner(c),
    // The card's own artwork, used only when there is no photo. The full
    // linear-gradient() wrapper belongs here because `grad` stores the STOPS
    // only — the same split the admin preview got wrong.
    gradient: `linear-gradient(135deg,${c.grad})`,
    icon: <CatIcon icon={c.icon} />,
    levelLabel: c.lvl,
    // No icon in the meta line per design_handoff_homepage_v5 §3.2 — the
    // reference's "1 Year · Online · Full access" row is plain text.
    isFree: c.free,
    amount: c.price,
    isComingSoon: c.soon,
    isExplore: c.explore,
    // A showcase row with no linked course has no chapters to show, and an
    // "Explore Programs" card is a category rather than a course.
    canViewSyllabus: !c.explore && !c.soon && !!(c.courseSlug || c.courseId),
    arrow: <ArrowSVG />,
    revealOnScroll: true,
  };
}

// Same static fallback as the original homepage — replaced by the CMS
// "featured_courses" content block the moment it's populated, matching the
// "replace-if-present" convention used by Cta/Resources/WhyChooseShiksha.
const DEFAULTS = {
  eyebrow: "Featured Courses",
  heading: "Explore our",
  heading_secondary: "popular courses",
  subhead:
    "Some of our most popular academic and competitive programs, built to help learners succeed with structured guidance.",
};

// Tinted header blocks cycle through these five, by position in the rail —
// not per-course — per design_handoff_homepage_v5 §3.2.
const TINT_CLASSES = ["fc-tint-mint", "fc-tint-cream", "fc-tint-lavender", "fc-tint-pink", "fc-tint-sky"];

// Two full rows at the 3-column desktop grid. Overridable per-environment via
// the featured_courses block's extra.max_cards — see the note where it's read.
const DEFAULT_MAX_CARDS = 6;

// Auto-scroll speed for the rail, in px per second. Slow enough to read a card
// as it passes, fast enough to read as motion.
const MARQUEE_PX_PER_SEC = 32;

export default function FeaturedCourses() {
  const rootRef = useRef(null);
  const gridRef = useRef(null);
  // True once the rail is wider than its viewport and motion is allowed —
  // only then is the card set rendered twice for the seamless loop.
  const [looping, setLooping] = useState(false);
  const navigate = useNavigate();
  const { block } = useHomeContent("featured_courses");
  // Anonymous visitors short-circuit inside the hook and issue no requests, so
  // this stays safe on the public homepage.
  const { isAuthenticated } = useAuth();
  const { statusByCourseId } = useEnrollmentStatus(isAuthenticated);
  const [courses, setCourses] = useState(FEATURED_COURSES);
  const [activeTab, setActiveTab] = useState(ALL_TAB.id);
  // Seeded with the fallback so the tab row paints on first render, then
  // replaced by the CMS rows the featured payload carries.
  const [tabs, setTabs] = useState(COURSE_TABS);

  const eyebrow = homeField("featured_courses", block, "eyebrow");
  const heading = homeField("featured_courses", block, "heading");
  const headingSecondary = homeField("featured_courses", block, "heading_secondary");
  const subhead = homeField("featured_courses", block, "subhead");

  // Paint immediately with the curated fallback (homeData.js), then swap in
  // real CMS showcase rows if the backend has any active ones — see
  // homeData.js's own header comment for why the fallback stays.
  useEffect(() => {
    let cancelled = false;
    getPublicFeatured().then(({ cards, tabs: apiTabs }) => {
      if (cancelled) return;
      if (cards.length) setCourses(cards.map(toFeaturedCard));
      // Tabs are CMS rows now (content.ShowcaseCategory). Only replace the
      // fallback when the backend actually sent some: an empty list means
      // either a stale cached response written before the backend sent the
      // key, or a failure — and rendering a grid with no filters at all is
      // worse than rendering the three it has always had.
      // ALL_TAB is prepended here, not sent by the server. Without it the
      // default activeTab ("all") would match no tab at all and the grid would
      // load empty with no way back.
      if (apiTabs.length) {
        setTabs([ALL_TAB, ...apiTabs]);
        // The fallback row is clickable before this response lands, so a
        // visitor can already have selected a tab the CMS has since switched
        // off. Falling back to All beats an empty grid with nothing selected.
        setActiveTab((cur) =>
          cur === ALL_TAB.id || apiTabs.some((t) => t.id === cur)
            ? cur
            : ALL_TAB.id
        );
      }
    });
    return () => { cancelled = true; };
  }, []);

  // How many cards the homepage grid shows. Every active ShowcaseCourse row is
  // returned by /courses/public/featured/ and nothing used to cap the grid, so
  // the homepage grew a card at a time as rows were added — 18 rows meant six
  // rows of cards. The "All courses" link below the grid is the way through to
  // the full catalog.
  //
  // Editable per-environment via the featured_courses block's extra.max_cards
  // so the number can be tuned without a deploy; 0 or a blank value means "no
  // cap", which is the only way back to the old behaviour.
  const rawMaxCards = block?.extra?.max_cards;
  const parsedMaxCards = Number(rawMaxCards);
  const maxCards =
    rawMaxCards === undefined || rawMaxCards === null || rawMaxCards === ""
      ? DEFAULT_MAX_CARDS
      : parsedMaxCards;

  const matching =
    activeTab === "all"
      ? courses
      : courses.filter((c) => c.cats.includes(activeTab));

  const capped = Number.isFinite(maxCards) && maxCards > 0;

  // The "All" tab has to represent the whole catalog, but a flat slice of it
  // could not. Showcase rows are ordered by the admin's `order`, and the seed
  // lays every Class 8–12 card down first, so `matching.slice(0, 6)` returned
  // six Class 8–12 cards and nothing else — the Boards and Competitive cards
  // were invisible unless a visitor thought to click their tab. On a section
  // headed "academic and competitive programs" that is exactly backwards.
  //
  // So on "All" only, deal one card from each category in turn (a card with
  // several categories is dealt once, under its first) before taking a second
  // from any. Within a category the admin's `order` still decides, and a
  // category with fewer cards than the others simply drops out of later
  // rounds rather than holding a slot open.
  const interleaveByCategory = (list) => {
    const buckets = new Map();
    list.forEach((c) => {
      const key = c.cats?.[0] || "";
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(c);
    });
    const queues = [...buckets.values()];
    const out = [];
    while (out.length < list.length) {
      let dealt = false;
      for (const q of queues) {
        const next = q.shift();
        if (next) { out.push(next); dealt = true; }
      }
      if (!dealt) break; // every queue empty — guards against an infinite loop
    }
    return out;
  };

  const ordered =
    activeTab === "all" && capped ? interleaveByCategory(matching) : matching;

  const visible = capped ? ordered.slice(0, maxCards) : ordered;

  // /courses/:slug resolves by slug (Courses.jsx -> getPublicCourseBySlug), so
  // the old `/courses/${c.courseId}` sent a UUID into a slug lookup, 404'd, and
  // silently dropped the visitor on the bare catalog — every "Enroll now" on a
  // course-linked card was dead. Prefer the slug; fall back to the id via the
  // `?open=` path the catalog does resolve by id.
  const goToCourse = (c) => {
    if (c.courseSlug) navigate(`/courses/${c.courseSlug}`);
    else if (c.courseId) navigate(`/courses?open=${c.courseId}`);
    else if (c.to) navigate(c.to, c.state ? { state: c.state } : undefined);
    else navigate("/courses");
  };


  // Reveal-on-scroll, scoped to this section and re-attached whenever the
  // card list changes (real CMS rows swap in, or a tab filter re-renders).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      },
      { threshold: 0.12 }
    );
    root.querySelectorAll(".rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
    // `looping` too: the marquee's cloned cards mount later and need revealing.
  }, [courses, activeTab, looping]);

  // Continuous, looping marquee for the card rail. The set is rendered twice
  // and scrollLeft wraps back by exactly one set's width, so the seam never
  // shows. It drives scrollLeft (not a CSS transform) so touch, wheel and
  // trackpad scrolling keep working; any manual scroll is adopted as the new
  // position. Pauses on hover, keyboard focus, touch and hidden tabs, and
  // never starts under prefers-reduced-motion.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return undefined;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    // Decide whether the single set overflows. Measured from the real cards
    // so it holds at every breakpoint; re-checked on resize.
    const measureFits = () => {
      const cards = el.querySelectorAll(":scope > .fc-card");
      if (!cards.length) return true;
      const last = cards[cards.length - 1];
      const setWidth = last.offsetLeft + last.offsetWidth - cards[0].offsetLeft;
      return setWidth <= el.clientWidth;
    };
    const checkLoop = () => setLooping(!reduce?.matches && !measureFits());
    const ro = new ResizeObserver(checkLoop);
    ro.observe(el);
    return () => ro.disconnect();
  }, [visible.length, activeTab, courses]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || !looping) return undefined;
    let raf = 0;
    let last = 0;
    let pos = el.scrollLeft;
    let hovered = false;
    let focused = false;
    let touchUntil = 0;

    const loopWidth = () => {
      const first = el.querySelector(":scope > .fc-card");
      const clone = el.querySelector(".fc-clones .fc-card");
      return first && clone ? clone.offsetLeft - first.offsetLeft : 0;
    };

    const tick = (t) => {
      const dt = last ? Math.min(t - last, 100) : 0;
      last = t;
      // A manual scroll moved us: adopt it rather than snapping back.
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      const paused = hovered || focused || t < touchUntil || document.hidden;
      if (!paused) pos += (MARQUEE_PX_PER_SEC * dt) / 1000;
      const w = loopWidth();
      if (w > 0) {
        if (pos >= w) pos -= w;
        else if (pos < 0) pos += w;
      }
      el.scrollLeft = pos;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onEnter = () => { hovered = true; };
    const onLeave = () => { hovered = false; };
    const onFocusIn = () => { focused = true; };
    const onFocusOut = (e) => { if (!el.contains(e.relatedTarget)) focused = false; };
    const onTouch = () => { touchUntil = performance.now() + 2500; };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    el.addEventListener("touchstart", onTouch, { passive: true });
    el.addEventListener("touchmove", onTouch, { passive: true });
    el.addEventListener("touchend", onTouch, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      el.removeEventListener("touchstart", onTouch);
      el.removeEventListener("touchmove", onTouch);
      el.removeEventListener("touchend", onTouch);
    };
  }, [looping, visible.length, activeTab]);

  const renderCard = (c, i, clone) => (
    <CourseCard
      key={clone ? `clone-${c.title}` : c.title}
      variant="home"
      card={{ ...toHomeCard(c), tintClass: TINT_CLASSES[i % TINT_CLASSES.length] }}
      onAction={goToCourse}
      // Only course-linked cards can be enrolled in; a board or
      // "Explore Programs" card has no course id to look up.
      enrollmentStatus={c.courseId ? statusByCourseId[c.courseId] : undefined}
    />
  );

  return (
    <>
      <section className="sec" id="courses" ref={rootRef}>
        <div className="fc-wrap">
          <div className="sec-head rv">
            {eyebrow && (<span className="eyebrow"><u>{eyebrow}</u></span>)}
            <h2>{heading}{headingSecondary ? <> <span className="em">{headingSecondary}</span></> : null}</h2>
            {(subhead) && (<p>{subhead}</p>)}
          </div>

          <div className="fc-tabs rv" role="tablist" aria-label="Filter courses">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className="fc-tab"
                role="tab"
                aria-selected={activeTab === t.id}
                data-filter={t.id}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div
            className={`fc-grid${looping ? " is-marquee" : ""}`}
            id="courseGrid"
            ref={gridRef}
          >
            {visible.map((c, i) => renderCard(c, i, false))}
            {/* The loop's second copy: hidden from assistive tech and the
                tab order (inert), so it is decoration, not duplicate links. */}
            {looping && (
              <div className="fc-clones" inert aria-hidden="true">
                {visible.map((c, i) => renderCard(c, i, true))}
              </div>
            )}
          </div>

          <div className="center rv">
            <Link className="btn btn-ghost" to="/courses">
              View all courses <ArrowSVG />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
