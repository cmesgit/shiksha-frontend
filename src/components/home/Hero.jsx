import { homeField } from "../../content/homeDisplay";
import { Fragment, useEffect, useState } from "react";
import { getDemoVideos } from "../../api/contentApi";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import { PLAY_DEMO_EVENT } from "./DemoVideoButton";
import ScribbleIcon from "../icons/ScribbleIcon";
import { isLiteConnection } from "../../utils/connection";
import heroPhoto from "../../assets/home/hero.webp";
import heroBg1 from "../../assets/home/hero-bg-1.webp";
import heroBg2 from "../../assets/home/hero-bg-2.webp";
import heroBg3 from "../../assets/home/hero-bg-3.webp";
import heroBg4 from "../../assets/home/hero-bg-4.webp";
import discoverExplore from "../../assets/home/discover-explore.webp";
import discoverBlogs from "../../assets/home/discover-blogs.webp";
import discoverQuiz from "../../assets/home/discover-quiz.webp";
import discoverForum from "../../assets/home/discover-forum.webp";
import discoverApp from "../../assets/home/discover-app.webp";

// Faint photographic backdrop behind the whole hero, crossfading slowly
// through these. Decorative only (empty alt, aria-hidden) and kept well under
// the mint wash so the headline contrast is unchanged.
const HERO_BG_PHOTOS = [heroBg1, heroBg2, heroBg3, heroBg4];
const HERO_BG_SECONDS = 8;

/* The row under the hero: five "discover" cards, each a real public section
   of the site, in the "expanding flex cards" pattern (codepen.io/z-/pen/
   OBPJKK): one card is open and shows its artwork + title, the rest collapse
   to slim strips. First click on a strip opens it; a click on the open card
   follows its link.
   Images (assets/home/discover-*.webp, cropped to 900x525): four free photos
   from Pexels under the Pexels License (free commercial use, no attribution
   required) — explore: pexels.com/photo/37669187, blogs: /1766604,
   quiz: /6684265, forum: /6684550. The app card keeps an original
   illustration drawn for it. Replaced the "just published" feed accordion
   (GET /content/home/hero-highlights/), which in practice showed three
   near-identical "New quiz" cards and collapsed two of them to thin strips.
   The endpoint and getHeroHighlights() still exist; nothing here calls them. */
const ICON_ATTRS = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" };

const DISCOVER_CARDS = [
  {
    key: "explore", art: discoverExplore, href: "/explore", tint: "g", title: "Explore",
    desc: "Free notes, papers and study material",
    blurb: "A free library of notes, past papers and study material — browse by class and subject.",
    icon: <svg {...ICON_ATTRS}><circle cx="12" cy="12" r="9.2" /><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z" /></svg>,
  },
  {
    key: "blogs", art: discoverBlogs, href: "/blogs", tint: "o", title: "Blogs",
    desc: "Study tips, exam news and guides",
    blurb: "Chapter explainers and study tips across science, maths and more. Quick reads to revise from.",
    icon: <svg {...ICON_ATTRS}><path d="M4 20h4L19.2 8.8a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></svg>,
  },
  {
    key: "quiz", art: discoverQuiz, href: "/quiz", tint: "v", title: "Quizzes",
    desc: "Practice sets with instant results",
    blurb: "Topic-focused practice quizzes with instant feedback, so you know exactly where to improve.",
    icon: <svg {...ICON_ATTRS}><circle cx="12" cy="12" r="9.2" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.8-.9 1.4v.4" /><path d="M12 17.2h.01" /></svg>,
  },
  {
    key: "forum", art: discoverForum, href: "/forum", tint: "b", title: "Forum",
    desc: "Ask doubts, help other learners",
    blurb: "Post a doubt, get answers from the community, and help others with what you know.",
    icon: <svg {...ICON_ATTRS}><path d="M20.5 14.5a2 2 0 0 1-2 2H8l-4.5 3.5V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" /><path d="M8 9h8M8 12.5h5" /></svg>,
  },
  {
    key: "app", art: discoverApp, href: "/download-app", tint: "g", title: "Get the app",
    desc: "Learn on the go with Android",
    blurb: "Your classes, materials and quizzes in one Android app — keep learning wherever you are.",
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
/* Only a first-ever visit waits for the CMS copy (later visits render the
   cached copy at once — see peekHomeContent). That wait used to show grey
   placeholder bars, which read as a broken page; the space now just stays
   quiet and the real copy fades in. */
.sh-hero-copy-content{transition:opacity .35s ease}
.sh-hero-copy[aria-busy="true"] .sh-hero-copy-content{opacity:0}
.sh-hero-demo-slot{min-height:44px}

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

/* Discover row — expanding flex cards. Flex-grow does the expanding, with
   the pen's easing. Kept close to the plain cards this row had before
   (~260x120): 150px tall, the open card ~1.6x a closed one (flex-grow 1.6
   vs 1) rather than claiming the whole row, so every card stays a usable,
   readable tile. */
.sh-discover{display:flex;gap:12px;height:116px;margin-top:32px}
.sh-discover-card{
    --ease:cubic-bezier(.05,.61,.41,.95);
    position:relative;flex:1 1 0;min-width:0;overflow:hidden;
    border-radius:16px;cursor:pointer;text-decoration:none;color:#fff;font-family:var(--sk-font);
    background-color:var(--sk-green-deep);
    box-shadow:0 14px 30px -18px rgba(11,46,32,.45);
    transition:flex-grow .5s var(--ease),border-radius .5s var(--ease),box-shadow .35s ease,transform .35s ease;
  }
/* The picture sits on its own layer so it can zoom on hover without
   resizing the card. It rests slightly blurred, so the row reads as a soft
   band under the hero rather than five busy photos, and sharpens on hover /
   focus. The resting scale(1.06) pushes the blur's soft, see-through edge
   outside the card's clipped corners. */
.sh-discover-bg{position:absolute;inset:0;background:var(--art) center/cover no-repeat;
    filter:blur(2.5px);transform:scale(1.06);
    transition:transform .9s cubic-bezier(.2,.7,.2,1),filter .45s ease}
.sh-discover-card:hover .sh-discover-bg,
.sh-discover-card:focus-visible .sh-discover-bg{filter:none;transform:scale(1.1)}
.sh-discover-card:not(.is-open):hover{transform:translateY(-3px);box-shadow:0 20px 34px -18px rgba(11,46,32,.55)}
.sh-discover-card.is-open{flex-grow:1.6;border-radius:16px;cursor:pointer;
    box-shadow:0 30px 50px -22px rgba(11,46,32,.55)}
.sh-discover-card:focus-visible{outline:3px solid var(--sk-green);outline-offset:3px}
/* Bottom scrim so the label reads over any part of the artwork. */
.sh-discover-shade{position:absolute;inset:auto 0 0 0;height:80px;
    background:linear-gradient(to top,rgba(4,24,17,.78),rgba(4,24,17,0));
    transition:height .5s var(--ease)}
.sh-discover-card:not(.is-open) .sh-discover-shade{height:70px}
/* Hover / keyboard focus: the shade climbs to cover the card and a one-line
   description fades up word by word (each word carries its own --w index for
   the stagger), sitting above the title row. */
.sh-discover-card:hover .sh-discover-shade,
.sh-discover-card:focus-visible .sh-discover-shade{height:100%;
    background:linear-gradient(to top,rgba(4,24,17,.88) 30%,rgba(4,24,17,.35))}
.sh-discover-more{position:absolute;left:12px;right:12px;top:10px;margin:0;
    font-size:12px;line-height:1.4;font-weight:500;color:#fff;pointer-events:none;
    display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;
    /* The words fade in one by one, but the line-clamp ellipsis belongs to
       this box, not to a word — so the box itself must stay hidden until
       hover, or every closed card shows a stray white "…" top right. */
    opacity:0;transition:opacity .2s ease}
.sh-discover-card:hover .sh-discover-more,
.sh-discover-card:focus-visible .sh-discover-more{opacity:1}
.sh-discover-card.is-open .sh-discover-more{right:96px;font-size:13px}
.sh-discover-more span{display:inline-block;opacity:0;transform:translateY(10px);filter:blur(4px);
    transition:opacity .25s ease,transform .25s ease,filter .25s ease}
.sh-discover-card:hover .sh-discover-more span,
.sh-discover-card:focus-visible .sh-discover-more span{opacity:1;transform:none;filter:none;
    transition:opacity .45s ease calc(var(--w) * 35ms + 80ms),transform .5s cubic-bezier(.2,.8,.2,1) calc(var(--w) * 35ms + 80ms),filter .45s ease calc(var(--w) * 35ms + 80ms)}
/* While the description shows, the open card's subtitle steps aside so the
   two lines don't stack into a wall of text. */
.sh-discover-card.is-open:hover .sh-discover-desc{opacity:0}
.sh-discover-card:hover .sh-discover-ic{transform:scale(1.08) rotate(-6deg)}
.sh-discover-ic{transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.sh-discover-label{position:absolute;left:10px;right:10px;bottom:10px;display:flex;align-items:center;gap:9px;height:34px;
    transition:left .5s var(--ease),bottom .5s var(--ease)}
.sh-discover-card.is-open .sh-discover-label{left:12px;bottom:11px}
.sh-discover-ic{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;
    background:#fff;color:var(--sk-green-deep);box-shadow:0 6px 16px rgba(0,0,0,.18)}
.sh-discover-ic svg{width:17px;height:17px}
.sh-ic-g{color:var(--sk-green)}.sh-ic-o{color:var(--sk-gold-deep)}.sh-ic-v{color:var(--sk-violet)}.sh-ic-b{color:var(--sk-blue)}
.sh-discover-card:not(.is-open) .sh-discover-ic{margin-left:0}
.sh-discover-text{min-width:0;display:flex;flex-direction:column;white-space:nowrap}
/* The subtitle is lifted out of the label row (anchored to .sh-discover-label,
   above the icon), so every card's title sits centred on its icon at the same
   height. In flow, the hidden subtitle still took a line in the closed cards
   and pushed their titles ~10px above the open card's. */
.sh-discover-desc{position:absolute;bottom:calc(100% + 6px);max-width:100%;overflow:hidden;text-overflow:ellipsis}
.sh-discover-title{position:relative}
.sh-discover-title,.sh-discover-desc{opacity:0;left:20px;
    transition:opacity .5s var(--ease),left .5s var(--ease)}
.sh-discover-title{font-size:15px;font-weight:700;line-height:1.2;letter-spacing:-.01em}
.sh-discover-desc{font-size:12px;color:rgba(255,255,255,.86);transition-delay:.05s}
.sh-discover-card .sh-discover-title{opacity:1;left:0}
.sh-discover-card.is-open .sh-discover-desc{opacity:1;left:0;transition-delay:.15s}
.sh-discover-card.is-open .sh-discover-desc{transition-delay:.2s}
/* "Open" pill — the hint that a second click goes through. */
.sh-discover-go{position:absolute;right:10px;top:10px;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;
    border-radius:999px;background:#fff;color:var(--sk-green-deep);font-size:12px;font-weight:700;
    opacity:0;transform:translateX(12px);pointer-events:none;
    transition:opacity .35s ease,transform .45s var(--ease)}
.sh-discover-go svg{width:15px;height:15px}
.sh-discover-card.is-open .sh-discover-go{opacity:1;transform:none;transition-delay:.25s}
.sh-discover-card.is-open:hover .sh-discover-go{background:var(--sk-gold)}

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
@media (max-width:980px){
  .sh-discover{height:108px;gap:10px;margin-top:28px}
  .sh-discover-card{border-radius:15px}
  .sh-discover-card:not(.is-open) .sh-discover-text{display:none}
  .sh-discover-label{left:10px;bottom:10px}
}
@media (hover:none){
  /* No hover to sharpen the photo on touch screens: the open card shows it
     sharp instead, the collapsed ones stay soft. */
  .sh-discover-card.is-open .sh-discover-bg{filter:none}
  .sh-discover-card.is-open .sh-discover-shade{height:100%;
      background:linear-gradient(to top,rgba(4,24,17,.88) 30%,rgba(4,24,17,.35))}
  .sh-discover-card.is-open .sh-discover-more{opacity:1}
  .sh-discover-card.is-open .sh-discover-more span{opacity:1;transform:none;filter:none;
      transition:opacity .45s ease calc(var(--w) * 35ms + 200ms),transform .5s cubic-bezier(.2,.8,.2,1) calc(var(--w) * 35ms + 200ms),filter .45s ease calc(var(--w) * 35ms + 200ms)}
  .sh-discover-card.is-open .sh-discover-desc{display:none}
}
/* Phones: the same accordion, turned vertical — slim bars that open into a
   tall card, since five side-by-side strips don't fit 375px. */
@media (max-width:640px){
  .sh-discover{flex-direction:column;height:auto;gap:8px}
  .sh-discover-card{flex:none;height:52px;min-width:0;border-radius:14px;
      transition:height .5s var(--ease),border-radius .5s var(--ease),box-shadow .35s ease}
  .sh-discover-card.is-open{height:124px;border-radius:16px}
  .sh-discover-card:not(.is-open) .sh-discover-shade{height:100%;background:rgba(4,24,17,.55)}
  .sh-discover-label{left:9px;bottom:9px}
  .sh-discover-card.is-open .sh-discover-label{left:14px;bottom:14px}
  /* Collapsed bars still need their name — there is room for it here. */
  .sh-discover-card:not(.is-open) .sh-discover-text{display:flex}
  .sh-discover-card:not(.is-open) .sh-discover-title{font-size:15.5px}
  .sh-discover-card:not(.is-open) .sh-discover-desc{display:none}
  .sh-discover-title{font-size:16px}
  .sh-discover-go{right:12px;top:12px;height:32px;padding:0 12px;font-size:12px}
  .sh-discover-card:not(.is-open) .sh-discover-more{display:none}
  .sh-discover-card.is-open .sh-discover-more{right:92px;font-size:13px}
}
@media (max-width:380px){
  .sh-cta-row .sh-btn{width:100%;min-width:0}
}
/* Data Saver / 2G: one still photo, no crossfade (see isLiteConnection). Same
   look as the reduced-motion rule below. */
.sh-hero-bg--still img{animation:none;opacity:.55}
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
  // Which discover card is expanded (the first, until a visitor picks another).
  const [openDiscover, setOpenDiscover] = useState(0);

  const demoLabel = demo
    ? `Watch the ${demo.duration_seconds ? `${demo.duration_seconds}s ` : ""}`
      + `${(demo.title || "demo").toLowerCase()}`
    : "";

  /* On Data Saver or a 2G-class link, the three extra backdrop photos (~280 KB)
     are pure decoration — and `loading="lazy"` does not save them, because
     they are stacked inside the viewport. Render only the first, still. */
  const [lite] = useState(isLiteConnection);
  const bgPhotos = lite ? HERO_BG_PHOTOS.slice(0, 1) : HERO_BG_PHOTOS;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="sh-hero" aria-labelledby="sh-hero-title">
        <div
          className={lite ? "sh-hero-bg sh-hero-bg--still" : "sh-hero-bg"}
          aria-hidden="true"
          style={{ "--n": bgPhotos.length, "--dur": `${HERO_BG_SECONDS}s` }}
        >
          {bgPhotos.map((src, i) => (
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
            {DISCOVER_CARDS.map((c, i) => {
              const isOpen = openDiscover === i;
              return (
                <CtaLink
                  key={c.key}
                  to={c.href}
                  className={`sh-discover-card${isOpen ? " is-open" : ""}`}
                  style={{ "--art": `url(${c.art})` }}
                  aria-label={isOpen ? `${c.title} — open` : `${c.title} — show`}
                  aria-current={isOpen ? "true" : undefined}
                  onClick={(e) => {
                    // First click opens the card; only a click on the card
                    // that is already open follows the link. Modified clicks
                    // (new tab etc.) always go straight through.
                    if (isOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                    e.preventDefault();
                    setOpenDiscover(i);
                  }}
                >
                  <span className="sh-discover-bg" aria-hidden="true" />
                  <span className="sh-discover-shade" aria-hidden="true" />
                  <p className="sh-discover-more">
                    {c.blurb.split(" ").map((word, w) => (
                      <Fragment key={w}><span style={{ "--w": w }}>{word}</span>{" "}</Fragment>
                    ))}
                  </p>
                  <span className="sh-discover-label">
                    <span className={`sh-discover-ic sh-ic-${c.tint}`} aria-hidden="true">{c.icon}</span>
                    <span className="sh-discover-text">
                      <span className="sh-discover-title">{c.title}</span>
                      <span className="sh-discover-desc">{c.desc}</span>
                    </span>
                  </span>
                  <span className="sh-discover-go" aria-hidden="true">
                    Open <ScribbleIcon name="arrow-right" />
                  </span>
                </CtaLink>
              );
            })}
          </nav>
        </div>
      </section>
    </>
  );
}
