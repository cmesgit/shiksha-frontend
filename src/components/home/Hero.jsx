import { homeField } from "../../content/homeDisplay";
import { useEffect, useState } from "react";
import { getDemoVideos } from "../../api/contentApi";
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

/* The row under the hero: five fixed "discover" cards, each a real public
   section of the site. Replaced the "just published" feed accordion
   (GET /content/home/hero-highlights/), which in practice showed three
   near-identical "New quiz" cards and collapsed two of them to thin strips.
   The endpoint and getHeroHighlights() still exist; nothing here calls them. */
const ICON_ATTRS = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" };

const DISCOVER_CARDS = [
  {
    key: "explore", href: "/explore", tint: "g", title: "Explore",
    desc: "Free notes, papers and study material",
    icon: <svg {...ICON_ATTRS}><circle cx="12" cy="12" r="9.2" /><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z" /></svg>,
  },
  {
    key: "blogs", href: "/blogs", tint: "o", title: "Blogs",
    desc: "Study tips, exam news and guides",
    icon: <svg {...ICON_ATTRS}><path d="M4 20h4L19.2 8.8a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></svg>,
  },
  {
    key: "quiz", href: "/quiz", tint: "v", title: "Quizzes",
    desc: "Practice sets with instant results",
    icon: <svg {...ICON_ATTRS}><circle cx="12" cy="12" r="9.2" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.8-.9 1.4v.4" /><path d="M12 17.2h.01" /></svg>,
  },
  {
    key: "forum", href: "/forum", tint: "b", title: "Forum",
    desc: "Ask doubts, help other learners",
    icon: <svg {...ICON_ATTRS}><path d="M20.5 14.5a2 2 0 0 1-2 2H8l-4.5 3.5V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" /><path d="M8 9h8M8 12.5h5" /></svg>,
  },
  {
    key: "app", href: "/download-app", tint: "g", title: "Get the app",
    desc: "Learn on the go with Android",
    icon: <svg {...ICON_ATTRS}><rect x="6.5" y="2.6" width="11" height="18.8" rx="2.6" /><path d="M11 18h2" /></svg>,
  },
];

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
   Hero visual v4 — live-class photo and LIVE pill, with the four-card
   discover row below the grid (see DISCOVER_CARDS above). No stats panel,
   no orbit ring (§3.1 "Removed vs live"). */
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

/* Discover row: five equal link cards (Explore / Blogs / Quizzes / Forum /
   App). Fixed equal widths — no collapsing — 5-up on desktop; below 980px a
   2-column grid with the App card spanning the last row, so nothing is
   left as an orphan. */
.sh-discover{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px;margin-top:44px}
.sh-discover-card{
    position:relative;display:flex;align-items:center;gap:16px;min-width:0;
    padding:20px 20px 20px 18px;border-radius:18px;
    background:color-mix(in srgb,#fff 88%,transparent);border:1px solid var(--sk-line-2);
    backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
    color:var(--sk-ink);text-decoration:none;font-family:var(--sk-font);
    box-shadow:0 10px 24px -18px rgba(11,46,32,.25);
    transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease,background .25s ease;
  }
.sh-discover-card:hover{transform:translateY(-4px);background:#fff;border-color:transparent;box-shadow:0 22px 36px -18px rgba(11,46,32,.32)}
.sh-discover-card:focus-visible{outline:3px solid rgba(15,157,107,.45);outline-offset:3px}
.sh-discover-ic{flex:none;width:52px;height:52px;border-radius:14px;display:grid;place-items:center;transition:transform .3s ease}
.sh-discover-ic svg{width:24px;height:24px}
.sh-discover-card:hover .sh-discover-ic{transform:rotate(-6deg) scale(1.06)}
.sh-discover-text{min-width:0;display:flex;flex-direction:column;gap:3px}
.sh-discover-title{font-size:16.5px;font-weight:700;line-height:1.25;color:var(--sk-green-deep)}
.sh-discover-desc{font-size:13px;line-height:1.45;color:var(--sk-body)}
.sh-discover-arrow{flex:none;margin-left:auto;width:18px;height:18px;color:var(--sk-green);transition:transform .25s ease}
.sh-discover-card:hover .sh-discover-arrow{transform:translateX(4px)}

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
}
@media (min-width:981px) and (max-width:1240px){
  .sh-discover{gap:12px}
  .sh-discover-card{flex-direction:column;align-items:flex-start;gap:12px;padding:18px 16px}
  .sh-discover-arrow{position:absolute;top:20px;right:16px}
}
@media (max-width:980px){
  .sh-discover{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:32px}
  .sh-discover-card:last-child{grid-column:1 / -1}
}
@media (max-width:560px){
  .sh-discover-card{flex-direction:column;align-items:flex-start;gap:12px;padding:16px}
  .sh-discover-ic{width:44px;height:44px;border-radius:12px}
  .sh-discover-ic svg{width:21px;height:21px}
  .sh-discover-title{font-size:15px}
  .sh-discover-desc{font-size:12.5px}
  .sh-discover-arrow{position:absolute;top:18px;right:16px}
  .sh-discover-card:last-child{flex-direction:row;align-items:center}
  .sh-discover-card:last-child .sh-discover-arrow{position:static}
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

          <nav className="sh-discover" aria-label="Discover ShikshaCom">
            {DISCOVER_CARDS.map((c) => (
              <CtaLink className="sh-discover-card" to={c.href} key={c.key}>
                <span className={`sh-discover-ic sh-tag-${c.tint}`} aria-hidden="true">{c.icon}</span>
                <span className="sh-discover-text">
                  <span className="sh-discover-title">{c.title}</span>
                  <span className="sh-discover-desc">{c.desc}</span>
                </span>
                <ScribbleIcon name="arrow-right" className="sh-discover-arrow" />
              </CtaLink>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
