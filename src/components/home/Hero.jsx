import { homeField } from "../../content/homeDisplay";
import { useEffect, useState } from "react";
import { getDemoVideos, getHeroHighlights } from "../../api/contentApi";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import { PLAY_DEMO_EVENT } from "./DemoVideoButton";
import ScribbleIcon from "../icons/ScribbleIcon";
import heroPhoto from "../../assets/home/hero.jpg";
import heroBg1 from "../../assets/home/hero-bg-1.jpg";
import heroBg2 from "../../assets/home/hero-bg-2.jpg";
import heroBg3 from "../../assets/home/hero-bg-3.jpg";
import heroBg4 from "../../assets/home/hero-bg-4.jpg";

// Faint photographic backdrop behind the whole hero, crossfading slowly
// through these. Decorative only (empty alt, aria-hidden) and kept well under
// the mint wash so the headline contrast is unchanged.
const HERO_BG_PHOTOS = [heroBg1, heroBg2, heroBg3, heroBg4];
const HERO_BG_SECONDS = 8;

/* Hero visual v4 (photo + overlay + update cards, design_handoff_homepage_v5
   §3.1) is wired to GET /content/home/hero-highlights/ — a real "just
   published" feed, filtered server-side to public-facing rows (approved+
   staffed teachers, published courses, course-wide assigned quizzes).
   FALLBACK_FEED is what renders before that request resolves, and what
   stays up if it fails outright — never a blank card on a network error.
   A real response with zero items is different: that means "genuinely
   nothing new" and hides the overlay card / update row rather than
   padding them out with illustrative content (§3.1 "Removed vs live"). */
const FALLBACK_FEED = [
  { icon: "tutor", title: "Dr. Lalrinpuii joined", sub: "Physics · IIT-JEE & Class 12 mentor", tag: "New tutor", tagClass: "g" },
  { icon: "course", title: "Class 10 Science — MBSE", sub: "Full syllabus · 84 lessons + 12 live", tag: "New course", tagClass: "g" },
  { icon: "doc", title: "Trigonometry formula sheet", sub: "PDF · Class 11 Maths · 6 pages", tag: "Material", tagClass: "o" },
  { icon: "quiz", title: "Organic Chemistry: Set 12", sub: "25 questions · 30 min · NEET", tag: "New quiz", tagClass: "v" },
];

// Maps the backend's semantic `type` onto this card's icon/label/colour —
// presentation detail the API deliberately stays agnostic of. Tint classes
// per README §3.1: practice/quiz -> violet, new course -> mint, material ->
// gold; tutor/live reuse the mint tint (no case in the spec for either).
const FEED_TYPE_META = {
  new_teacher: { icon: "tutor", tag: "New tutor", tagClass: "g" },
  new_course: { icon: "course", tag: "New course", tagClass: "g" },
  new_material: { icon: "doc", tag: "Material", tagClass: "o" },
  new_quiz: { icon: "quiz", tag: "New quiz", tagClass: "v" },
  live_session: { icon: "live", tag: "Live", tagClass: "g" },
};

const ICON_ATTRS = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" };

const FEED_ICONS = {
  tutor: <svg {...ICON_ATTRS}><path d="M15 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20" /><circle cx="8.5" cy="7" r="3.6" /><path d="M19 8v6M22 11h-6" /></svg>,
  course: <svg {...ICON_ATTRS}><rect x="2.6" y="4.4" width="18.8" height="15.2" rx="3" /><path d="m10.2 9.4 4.6 2.6-4.6 2.6Z" /></svg>,
  doc: <svg {...ICON_ATTRS}><path d="M14 2.6H7a2 2 0 0 0-2 2v14.8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.6Z" /><path d="M14 2.6v5h5" /><path d="M9 13h6M9 17h4" /></svg>,
  quiz: <svg {...ICON_ATTRS}><circle cx="12" cy="12" r="9.2" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.8-.9 1.4v.4" /><path d="M12 17.2h.01" /></svg>,
  live: <svg {...ICON_ATTRS}><path d="M15 10.2 20.4 7.4a.8.8 0 0 1 1.2.7v7.8a.8.8 0 0 1-1.2.7L15 13.8" /><rect x="2.4" y="5.6" width="12.6" height="12.8" rx="2.6" /></svg>,
};

/* Section-scoped styles. design_handoff_homepage_v5 §3.1/§4: resolve every
   colour through the sitewide --sk-* tokens in src/css/theme.css (no local
   hex duplicates), Poppins (--sk-font) throughout, and no orbit/dot/ring
   decoration — that's the removed v3 hero, not this one. */
const css = `.sh-hero{
    font-family:var(--sk-font);
    color:var(--sk-ink);
    line-height:1.7;
    -webkit-font-smoothing:antialiased;
    text-rendering:optimizeLegibility;
    --r-pill:999px;
    --r-card:18px;
    --wrap:1440px;
  }
.sh-hero{
    position:relative;isolation:isolate;overflow:hidden;
    background:var(--sk-mint);
    padding-bottom:40px;
  }
.sh-wrap{width:min(var(--wrap),100% - 48px);margin-inline:auto}
/* Photo backdrop: four photos stacked and crossfaded on one shared loop
   (each owns 1/4 of the cycle), with a slow drift. They sit at low opacity
   and under a mint wash, so the section still reads as mint and the logo
   mark (.sh-hero-copy::before) lands on top as part of the same texture. */
.sh-hero-bg{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.sh-hero-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
    opacity:0;animation:shHeroBg calc(var(--n) * var(--dur)) linear infinite;
    animation-delay:calc(var(--i) * var(--dur) - var(--dur) * .25)}
.sh-hero-bg::after{content:"";position:absolute;inset:0;
    background:linear-gradient(90deg,color-mix(in srgb,var(--sk-mint) 72%,transparent) 0%,color-mix(in srgb,var(--sk-mint) 35%,transparent) 60%,color-mix(in srgb,var(--sk-mint) 20%,transparent) 100%)}
@keyframes shHeroBg{
    0%{opacity:0;transform:scale(1.08)}
    6%{opacity:.55}
    25%{opacity:.55}
    31%{opacity:0;transform:scale(1)}
    100%{opacity:0;transform:scale(1)}
  }
.sh-hero-grid{
    display:grid;
    grid-template-columns:1.04fr 1fr;
    gap:clamp(30px,4vw,48px);
    align-items:center;
    padding-top:clamp(48px,7vh,64px);
  }
.sh-hero-copy{min-width:0;position:relative}
/* Low-opacity brand mark, confined to this section's own mint tint. Anchored
   to the copy column itself (not the grid/wrap) — it's first in both the
   2-col layout (desktop) and the stacked 1-col layout (<=980px, the photo
   drops to order:2 below it), so this corner is never the one the opaque
   photo lands on, at any width. Left side in the 2-col layout, where the
   photo sits to the right. */
.sh-hero-copy::before{
    content:"";
    position:absolute;
    left:-40px;bottom:-40px;
    width:clamp(180px,22vw,300px);
    height:clamp(180px,22vw,300px);
    background:url('/Shiksha.png') center/contain no-repeat;
    opacity:.08;
    pointer-events:none;
  }
.sh-hero-copy-content{transition:opacity .2s ease}
.sh-hero-copy[aria-busy="true"] .sh-hero-copy-content{opacity:0}
.sh-hero-placeholder{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:18px;pointer-events:none}
.sh-hero-placeholder span{height:32px;width:85%;border-radius:8px;background:var(--sk-line-2)}
.sh-hero-placeholder span:first-child{height:20px;width:30%}
.sh-hero-placeholder span:last-child{width:60%}
.sh-hero-demo-slot{min-height:44px}
@media(max-width:980px){.sh-hero-placeholder{align-items:center}}

.sh-badge{
    display:inline-flex;align-items:center;gap:8px;
    background:#fff;color:var(--sk-green-deep);
    border:1px solid var(--sk-line-2);
    font-size:12.5px;font-weight:600;letter-spacing:.01em;
    padding:6px 14px;border-radius:var(--r-pill);
  }
.sh-badge i{width:7px;height:7px;border-radius:50%;background:var(--sk-green)}
.sh-hero-title{
    margin-top:28px;
    font-family:var(--sk-font);
    letter-spacing:-.02em;
  }
.sh-lead, .sh-punch{
    display:block;
    font-size:clamp(34px,5.6vw,60px);
    font-weight:800;
    line-height:1.08;
    letter-spacing:-.02em;
  }
.sh-lead{color:var(--sk-green-deep);white-space:pre-line}
.sh-punch{color:var(--sk-green)}
.sh-hero-sub{
    margin-top:28px;max-width:33em;
    font-size:19px;color:var(--sk-ink-2);
  }
.sh-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
/* Secondary route to the demo, for visitors who never notice the floating
   button. A real <button>, not a link: it opens a player in place and goes
   nowhere, so an <a href="#"> would lie to the status bar and to assistive
   tech. Renders only when a demo actually exists. */
.sh-hero-demo{
    display:inline-flex;align-items:center;gap:10px;margin-top:22px;
    padding:0;border:0;background:none;cursor:pointer;
    font-family:var(--sk-font);font-size:15px;font-weight:600;
    color:var(--sk-ink);
    position:relative;z-index:2;
  }
.sh-hero-demo-ic{
    display:flex;align-items:center;justify-content:center;flex:0 0 auto;
    width:30px;height:30px;border-radius:50%;background:var(--sk-green-deep);
  }
.sh-hero-demo-ic svg{width:10px;height:10px;color:#fff}
.sh-hero-demo:hover{color:var(--sk-green)}
.sh-hero-demo:focus-visible{outline:2px solid var(--sk-green-deep);outline-offset:3px;border-radius:3px}
.sh-btn{
    display:inline-flex;align-items:center;justify-content:center;gap:10px;
    height:52px;
    font-family:var(--sk-font);font-size:16px;font-weight:600;
    padding:0 26px;border-radius:var(--r-pill);
    border:1px solid transparent;cursor:pointer;
    transition:transform .18s ease, background .18s ease, border-color .18s ease;
  }
.sh-btn svg{width:17px;height:17px;transition:transform .18s ease}
.sh-btn-primary{background:var(--sk-green);color:#fff}
.sh-btn-primary:hover{background:var(--sk-green-dark);transform:translateY(-2px)}
.sh-btn-primary:hover svg{transform:translateX(4px)}
.sh-btn-ghost{background:#fff;color:var(--sk-ink);border-color:var(--sk-line-2)}
.sh-btn-ghost:hover{background:var(--sk-mint);transform:translateY(-2px)}
.sh-btn:focus-visible{outline:3px solid rgba(15,157,107,.45);outline-offset:3px}

/* ============================================================
   Hero visual v4 — live-class photo, LIVE pill, overlay card
   (newest feed item) + a three-card update row below (next three
   feed items). Real, server-fetched data — see the FALLBACK_FEED
   comment above. No stats panel, no orbit ring (§3.1 "Removed vs live"). */
.sh-hero-visual{position:relative;min-width:0}
.sh-photo-wrap{position:relative}
.sh-photo{
    display:block;width:100%;height:382px;object-fit:cover;
    border-radius:24px;box-shadow:var(--sk-sh);
  }
.sh-live-pill{
    position:absolute;top:16px;left:16px;
    display:inline-flex;align-items:center;gap:7px;
    padding:7px 14px;background:#fff;border-radius:var(--r-pill);
    font-family:var(--sk-font);font-size:13px;font-weight:700;color:var(--sk-red);
  }
.sh-live-pill i{width:8px;height:8px;border-radius:50%;background:var(--sk-red)}

/* "Collapsing Cards" accordion, re-skinned from cuedesign.space's
   cue115 "collapsing-cards-accordion": hovering a card grows it (flex)
   while the rest collapse to a narrow column showing a vertical label,
   then expand back on request. Two swaps from the original: (1) its
   five cards each show a real background photo; none of these feed
   types (teacher/course/material/quiz) carries one, so the expanding
   panel is the same flat tint FeaturedCourses already uses, not a
   fabricated stock image. (2) its dark, near-black theme is replaced
   with the site's own white cards + --sk-* tokens. Which card is
   "active" is React state (activeIdx below), not pure :hover — a
   sibling can't shrink in response to another sibling's :hover without
   either JS or :has(), and the original component itself uses state for
   the same reason. */
.sh-update-row{display:flex;gap:10px;height:188px;margin-top:44px}
.sh-update-card{
    position:relative;flex:0.7 1 0;min-width:88px;overflow:hidden;
    background:#fff;border:1px solid var(--sk-line-2);border-radius:18px;
    color:var(--sk-ink);box-shadow:0 10px 24px -16px rgba(11,46,32,.16);
    transition:flex .6s cubic-bezier(.175,.885,.32,1),box-shadow .35s ease;
  }
.sh-update-card.is-active{flex:2.4 1 0;box-shadow:0 26px 40px -16px rgba(11,46,32,.24)}
.sh-update-photo{position:absolute;inset:0;display:flex;align-items:flex-start;justify-content:center;padding-top:26px}
.sh-update-photo-ic svg{width:28px;height:28px;transition:transform .5s cubic-bezier(.175,.885,.32,1)}
.sh-update-card.is-active .sh-update-photo-ic svg{transform:scale(1.2) translateY(-4px)}
.sh-update-photo.sh-tag-g{background:var(--sk-mint)}
.sh-update-photo.sh-tag-g .sh-update-photo-ic{color:var(--sk-green)}
.sh-update-photo.sh-tag-b{background:var(--sk-tint-sky)}
.sh-update-photo.sh-tag-b .sh-update-photo-ic{color:var(--sk-blue)}
.sh-update-photo.sh-tag-o{background:var(--sk-tint-cream)}
.sh-update-photo.sh-tag-o .sh-update-photo-ic{color:var(--sk-gold-deep)}
.sh-update-photo.sh-tag-v{background:var(--sk-tint-lavender)}
.sh-update-photo.sh-tag-v .sh-update-photo-ic{color:var(--sk-violet)}
.sh-update-vtitle{
    position:absolute;left:18px;bottom:18px;writing-mode:vertical-rl;transform:rotate(180deg);
    font-family:var(--sk-font);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;
    color:var(--sk-ink-2);white-space:nowrap;transition:opacity .25s ease;
  }
.sh-update-card.is-active .sh-update-vtitle{opacity:0}
.sh-update-info{
    position:relative;z-index:1;height:100%;display:flex;flex-direction:column;gap:6px;
    padding:18px 20px;opacity:0;transform:translateY(6px);min-width:260px;
    transition:opacity .35s ease .1s,transform .45s cubic-bezier(.175,.885,.32,1) .1s;
  }
.sh-update-card.is-active .sh-update-info{opacity:1;transform:none}
.sh-update-tag{align-self:flex-start;padding:5px 10px;border-radius:8px;font-size:11px;font-weight:700;letter-spacing:.02em;text-transform:uppercase}
.sh-update-meta{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.sh-update-body{min-width:0;display:flex;flex-direction:column;gap:2px}
.sh-update-title{font-family:var(--sk-font);font-size:15px;font-weight:600;line-height:1.35}
.sh-update-desc{font-size:13px;color:var(--sk-body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-update-arrow{flex:none;width:16px;height:16px;color:var(--sk-green)}

.sh-tag-g{background:var(--sk-mint);color:var(--sk-green)}
.sh-tag-b{background:var(--sk-tint-sky);color:var(--sk-blue)}
.sh-tag-o{background:var(--sk-tint-cream);color:var(--sk-gold-deep)}
.sh-tag-v{background:var(--sk-tint-lavender);color:var(--sk-violet)}

.sh-rise{opacity:0;transform:translateY(18px);animation:sh-rise .7s cubic-bezier(.22,.61,.36,1) forwards}
.sh-d1{animation-delay:.05s}
.sh-d2{animation-delay:.15s}
.sh-d3{animation-delay:.27s}
.sh-d4{animation-delay:.38s}
.sh-d5{animation-delay:.20s}
@keyframes sh-rise{to{opacity:1;transform:none}}
@media (max-width:980px){
  .sh-hero-grid{
      grid-template-columns:1fr;
      gap:clamp(32px,4.6vh,50px);
      padding-top:clamp(40px,6vh,56px);
      text-align:center;
    }
  .sh-hero-copy{max-width:660px;margin-inline:auto}
  .sh-lead,.sh-punch{font-size:clamp(30px,5vw,48px);white-space:normal}
  .sh-hero-visual{margin-top:clamp(8px,2vh,20px);order:2;text-align:left}
  .sh-hero-sub{margin-inline:auto}
  .sh-cta-row{justify-content:center}
  .sh-hero-demo{justify-content:center}
}
@media (max-width:760px){
  .sh-photo{height:300px}
}
@media (max-width:620px){
  .sh-wrap{width:min(var(--wrap),100% - 34px)}
  /* ⚠ CORRECTED per README §6.3: the reference's flat 60px H1 overflows a
     390px screen (measures 466px of page width). clamp(36px,9vw,60px)
     keeps the same max but shrinks with the viewport instead. */
  .sh-lead,.sh-punch{font-size:clamp(32px,9vw,48px);letter-spacing:-.02em}
  .sh-hero-visual{margin-top:clamp(6px,1.6vh,14px)}
  .sh-cta-row .sh-btn{flex:1 1 auto;min-width:210px}
  .sh-photo{height:240px}
  /* Same column fallback the original cue115 component uses below its own
     640px breakpoint: a vertical accordion reads naturally as a stack of
     expanding bars instead of squeezed-down side columns, and the vertical
     wordmark goes back to horizontal text once it's a short strip instead
     of a tall column. */
  .sh-update-row{flex-direction:column;height:380px;gap:8px}
  .sh-update-vtitle{writing-mode:horizontal-tb;transform:none;left:18px;bottom:auto;top:16px}
  .sh-update-photo{align-items:center;justify-content:flex-start;padding:0 0 0 18px}
  .sh-update-photo-ic svg{width:24px;height:24px}
  .sh-update-info{padding:14px 16px}
}
@media (max-width:380px){
  .sh-cta-row .sh-btn{width:100%;min-width:0}
}
@media (prefers-reduced-motion:reduce){
  .sh-hero *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
  .sh-rise{opacity:1!important;transform:none!important}
  .sh-hero-bg img{opacity:0!important}
  .sh-hero-bg img:first-child{opacity:.55!important}
}`;

export default function Hero() {
  const { block, blockLoading: contentLoading } = useHomeContent("hero");

  const eyebrow = homeField("hero", block, "eyebrow");
  const heading = homeField("hero", block, "heading");
  const headingSecondary = homeField("hero", block, "heading_secondary");
  const subhead = homeField("hero", block, "subhead");
  const ctaPrimaryLabel = homeField("hero", block, "cta_primary_label");
  const ctaPrimaryHref = homeField("hero", block, "cta_primary_href");
  const ctaSecondaryLabel = homeField("hero", block, "cta_secondary_label");
  const ctaSecondaryHref = homeField("hero", block, "cta_secondary_href");
  const photo = homeField("hero", block, "img") || heroPhoto;

  /* Same source the floating button reads, so the two cannot disagree about
     whether a demo exists. The endpoint is cached server-side and withholds
     anything unplayable, so an empty list here means "render no link" rather
     than "render a link that opens nothing". */
  const [demo, setDemo] = useState(null);
  useEffect(() => {
    let alive = true;
    getDemoVideos().then((rows) => {
      const first = (Array.isArray(rows) ? rows : []).find((v) => v?.embed_url);
      if (alive) {
        setDemo(first || null);
      }
    });
    return () => { alive = false; };
  }, []);

  // Real feed. null (not an array yet) means "request still in flight" and
  // renders the illustrative fallback; a real [] means "nothing new" and
  // hides the overlay card + update row rather than padding them out.
  const [highlights, setHighlights] = useState(null);
  useEffect(() => {
    let alive = true;
    getHeroHighlights().then((data) => { if (alive) setHighlights(data); });
    return () => { alive = false; };
  }, []);

  // course_slug is the link target for everything that IS tied to a course:
  // no anonymous page exists for an individual material or a quizzes.Quiz
  // row (no "Guest Preview" despite the marketing copy — it was never
  // built), so those fall back to the parent course page rather than a
  // fabricated per-item link. A Public Quiz Hub practice_set_slug is the one
  // exception — it DOES have a real anonymous detail page (the Hub's own
  // `/quiz?set=<slug>` deep link), so it's checked first. new_teacher has
  // neither — it isn't tied to one course, and there's no public teacher
  // profile page to send it to regardless. Illustrative FALLBACK_FEED cards
  // never get an href — they don't correspond to anything real to link to.
  const realFeed = Array.isArray(highlights?.feed) ? highlights.feed : null;
  const feed = realFeed === null
    ? FALLBACK_FEED
    : realFeed.map((item) => ({
      ...FEED_TYPE_META[item.type],
      title: item.title,
      sub: item.subtitle,
      href: item.practice_set_slug
        ? `/quiz?set=${item.practice_set_slug}`
        : item.course_slug ? `/courses/${item.course_slug}` : null,
    }));

  // Was feed.slice(1,4) when feed[0] rendered separately as a floating
  // overlay card on the photo; that overlay is gone now, so the row picks
  // up at index 0 again instead of silently dropping the first item.
  const updateItems = feed.slice(0, 3);

  // Which update card the accordion holds open — defaults to the first,
  // like cue115's own activeIdx default, and moves on hover/keyboard focus
  // of any other card (see the cardProps spread below).
  const [activeUpdateIdx, setActiveUpdateIdx] = useState(0);

  /* "Watch the 53s sign up demo". The seconds come from Bunny via
     duration_seconds — the design mockup hardcoded "40s" for a clip that is
     really 53s, which is the drift this whole feature avoids. With no duration
     synced yet the label simply omits it. */
  // CMS text used to replace already-animating fallback copy.
  const copyLoading = contentLoading;

  const demoLabel = demo
    ? `Watch the ${demo.duration_seconds ? `${demo.duration_seconds}s ` : ""}`
      + `${(demo.title || "demo").toLowerCase()}`
    : "";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="sh-hero" aria-labelledby="sh-hero-title">
        <div
          className="sh-hero-bg"
          aria-hidden="true"
          style={{ "--n": HERO_BG_PHOTOS.length, "--dur": `${HERO_BG_SECONDS}s` }}
        >
          {HERO_BG_PHOTOS.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              decoding="async"
              loading={i === 0 ? "eager" : "lazy"}
              style={{ "--i": i }}
            />
          ))}
        </div>
        <div className="sh-wrap">
          <div className="sh-hero-grid">
            <div className="sh-hero-copy" aria-busy={copyLoading}>
              {copyLoading && <div className="sh-hero-placeholder" aria-hidden="true"><span /><span /><span /></div>}
              <div className="sh-hero-copy-content" style={{ visibility: copyLoading ? "hidden" : undefined }}>
                {(eyebrow) && (<p className="sh-badge">
                  <i aria-hidden="true"></i>
                  {eyebrow}
                </p>)}

                <h1 id="sh-hero-title" className="sh-hero-title">
                  <span className="sh-lead">{heading}</span>
                  {(headingSecondary) && (<span className="sh-punch">{headingSecondary}</span>)}
                </h1>

                {(subhead) && (<p className="sh-hero-sub">{subhead}</p>)}

                <div className="sh-cta-row">
                  {(ctaPrimaryLabel && ctaPrimaryHref) && (<CtaLink className="sh-btn sh-btn-primary" to={ctaPrimaryHref}>
                    {ctaPrimaryLabel}
                    <ScribbleIcon name="arrow-right" color="#FFFFFF" />
                  </CtaLink>)}
                  {(ctaSecondaryLabel && ctaSecondaryHref) && (<CtaLink className="sh-btn sh-btn-ghost" to={ctaSecondaryHref}>
                    <ScribbleIcon name="teacher" />
                    {ctaSecondaryLabel}
                  </CtaLink>)}
                </div>

                <div className="sh-hero-demo-slot">
                  {demo && (
                    <button
                      type="button"
                      className="sh-hero-demo"
                      onClick={() => window.dispatchEvent(new CustomEvent(
                        PLAY_DEMO_EVENT, { detail: { key: demo.key } },
                      ))}
                    >
                      <span className="sh-hero-demo-ic" aria-hidden="true">
                        <ScribbleIcon name="play" color="#FFFFFF" />
                      </span>
                      {demoLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="sh-hero-visual sh-rise sh-d5">
              <div className="sh-photo-wrap">
                <img
                  className="sh-photo"
                  src={photo}
                  alt="Teacher explaining a concept on a smart board during a live class"
                />
                <span className="sh-live-pill"><i aria-hidden="true"></i>LIVE</span>
              </div>
            </div>
          </div>

          {updateItems.length > 0 && (
            <div className="sh-update-row">
              {updateItems.map((item, i) => {
                const isActive = activeUpdateIdx === i;
                const content = (
                  <>
                    <div className={`sh-update-photo sh-tag-${item.tagClass}`}>
                      <span className="sh-update-photo-ic" aria-hidden="true">{FEED_ICONS[item.icon]}</span>
                    </div>
                    <span className="sh-update-vtitle">{item.tag}</span>
                    <div className="sh-update-info">
                      <span className={`sh-update-tag sh-tag-${item.tagClass}`}>{item.tag}</span>
                      <div className="sh-update-meta">
                        <span className="sh-update-body">
                          <span className="sh-update-title">{item.title}</span>
                          <span className="sh-update-desc">{item.sub}</span>
                        </span>
                        <ScribbleIcon name="arrow-right" className="sh-update-arrow" />
                      </div>
                    </div>
                  </>
                );
                const cardProps = {
                  className: `sh-update-card${isActive ? " is-active" : ""}`,
                  onMouseEnter: () => setActiveUpdateIdx(i),
                  onFocus: () => setActiveUpdateIdx(i),
                };
                return item.href ? (
                  <CtaLink to={item.href} key={i} {...cardProps}>{content}</CtaLink>
                ) : (
                  <div key={i} {...cardProps}>{content}</div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
