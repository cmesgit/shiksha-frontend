import { homeField, homeCollection } from "../../content/homeDisplay";
import { useEffect, useRef } from "react";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import ScribbleIcon from "../icons/ScribbleIcon";
import { sanitizeInline } from "../../utils/sanitizeInline";

/* Section-scoped styles, ported from the design handoff's TeachersStudents.jsx —
   shared tokens/classes (--coral, .sec, .peach, .eyebrow, .em, .btn, .rv, etc.)
   come from ShikshaHome.css, imported once by the homepage composer. */
const css = `.duo{display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:760px;margin:0 auto}
.duo-card{background:#fff;border-radius:18px;padding:26px 24px 24px;text-align:center;display:flex;flex-direction:column;align-items:center;box-shadow:var(--sh-sm);transition:transform .3s,box-shadow .3s;position:relative;overflow:hidden;border:1px solid transparent}
.duo-card:hover{transform:translateY(-6px);box-shadow:var(--sh)}
.duo-card.teach{background:linear-gradient(160deg,#FFF9E6 0%,#FDEFC1 100%);border-color:rgba(255,178,29,.22)}
.duo-card.learn{background:linear-gradient(160deg,#EDFBF3 0%,#D9F1E1 100%);border-color:rgba(15,157,107,.22)}
.duo-card::before{content:"";position:absolute;inset:0;background-image:radial-gradient(circle at center,rgba(11,46,32,.08) 1.1px,transparent 1.6px);background-size:22px 22px;pointer-events:none;z-index:0}
.duo-ghost{position:absolute;right:-26px;bottom:-26px;width:140px;height:140px;opacity:.07;pointer-events:none;z-index:0}
.duo-card.teach .duo-ghost{color:#B45309}
.duo-card.learn .duo-ghost{color:var(--coral-dark)}
.duo-ghost svg{width:100%;height:100%}
.duo-pill{position:relative;z-index:1;display:inline-block;font-family:var(--font);font-weight:700;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;padding:4px 12px;border-radius:999px;margin-bottom:10px}
.duo-card.teach .duo-pill{background:rgba(255,178,29,.18);color:#8A4A05}
.duo-card.learn .duo-pill{background:rgba(15,157,107,.14);color:var(--coral-dark)}
.duo-ill,.duo-card h3,.duo-card p,.duo-card .btn{position:relative;z-index:1}
.duo-ill{width:46px;height:46px;margin-bottom:10px;opacity:.95}
.duo-card.teach .duo-ill{color:#8A4A05}
.duo-card.learn .duo-ill{color:var(--coral-dark)}
.duo-ill svg{width:100%;height:100%}
.duo-card h3{font-size:18px;font-weight:700}
.duo-card p{margin-top:8px;font-size:13px;color:var(--body);max-width:280px}
.duo-card .btn{margin-top:16px}
@media(max-width:620px){
  .duo{grid-template-columns:1fr}
}`;

// Per-card illustration + watermark SVGs, extracted verbatim from the design
// handoff. HomeListItem has no per-item image field, so these stay static
// assets keyed to card POSITION (0 = teach, 1 = learn) rather than to CMS
// content — the design's layout is a fixed 2-card duo, not a repeating list.
const DUO_GHOST = [
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M50 20 L92 40 L50 60 L8 40 Z" /><path d="M22 50 v18 c0 4 12 10 28 10 s28 -6 28 -10 v-18" /><path d="M88 44 v22" /><path d="M86 66 c-1 4 -3 4 -4 0" /></svg>,
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="14" y="66" width="72" height="14" rx="3" /><rect x="20" y="48" width="60" height="14" rx="3" /><rect x="26" y="30" width="48" height="14" rx="3" /><path d="M32 37 h6 M32 55 h6 M32 73 h6" /></svg>,
];
const DUO_ILL = [
  /* Educator: scribble-style redraw (matches icons/scribble — faint offset
     outline, wobbly 3.3px strokes, accent dot) of the teacher-at-board art. */
  <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><g transform="translate(3 3.6)" opacity=".3" strokeWidth="2.4"><path d="M40 16.5c14-1.6 28-1.6 42 0 .9 10.5.9 20.5 0 31.5-14 1.4-28 1.4-42 0-.9-10.8-.9-20.8 0-31.5Z" /><path d="M47.5 40.5c2.2-2.8 4.2-5.4 6.4-7.8 1.8 1.6 3.4 3.4 5 5.2 3-4 6-8 9.2-12.2" /><path d="M63.6 25.2c1.6-.1 3.2-.1 4.6.4.2 1.4.1 2.9-.2 4.3" /><path d="M61 48.8c.3 2.4.3 4.8 0 7.4" /><path d="M51.5 68.5c3-4.4 6.2-8.4 9.5-12.4 3.4 4 6.6 8 9.6 12.4" /><path d="M24.2 23.8c4.6-.2 8.3 3.4 8.1 8.1-.2 4.6-3.8 8.1-8.4 8-4.5-.2-7.9-3.8-7.7-8.3.2-4.4 3.6-7.6 8-7.8Z" /><path d="M12 70.5c-.5-10.6 4.4-18.5 12.2-18.7 7.4.2 12.3 8.3 11.9 18.5" /><path d="M33.2 47.8c3.2-2.4 6.2-4.4 9.6-6.4" /><path d="M8 76.5c14-1.2 34-1.4 66-.4" /></g><g strokeWidth="3.3"><path d="M40 16.5c14-1.6 28-1.6 42 0 .9 10.5.9 20.5 0 31.5-14 1.4-28 1.4-42 0-.9-10.8-.9-20.8 0-31.5Z" /><path d="M47.5 40.5c2.2-2.8 4.2-5.4 6.4-7.8 1.8 1.6 3.4 3.4 5 5.2 3-4 6-8 9.2-12.2" /><path d="M63.6 25.2c1.6-.1 3.2-.1 4.6.4.2 1.4.1 2.9-.2 4.3" /><path d="M61 48.8c.3 2.4.3 4.8 0 7.4" /><path d="M51.5 68.5c3-4.4 6.2-8.4 9.5-12.4 3.4 4 6.6 8 9.6 12.4" /><path d="M24.2 23.8c4.6-.2 8.3 3.4 8.1 8.1-.2 4.6-3.8 8.1-8.4 8-4.5-.2-7.9-3.8-7.7-8.3.2-4.4 3.6-7.6 8-7.8Z" /><path d="M12 70.5c-.5-10.6 4.4-18.5 12.2-18.7 7.4.2 12.3 8.3 11.9 18.5" /><path d="M33.2 47.8c3.2-2.4 6.2-4.4 9.6-6.4" /><path d="M8 76.5c14-1.2 34-1.4 66-.4" /></g><circle cx="12.5" cy="13" r="3.8" fill="currentColor" stroke="none" /></svg>,
  /* Learner: scribble-style redraw of the open-book art, same construction as
     the educator one above. */
  <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><g transform="translate(3 3.6)" opacity=".3" strokeWidth="2.4"><path d="M48 30.5C40.5 24.6 29 22.4 18.2 24.8c-.8 14.2-.8 28.4 0 42.4 10.6-2.6 21.6-1 29.8 5" /><path d="M48 30.5c7.6-5 19.2-7.4 30-5.6.8 14 .8 28 0 42-10.4-2-21.6-.2-30 5.3" /><path d="M48 30.5c.5 14 .5 28 0 41.8" /><path d="M25 37.2c5.2-1 10.6-.2 15.2 2.6" /><path d="M25 47.2c5.2-1 10.6-.2 15.2 2.6" /><path d="M25 57.2c4-.6 7.8 0 11 1.6" /><path d="M56 40c4.8-2.6 10.2-3.6 15.2-3" /><path d="M56 50c4.8-2.6 10.2-3.6 15.2-3" /><path d="M20 80.5c18-1.1 38-1.1 56 0" /></g><g strokeWidth="3.3"><path d="M48 30.5C40.5 24.6 29 22.4 18.2 24.8c-.8 14.2-.8 28.4 0 42.4 10.6-2.6 21.6-1 29.8 5" /><path d="M48 30.5c7.6-5 19.2-7.4 30-5.6.8 14 .8 28 0 42-10.4-2-21.6-.2-30 5.3" /><path d="M48 30.5c.5 14 .5 28 0 41.8" /><path d="M25 37.2c5.2-1 10.6-.2 15.2 2.6" /><path d="M25 47.2c5.2-1 10.6-.2 15.2 2.6" /><path d="M25 57.2c4-.6 7.8 0 11 1.6" /><path d="M56 40c4.8-2.6 10.2-3.6 15.2-3" /><path d="M56 50c4.8-2.6 10.2-3.6 15.2-3" /><path d="M20 80.5c18-1.1 38-1.1 56 0" /></g><circle cx="83" cy="14" r="3.8" fill="currentColor" stroke="none" /></svg>,
];
const ARROW = (
  <ScribbleIcon name="arrow-right" />
);

// Card chrome (variant class, pill label, button style) is also tied to
// POSITION — HomeListItem has no fields for these either, and the design's
// two cards always render as "teach" (amber) then "learn" (green).
const DUO_META = [
  { cardClass: "teach", pill: "For Educators", btnClass: "btn-ghost" },
  { cardClass: "learn", pill: "For Learners", btnClass: "btn-coral" },
];

/* "Become a tutor" pointed at /faculty/signup — the academic-faculty wizard,
   which wants a degree, an employment history, three uploads and a signed
   agreement. A tutor wanting to list a skill met a full-time job application,
   and this is the ONLY teaching CTA on the homepage (the navbar drawer and
   footer offer "Become a Faculty", which is the other track by name), so there
   was no unreviewed path in for someone who just wanted to list a skill.
   Both kinds of teacher now start at the same door and pick the track on
   /become-a-teacher. That used to mean signing up FIRST (/register?intent=teach)
   and only then seeing the two options — you had to commit to an account before
   the page would tell you what you were choosing between. /become-a-teacher now
   renders a public chooser when signed out, so the link goes straight there and
   the decision comes before the form.

   "Become a tutor" also read as Skill-Dev-only, which is half the offer.

   NOTE: cta_href is a DEFAULT. useHomeContent("teachers_students") lets a CMS
   row override it, so fixing this in code does not fix an environment whose
   CMS already stores /faculty/signup. Check the live row too. */
const DEFAULT_ITEMS = [
  { icon: "faculty", title: "Do you want to teach here?", body: "Share your knowledge, create and upload your own courses, teach live or record lessons, and reach learners across the country.", cta_label: "Become a teacher", cta_href: "/become-a-teacher", tint: "violet" },
  // "Preview courses as a guest" was the same overpromise as the closing CTA's
  // old "Browse as guest" label: a guest here is a signed-in but un-enrolled
  // user, and the catalogue this links to needs no account at all.
  { icon: "book", title: "Do you want to learn here?", body: "Browse the full course catalogue without an account, enrol in structured programs for your class or exam, and learn with live classes, recordings and doubt support.", cta_label: "Start learning", cta_href: "/courses", tint: "green" },
];

export default function TeachersStudents() {
  const rootRef = useRef(null);
  const { block, items } = useHomeContent("teachers_students");

  const eyebrow = homeField("teachers_students", block, "eyebrow");
  const heading = homeField("teachers_students", block, "heading");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    // No IntersectionObserver (or an environment that never fires it) must not
    // leave the cards at opacity:0 — same guard as About2.jsx / home/Faq.jsx.
    if (typeof IntersectionObserver === "undefined") {
      root.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
      return undefined;
    }

    // reveal on scroll
    //
    // The two duo-cards are keyed `item.id ?? i` (below), so when the CMS fetch
    // resolves their key flips from the array index to a real row id and React
    // mounts *new* DOM nodes. Those arrive as "duo-card … rv" with no `.in`,
    // and the originals — which this observer was holding — are thrown away.
    //
    // With `[]` deps and an unobserve-on-reveal observer, nothing ever looked at
    // the replacement nodes and both cards sat at opacity:0 forever on prod,
    // taking 472px of blank space each. The section heading escaped it only
    // because it has no key and is never remounted.
    //
    // So: don't unobserve, and re-run when the fetched content changes so the
    // replacement nodes get observed. classList.add is idempotent, so
    // re-observing an already-revealed element costs nothing.
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); }
      });
    }, { threshold: 0.12 });
    root.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });

    return () => io.disconnect();
  }, [block, items]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div ref={rootRef}>
        <section className="sec peach">
          <div className="wrap">
            <div className="sec-head rv">
              {eyebrow && (<span className="eyebrow"><u>{eyebrow}</u></span>)}
              <h2>{heading}</h2>
            </div>
            <div className="duo">
              {homeCollection(block, "items", items, DEFAULT_ITEMS).slice(0, 2).map((item, i) => {
                const meta = DUO_META[i];
                return (
                  <div className={`duo-card ${meta.cardClass} rv`} key={item.id ?? i}>
                    <span className="duo-ghost" aria-hidden="true">{DUO_GHOST[i]}</span>
                    <span className="duo-pill">{meta.pill}</span>
                    <div className="duo-ill">{DUO_ILL[i]}</div>
                    <h3>{item.title}</h3>
                    <p dangerouslySetInnerHTML={{ __html: sanitizeInline(item.body) }} />
                    <CtaLink className={`btn ${meta.btnClass}`} to={item.cta_href || "#"}>
                      {item.cta_label}
                      {ARROW}
                    </CtaLink>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
