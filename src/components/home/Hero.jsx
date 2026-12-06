import { homeField } from "../../content/homeDisplay";
import { useEffect, useState } from "react";
import { getDemoVideos, getHeroHighlights } from "../../api/contentApi";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import { PLAY_DEMO_EVENT } from "./DemoVideoButton";
import ScribbleIcon from "../icons/ScribbleIcon";
import heroPhoto from "../../assets/home/hero.jpg";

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

/* Section-scoped styles, ported from the design handoff's Hero.jsx —
   shared tokens (--wash, --brand, etc.) come from ShikshaHome.css,
   imported once by the homepage composer. Chip/tag colours resolve
   through the sitewide --sk-* tokens (theme.css) instead, per
   design_handoff_homepage_v5 §4's colour mapping. */
const css = `.sh-hero{
    font-family:var(--sans);
    color:var(--ink);
    line-height:1.7;
    -webkit-font-smoothing:antialiased;
    text-rendering:optimizeLegibility;
    /* brand green, carried over */
    --brand:#0F9D6B;
    --brand-2:#12B47A;
    --brand-deep:#0B5B3E;
    --brand-darker:#094B33;
    --wash:#EAF7F0;          /* pale green section wash */
    --wash-2:#D8F0E4;
    --gold:#FFB21D;

    --ink:#0C2620;           /* headings */
    --body:#5A7268;          /* paragraphs */
    --line:#E4EEE8;

    --white:#fff;

    --display:'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    --sans:'Inter', system-ui, -apple-system, sans-serif;

    --r-pill:999px;
    --r-card:18px;

    --sh-card:0 10px 30px -8px rgba(12,38,32,.14);

    --wrap:1200px;
  }
.sh-hero{
    position:relative;isolation:isolate;
    background:
      radial-gradient(1100px 620px at 88% -8%, var(--wash) 0%, rgba(234,247,240,0) 62%),
      linear-gradient(180deg,#F7FCF9 0%, var(--white) 58%);
    overflow:hidden;
  }
.sh-deco{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.sh-dots{
    position:absolute;width:190px;height:190px;
    background-image:radial-gradient(var(--wash-2) 2px, transparent 2px);
    background-size:18px 18px;
  }
.sh-dots.sh-a{left:-26px;bottom:64px}
.sh-dots.sh-b{right:6%;top:38px;width:140px;height:140px;opacity:.8}
.sh-ring{
    position:absolute;border-radius:50%;
    border:1.5px dashed #BFE3D0;
  }
.sh-ring.sh-a{width:118px;height:118px;left:46%;top:26px;opacity:.75}
.sh-squiggle{position:absolute;left:38%;bottom:46px;width:104px;color:var(--gold);opacity:.75}
.sh-squiggle svg{width:100%;height:auto;overflow:visible}
.sh-wrap{width:min(var(--wrap),100% - 48px);margin-inline:auto}
.sh-hero-grid{
    display:grid;
    grid-template-columns:1.04fr 1fr;
    gap:clamp(30px,4vw,60px);
    align-items:center;
    padding-block:clamp(52px,7.5vh,96px);
  }
.sh-hero-copy{min-width:0;position:relative}
.sh-hero-copy-content{transition:opacity .2s ease}
.sh-hero-copy[aria-busy="true"] .sh-hero-copy-content{opacity:0}
.sh-hero-placeholder{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:18px;pointer-events:none}
.sh-hero-placeholder span{height:32px;width:85%;border-radius:8px;background:var(--wash-2)}
.sh-hero-placeholder span:first-child{height:20px;width:30%}
.sh-hero-placeholder span:last-child{width:60%}
.sh-hero-demo-slot{min-height:44px}
@media(max-width:980px){.sh-hero-placeholder{align-items:center}}

.sh-badge{
    display:inline-flex;align-items:center;gap:9px;
    background:var(--wash);color:var(--brand-deep);
    border:1px solid #CFEADB;
    font-size:13px;font-weight:600;letter-spacing:.01em;
    padding:8px 16px 8px 12px;border-radius:var(--r-pill);
  }
.sh-badge i{
    width:7px;height:7px;border-radius:50%;background:var(--brand);
    box-shadow:0 0 0 4px rgba(15,157,107,.18);
  }
.sh-hero-title{
    margin-top:20px;
    font-family:var(--display);
    letter-spacing:-.02em;
  }
.sh-lead{
    display:block;
    font-size:clamp(28px,3.2vw,42px);
    font-weight:800;
    line-height:1.16;
    letter-spacing:-.028em;
    color:var(--ink);
  }
.sh-punch{
    display:block;
    margin-top:.02em;
    font-size:clamp(46px,4.4vw,60px);
    font-weight:800;
    line-height:1.14;
    letter-spacing:-.035em;
    padding-bottom:.09em;
    white-space:nowrap;
    color:var(--brand);            /* fallback if clip:text is unsupported */
  }
@supports ((-webkit-background-clip:text) or (background-clip:text)){
  .sh-punch{
      background-image:linear-gradient(118deg,var(--brand-2) 0%,var(--brand) 40%,var(--brand-deep) 100%);
      -webkit-background-clip:text;background-clip:text;
      -webkit-text-fill-color:transparent;
    }
}
.sh-hero-sub{
    margin-top:22px;max-width:33em;
    font-size:clamp(15.5px,1.1vw,17px);color:var(--body);
  }
.sh-cta-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:34px}
/* Secondary route to the demo, for visitors who never notice the floating
   button. A real <button>, not a link: it opens a player in place and goes
   nowhere, so an <a href="#"> would lie to the status bar and to assistive
   tech. Renders only when a demo actually exists. */
.sh-hero-demo{
    display:inline-flex;align-items:center;gap:8px;margin-top:18px;
    padding:0;border:0;background:none;cursor:pointer;
    font-family:var(--display);font-size:14.5px;font-weight:700;
    color:var(--brand-deep);
    border-bottom:1.5px solid transparent;
    position:relative;z-index:2;
  }
.sh-hero-demo svg{width:17px;height:17px;flex:0 0 auto}
.sh-hero-demo:hover{border-bottom-color:currentColor}
.sh-hero-demo:focus-visible{outline:2px solid var(--brand-deep);outline-offset:3px;border-radius:3px}
.sh-btn{
    display:inline-flex;align-items:center;justify-content:center;gap:10px;
    font-family:var(--display);font-size:15px;font-weight:700;
    padding:15px 28px;border-radius:var(--r-pill);
    border:1.6px solid transparent;cursor:pointer;
    transition:transform .18s ease, box-shadow .18s ease, background .18s ease, border-color .18s ease;
  }
.sh-btn svg{width:17px;height:17px;transition:transform .18s ease}
.sh-btn-primary{
    background:linear-gradient(135deg,var(--brand-2),var(--brand-deep));
    color:#fff;
  }
.sh-btn-primary:hover{transform:translateY(-2px)}
.sh-btn-primary:hover svg{transform:translateX(4px)}
.sh-btn-ghost{background:var(--white);color:var(--brand-deep);border-color:#CFEADB}
.sh-btn-ghost:hover{background:var(--gold);border-color:var(--gold);color:#fff;transform:translateY(-2px)}
.sh-btn-ghost:hover svg{color:#fff}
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
    border-radius:24px;box-shadow:var(--sh-card);
  }
.sh-live-pill{
    position:absolute;top:16px;left:16px;
    display:inline-flex;align-items:center;gap:7px;
    padding:7px 14px;background:var(--white);border-radius:var(--r-pill);
    font-family:var(--display);font-size:13px;font-weight:700;color:var(--sk-red);
  }
.sh-live-pill i{width:8px;height:8px;border-radius:50%;background:var(--sk-red)}
.sh-overlay-card{
    position:absolute;bottom:0;left:-24px;
    display:flex;align-items:center;gap:12px;
    padding:12px 18px 12px 12px;max-width:calc(100% - 24px);
    background:var(--white);border-radius:14px;box-shadow:var(--sh-card);
    color:var(--ink);
  }
a.sh-overlay-card{transition:transform .18s ease}
a.sh-overlay-card:hover{transform:translateY(-2px)}
.sh-overlay-ic{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center}
.sh-overlay-ic svg{width:18px;height:18px}
.sh-overlay-txt{min-width:0;display:flex;flex-direction:column}
.sh-overlay-txt b{font-family:var(--display);font-size:14.5px;font-weight:700;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-overlay-txt span{font-size:12.5px;color:var(--body)}

.sh-update-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:44px}
.sh-update-card{
    flex:1 1 300px;min-width:0;display:flex;align-items:center;gap:14px;
    padding:18px 20px;background:var(--white);border:1px solid var(--line);
    border-radius:14px;color:var(--ink);transition:transform .18s ease, box-shadow .18s ease;
  }
a.sh-update-card:hover{transform:translateY(-2px);box-shadow:var(--sh-card)}
.sh-update-tag{flex:none;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600}
.sh-update-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.sh-update-title{font-family:var(--display);font-size:15px;font-weight:600}
.sh-update-desc{font-size:13px;color:var(--body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-update-arrow{flex:none;width:16px;height:16px;color:var(--brand)}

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
      padding-block:clamp(44px,6vh,72px);
      text-align:center;
    }
  .sh-hero-copy{max-width:660px;margin-inline:auto}
  .sh-lead{font-size:clamp(24px,4.2vw,40px)}
  .sh-punch{font-size:clamp(38px,6.6vw,60px);white-space:normal}
  .sh-hero-visual{margin-top:clamp(8px,2vh,20px);order:2;text-align:left}
  .sh-hero-sub{margin-inline:auto}
  .sh-cta-row{justify-content:center}
  .sh-dots.sh-b,.sh-ring.sh-a,.sh-squiggle{display:none}
}
@media (max-width:760px){
  .sh-photo{height:300px}
}
@media (max-width:620px){
  .sh-wrap{width:min(var(--wrap),100% - 34px)}
  .sh-lead{font-size:clamp(21px,6.4vw,30px);letter-spacing:-.022em}
  /* ⚠ CORRECTED per README §6.3: the reference's flat 60px H1 overflows a
     390px screen (measures 466px of page width). clamp(36px,9vw,60px)
     keeps the same max but shrinks with the viewport instead. */
  .sh-punch{font-size:clamp(36px,9vw,48px);letter-spacing:-.03em}
  .sh-hero-visual{margin-top:clamp(6px,1.6vh,14px)}
  .sh-cta-row .sh-btn{flex:1 1 auto;min-width:210px}
  .sh-dots.sh-a{width:130px;height:130px;bottom:20px}
  .sh-photo{height:240px}
  /* .sh-wrap's own side margin shrinks to 17px here — -24px would hang the
     card 7px past the viewport edge, so the offset is reduced to match. */
  .sh-overlay-card{left:-16px;padding:10px 14px 10px 10px;gap:9px}
  .sh-overlay-ic{width:32px;height:32px}
  .sh-overlay-txt b{font-size:13.5px}
  .sh-update-card{padding:14px 16px}
}
@media (max-width:380px){
  .sh-cta-row .sh-btn{width:100%;min-width:0}
}
@media (prefers-reduced-motion:reduce){
  .sh-hero *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
  .sh-rise{opacity:1!important;transform:none!important}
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

  const overlayItem = feed[0] || null;
  const updateItems = feed.slice(1, 4);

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
        <div className="sh-deco" aria-hidden="true">
          <span className="sh-dots sh-a"></span>
          <span className="sh-dots sh-b"></span>
          <span className="sh-ring sh-a"></span>
          <span className="sh-squiggle">
            <svg viewBox="0 0 100 28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M3 14 Q9 0 15.5 14 Q22 28 28.5 14 Q35 0 41.5 14 Q48 28 54.5 14 Q61 0 67.5 14 Q74 28 80.5 14 Q87 0 93.5 14" />
            </svg>
          </span>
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
                    <ScribbleIcon name="calendar" />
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
                      <ScribbleIcon name="play" />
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

                {overlayItem && (() => {
                  const content = (
                    <>
                      <span className={`sh-overlay-ic sh-tag-${overlayItem.tagClass}`}>{FEED_ICONS[overlayItem.icon]}</span>
                      <span className="sh-overlay-txt">
                        <b>{overlayItem.title}</b>
                        <span>Just published · {overlayItem.tag}</span>
                      </span>
                    </>
                  );
                  return overlayItem.href ? (
                    <CtaLink className="sh-overlay-card" to={overlayItem.href}>{content}</CtaLink>
                  ) : (
                    <div className="sh-overlay-card">{content}</div>
                  );
                })()}
              </div>
            </div>
          </div>

          {updateItems.length > 0 && (
            <div className="sh-update-row">
              {updateItems.map((item, i) => {
                const content = (
                  <>
                    <span className={`sh-update-tag sh-tag-${item.tagClass}`}>{item.tag}</span>
                    <span className="sh-update-body">
                      <span className="sh-update-title">{item.title}</span>
                      <span className="sh-update-desc">{item.sub}</span>
                    </span>
                    <ScribbleIcon name="arrow-right" className="sh-update-arrow" />
                  </>
                );
                return item.href ? (
                  <CtaLink className="sh-update-card" to={item.href} key={i}>{content}</CtaLink>
                ) : (
                  <div className="sh-update-card" key={i}>{content}</div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
