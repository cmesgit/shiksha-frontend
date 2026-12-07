import { homeField, homeCollection } from "../../content/homeDisplay";
import { useEffect, useRef } from "react";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import ScribbleIcon from "../icons/ScribbleIcon";
import { sanitizeInline } from "../../utils/sanitizeInline";
import whyPhoto from "../../assets/lecture-hall-sunrise.jpeg";

/* Section-scoped styles, ported from the design handoff's WhyChooseShiksha.jsx —
   shared tokens (--coral, --violet, --green, etc.) come from ShikshaHome.css,
   imported once by the homepage composer. */
const css = `.why:not(:has(.why-vis)){grid-template-columns:minmax(0,1fr)}
.why{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(36px,5vw,70px);align-items:center}
.why-vis{position:relative;display:grid;place-items:center;padding:14px}
.why-panel{position:relative;width:min(400px,96%);aspect-ratio:1/1.02;border-radius:34px;background:linear-gradient(150deg,var(--coral),var(--coral-dark));display:grid;place-items:center;box-shadow:var(--sh)}
.why-photo{width:88%;height:88%;object-fit:cover;border-radius:24px;display:block;
  box-shadow:0 20px 30px rgba(0,0,0,.14)}
.why-play{position:absolute;right:16%;bottom:14%;width:60px;height:60px;border-radius:50%;background:#fff;color:var(--coral);display:grid;place-items:center;box-shadow:var(--sh-lg);cursor:pointer;z-index:4}
.why-play svg{width:22px;height:22px;margin-left:3px}
.badge .bi{width:32px;height:32px;border-radius:10px;display:grid;place-items:center}
.badge .bi svg{width:17px;height:17px}
.b-tl{top:6%;left:-4%}
.b-tr{top:20%;right:-6%}
.b-bl{bottom:12%;left:-6%}
.why-copy .eyebrow{align-items:flex-start}
.why-copy h2{font-size:clamp(27px,3.7vw,40px);font-weight:700}
.why-copy>p{margin-top:16px;color:var(--body);font-size:15.5px;max-width:520px}
.checks{margin-top:24px;display:flex;flex-direction:column;gap:16px}
.check{display:flex;align-items:flex-start;gap:13px}
.check .ck{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;margin-top:1px}
.check .ck svg{width:14px;height:14px;color:#fff}
.check b{font-family:var(--display);font-weight:600;font-size:15.5px;color:var(--ink)}
.check p{font-size:13.5px;color:var(--body);margin-top:2px}
.why-copy .btn{margin-top:30px}
/* The three badges hang outside .why-vis on purpose (-4% to -6%), and on a
   wide screen the page gutter absorbs the overhang. Below ~1200px the gutter
   is narrower than the overhang, so .b-tr pushed 29px past the viewport and
   gave the whole document a horizontal scrollbar — measured at 926px, where
   it reached 955 against a 926 viewport.
   Pulled flush at that breakpoint rather than clipped: the badges still
   overlap the artwork and read the same, and nothing is cut off. */
@media(max-width:1200px){
  .b-tl{left:0}
  .b-tr{right:0}
  .b-bl{left:0}
}
@media(max-width:980px){
  .why{grid-template-columns:1fr}
  .why-copy{text-align:center}
  .why-copy .eyebrow{align-items:center}
  .why-copy>p{margin-left:auto;margin-right:auto}
  .checks{max-width:460px;margin-left:auto;margin-right:auto;text-align:left}
  .why-vis{order:-1;margin-bottom:8px}
}

/* design_handoff_homepage_v5 §3.5 — the "compact" variant paired with Faq's
   own compact variant in a two-column row (§3.7's pairing wrapper, built in
   ShikshaHome.jsx). New code, so --sk-* throughout, unlike the --coral/
   --violet/--green full-width variant above, which this doesn't touch. */
.why-compact-kicker{font-family:var(--sk-font);font-size:12px;font-weight:700;letter-spacing:.12em;color:var(--sk-green-dark)}
.why-compact h2{margin:28px 0 0;font-family:var(--sk-font);font-size:38px;font-weight:700;letter-spacing:-.01em;color:var(--sk-green-deep)}
.why-compact>p{margin:28px 0 0;font-family:var(--sk-font);font-size:16px;line-height:1.7;color:var(--sk-body)}
.why-compact-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 40px;margin-top:32px}
.why-compact-item{padding-left:16px;border-left:2px solid var(--sk-line-2)}
.why-compact-item b{display:block;font-family:var(--sk-font);font-size:15.5px;font-weight:600;color:var(--sk-ink)}
.why-compact-item p{margin-top:4px;font-family:var(--sk-font);font-size:13.5px;line-height:1.55;color:var(--sk-body)}
@media(max-width:620px){.why-compact-grid{grid-template-columns:1fr}}
/* Full-width variant only: scoped to this section rather than reusing the
   shared .wrap (ShikshaHome.css, 1180px/24px) that non-homepage pages also
   render through — matches the 1440px/16px width every other v5 homepage
   section uses. Widening .wrap itself would change those other pages too. */
.why-wrap{max-width:1440px;margin:0 auto;padding:0 24px}`;

// §3.5's compact grid is static copy, not the CMS `items` collection the
// full-width variant renders above (that's still 3 rows today, with
// different body text) — the handoff's own spec gives these 4 titles and
// says "copy in the reference" for the bodies, same static-copy treatment
// as SkillDevBand.
const COMPACT_POINTS = [
  { title: "Structured, board-aligned learning", body: "Concept-clear courses for Classes 8–12, aligned to CBSE, NCERT and MBSE." },
  { title: "Live classes with recorded revision", body: "Attend live, then revise with recordings at your own pace." },
  { title: "Expert faculty", body: "Educators and subject mentors who know the syllabus inside out." },
  { title: "Flexible learning", body: "Learn on the web or the Android app, wherever you are." },
];

// Checklist bullets all share the same checkmark glyph in the design handoff
// (only the pill's background tint differs, coral/violet/green by item) —
// this map exists so a future CMS icon key still resolves to *something*
// sane, while the seeded "board"/"live"/"guidance" keys render pixel-identical
// to the original.
const CHECK_SVG = (
  <ScribbleIcon name="check" />
);
const ICONS = {
  board: CHECK_SVG,
  live: CHECK_SVG,
  guidance: CHECK_SVG,
};
const FALLBACK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /></svg>
);

// Per-item pill tint, keyed by icon so the seeded rows reproduce the
// original's coral/violet/green sequence; unseen icon keys just cycle by
// position, same fallback convention as WhyShiksha's DEFAULT_TINT_CYCLE.
const ICON_TINT = { board: "--coral", live: "--violet", guidance: "--green" };
const DEFAULT_TINT_CYCLE = ["--coral", "--violet", "--green"];

// Floating badge icon glyphs, extracted verbatim from the design handoff.
// Keyed to match the icon strings seeded on HomeFloater rows.
const BADGE_ICONS = {
  live: (
    <ScribbleIcon name="video" />
  ),
  folder: (
    <ScribbleIcon name="book" />
  ),
  check: (
    <ScribbleIcon name="check" />
  ),
};

const DEFAULT_ITEMS = [
  { icon: "board", title: "Structured, board-aligned learning", body: "Concept-clear courses for Classes 8–12, aligned to CBSE, NCERT and MBSE." },
  { icon: "live", title: "Live classes with recorded revision", body: "Attend live for real-time guidance, then rewatch lessons anytime you need them." },
  { icon: "guidance", title: "Personal doubt clearing & guidance", body: "Book one-on-one sessions and get support on a schedule that fits you." },
];

// Fixed per-slot pill colors (not CMS-driven — matches the design's inline
// styles) plus the label/sublabel/icon defaults shown before any admin edit
// or while the API is unreachable, so the original static look renders
// unchanged.
const BADGE_SLOTS = {
  b_tl: { className: "b-tl", style: { background: "var(--coral-soft)", color: "var(--coral)" }, icon: "live", label: "Live + Recorded", sublabel: "" },
  // Deliberately not a count. This is a build-time default that nothing
  // recomputes, so any number here silently goes stale as the catalog changes
  // — and "17+" never matched the data anyway (the catalog is 25 courses: 18
  // live across only 9 distinct programs, each duplicated per board, plus 7
  // coming soon). An editor who wants to advertise a specific figure can set
  // one on this slot in the CMS and own keeping it true.
  b_tr: { className: "b-tr", style: { background: "#f3edff", color: "var(--violet)" }, icon: "folder", label: "Structured Programs", sublabel: "Classes 8–12 & more" },
  b_bl: { className: "b-bl", style: { background: "#dff5e9", color: "var(--green)" }, icon: "check", label: "Guest preview", sublabel: "Free · no sign-up" },
};

export default function WhyChooseShiksha({ compact = false }) {
  const rootRef = useRef(null);
  const { block, items, floaters, cmsOwnsFloaters } = useHomeContent("why_choose");

  const eyebrow = homeField("why_choose", block, "eyebrow");
  const heading = homeField("why_choose", block, "heading");
  const body =
    homeField("why_choose", block, "body");
  const ctaLabel = homeField("why_choose", block, "cta_primary_label");
  const ctaHref = homeField("why_choose", block, "cta_primary_href");
  const checks = homeCollection(block, "items", items, DEFAULT_ITEMS);

  useEffect(() => {
    // Hooks must run unconditionally, same order every render — `compact`
    // is a static prop (ShikshaHome.jsx never flips it on a mounted
    // instance), but this guard keeps that an implementation detail rather
    // than a Rules-of-Hooks hazard: the compact variant below has no .rv
    // nodes and nothing for this observer to do.
    if (compact) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    // Dead since the homepage rebuild: this section has no listeners left to
    // attach (the "Play intro" button that needed them was removed), so the
    // `on` helper it used to carry has gone with it. `cleanups` stays because
    // the observer still registers a teardown through it.
    const cleanups = [];

    // reveal on scroll
    //
    // Same shape that left three other sections permanently invisible: an
    // observer that unobserves on first reveal, plus `[]` deps, cannot cope
    // with the CMS response swapping the nodes underneath it. Nothing under
    // `.rv` here is keyed on a CMS row id today, so it wasn't actually broken —
    // but this section now renders from `block.img` too, so don't leave the
    // hazard armed for whoever next adds a keyed element.
    if (typeof IntersectionObserver === "undefined") {
      root.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
    } else {
      const io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); }
        });
      }, { threshold: 0.12 });
      root.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
      cleanups.push(function () { io.disconnect(); });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [block, items, floaters, compact]);

  // §3.7: in a paired row the wrapper (ShikshaHome.jsx) owns the section,
  // the grid and the background — this renders its copy column only, no
  // illustration/badges ("No illustration in this variant").
  if (compact) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="why-compact">
          {eyebrow && <span className="why-compact-kicker">{eyebrow}</span>}
          <h2>{heading}</h2>
          {body && <p dangerouslySetInnerHTML={{ __html: sanitizeInline(body) }} />}
          <div className="why-compact-grid">
            {COMPACT_POINTS.map((p) => (
              <div className="why-compact-item" key={p.title}>
                <b>{p.title}</b>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div ref={rootRef}>
        <section className="sec peach">
          <div className="why-wrap">
            <div className="why">
              {block?.display_settings?.image !== "hidden" && (<div className="why-vis rv">
                <div className="why-panel">
                  {/* why-photo now always renders: a CMS upload overrides
                      the default sunlit-lecture-hall photo (whyPhoto). */}
                  <img
                    className="why-photo"
                    src={homeField("why_choose", block, "img") || whyPhoto}
                    alt=""
                  />
                  {/*
                    A "Play intro" play button used to sit here with no onClick
                    at all — it looked like a video and did nothing when
                    clicked. Removed rather than stubbed: there is no intro
                    video to play yet. Restore it (with a real handler) once one
                    exists; the .why-play styles are still in the css below.
                  */}
                </div>
                {Object.entries(BADGE_SLOTS).map(([slot, def]) => {
                  const f = floaters[slot];
                  // Absent means hidden, but only once the CMS has spoken for
                  // this section — otherwise an outage would strip all three
                  // badges. See useHomeContent.
                  if (cmsOwnsFloaters && !f) return null;
                  const icon = f?.icon || def.icon;
                  const label = f?.label || def.label;
                  const sublabel = f?.sublabel ?? def.sublabel;
                  return (
                    <div className={`badge ${def.className}`} key={slot}>
                      <span className="bi" style={def.style}>
                        {BADGE_ICONS[icon] || FALLBACK_ICON}
                      </span>
                      {label}
                      {sublabel ? <small>{sublabel}</small> : null}
                    </div>
                  );
                })}
              </div>)}
              <div className="why-copy rv">
                {eyebrow && (<span className="eyebrow"><u>{eyebrow}</u></span>)}
                <h2>{heading}</h2>
                {(body) && (<p dangerouslySetInnerHTML={{ __html: sanitizeInline(body) }} />)}
                <div className="checks">
                  {checks.map((c, i) => (
                    <div className="check" key={c.id ?? i}>
                      <span className="ck" style={{ background: `var(${ICON_TINT[c.icon] || DEFAULT_TINT_CYCLE[i % DEFAULT_TINT_CYCLE.length]})` }}>
                        {ICONS[c.icon] || FALLBACK_ICON}
                      </span>
                      <div>
                        <b>{c.title}</b>
                        <p dangerouslySetInnerHTML={{ __html: sanitizeInline(c.body) }} />
                      </div>
                    </div>
                  ))}
                </div>
                {(ctaLabel && ctaHref) && (<CtaLink className="btn btn-coral" to={ctaHref}>
                  {ctaLabel}
                  <ScribbleIcon name="arrow-right" />
                </CtaLink>)}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
