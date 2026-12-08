import "./heroLook.css";

/* Shared pieces of the "hero look" (forum, blogs, Explore, quizzes and
   current affairs), styled by heroLook.css. Both are decorative and hidden
   from assistive tech. */

// Dots, dashed ring and gold squiggle, borrowed from the homepage hero.
export function HeroDeco() {
  return (
    <div className="fh-deco" aria-hidden="true">
      <span className="fh-dots fh-a" />
      <span className="fh-dots fh-b" />
      <span className="fh-ring" />
      <span className="fh-squiggle">
        <svg viewBox="0 0 104 22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M2 12c8-10 16-10 24 0s16 10 24 0 16-10 24 0 16 10 24 0" /></svg>
      </span>
    </div>
  );
}

/* Full-bleed photo backdrop for a page hero, the same idea as the homepage
   hero (components/home/Hero.jsx): a real photo sitting at low opacity under
   a pale wash, so the section keeps its mint identity and the copy stays
   readable. Replaces the flat SVG posters that used to sit in the right-hand
   visual slot — put `has-photo` on the .fh-hero so the wrap drops its
   two-column grid and the copy spans the section.

   Photos: assets/hero/*.webp, free images under the Pexels License (free
   commercial use, no attribution required) — blogs: pexels.com/photo/1766604,
   explore: /590493, forum: /6684550, quiz: /6684265,
   current affairs: /18807133. */
export function HeroPhoto({ src }) {
  return (
    <div className="fh-photo" aria-hidden="true">
      <img src={src} alt="" decoding="async" />
    </div>
  );
}
