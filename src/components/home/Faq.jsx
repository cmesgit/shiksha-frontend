import { homeField, homeCollection } from "../../content/homeDisplay";
import { useEffect, useRef, useState } from "react";
import { getFaqs } from "../../api/contentApi";
import { useHomeContent } from "../../hooks/useHomeContent";
import ScribbleIcon from "../icons/ScribbleIcon";

/* Section-scoped styles, ported from the design handoff's Faq.jsx — shared
   tokens (--coral, --line-2, etc.) come from ShikshaHome.css, imported once
   by the homepage composer. */
const css = `.faq{max-width:820px;margin:0 auto}
.qa{background:#fff;border:1px solid var(--line-2);border-radius:15px;margin-bottom:13px;overflow:hidden;transition:box-shadow .25s,border-color .25s}
.qa.open{box-shadow:var(--sh);border-color:transparent}
.qa-q{width:100%;text-align:left;background:none;border:none;cursor:pointer;font-family:var(--display);font-weight:600;font-size:16px;color:var(--ink);padding:19px 22px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.qa-q:focus-visible{outline:3px solid var(--coral);outline-offset:-3px}
.qa-ic{flex:none;width:30px;height:30px;border-radius:9px;background:var(--coral-soft);color:var(--coral);display:grid;place-items:center;transition:transform .3s,background .3s,color .3s}
.qa-ic svg{width:16px;height:16px}
.qa.open .qa-ic{transform:rotate(45deg);background:var(--coral);color:#fff}
.qa-a{max-height:0;overflow:hidden;transition:max-height .35s ease}
/* Padding lives on an inner wrapper, not on .qa-a p. CMS answers are
   sanitized HTML that may open with a <ul>, an <h3> or a bare text node,
   and a p-only rule left those flush against the card edge. */
.qa-a-in{padding:0 22px 21px;color:var(--body);font-size:14.4px}
.qa-a-in > :first-child{margin-top:0}
.qa-a-in > :last-child{margin-bottom:0}
.qa-a-in p{margin:0 0 10px}
.qa-a-in ul,.qa-a-in ol{margin:0 0 10px;padding-left:20px}
.qa-a-in a{color:var(--coral)}

/* design_handoff_homepage_v5 §3.6 — the "compact" variant paired with
   WhyChooseShiksha's own compact variant (§3.7's pairing wrapper, built in
   ShikshaHome.jsx). New code, so --sk-* throughout, unlike the --coral
   full-width accordion above, which this doesn't touch. */
.faq-compact-kicker{display:inline-flex;align-items:center;gap:8px;font-family:var(--sk-font);font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--sk-green-dark)}
.faq-compact-kicker::before{content:"";width:22px;height:2px;border-radius:2px;background:var(--sk-green)}
.faq-compact-head h2{margin:16px 0 0;font-family:var(--sk-font);font-size:clamp(28px,3.1vw,40px);line-height:1.15;font-weight:700;letter-spacing:-.015em;color:var(--sk-green-deep)}
.faq-compact-head .em{color:var(--sk-green-deep)}
/* Editorial list — a question row and a hairline, no card chrome, matching
   WhyChooseShiksha's compact numbered rows (design handoff "Why Choose FAQ -
   Final", 2026-12-09, option 1b). */
.faq-compact{display:flex;flex-direction:column;margin-top:4px}
.fqc-item{border-bottom:1px solid var(--sk-line-2)}
.fqc-item:last-child{border-bottom:none}
.fqc-q{width:100%;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:22px 0;background:transparent;border:none;cursor:pointer;font-family:var(--sk-font);font-size:17px;font-weight:700;color:var(--sk-ink);text-align:left;transition:color .2s}
.fqc-item:first-child .fqc-q{padding-top:0}
.fqc-q:hover{color:var(--sk-green-dark)}
.fqc-q:focus-visible{outline:3px solid var(--sk-green);outline-offset:3px;border-radius:8px}
.fqc-sym{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--sk-mint);color:var(--sk-green-dark);font-size:17px;line-height:1;transition:background .2s,color .2s}
.fqc-item.open .fqc-sym{background:var(--sk-green);color:#fff}
.fqc-a{max-height:0;overflow:hidden;transition:max-height .35s ease}
.fqc-a-in{padding:0 46px 22px 0;font-family:var(--sk-font);font-size:14.5px;line-height:1.65;color:var(--sk-body)}
.fqc-a-in>:first-child{margin-top:0}
.fqc-a-in>:last-child{margin-bottom:0}
.fqc-a-in p{margin:0 0 10px}
.fqc-a-in ul,.fqc-a-in ol{margin:0 0 10px;padding-left:20px}
.fqc-a-in a{color:var(--sk-green-dark)}
.fqc-more{display:inline-flex;align-items:center;gap:6px;margin-top:24px;font-family:var(--sk-font);font-size:14.5px;font-weight:600;color:var(--sk-green-dark);text-decoration:none;transition:gap .2s}
.fqc-more:hover{gap:10px}
.fqc-more:focus-visible{outline:3px solid var(--sk-green);outline-offset:3px;border-radius:6px}
@media (prefers-reduced-motion:reduce){
  .fqc-q,.fqc-sym,.fqc-more{transition:none}
}
/* Full-width variant only: scoped to this section rather than reusing the
   shared .wrap (ShikshaHome.css, 1180px/24px) that non-homepage pages also
   render through — matches the 1440px/16px width every other v5 homepage
   section uses. Widening .wrap itself would change those other pages too. */
.faq-wrap{max-width:1440px;margin:0 auto;padding:0 24px}`;

// Same static fallback as the original homepage — replaced wholesale by
// CMS rows for page="home" the moment any are published (matching
// FeaturedCourses' "replace-if-present" convention).
const DEFAULT_FAQS = [
  { q: "How do I enroll in a course?", a: "Just create a free account, pick the course that matches your class or exam, and you're in within minutes. Want to look around first? You can preview lessons as a guest before signing up." },
  { q: "Can I preview courses before enrolling?", a: "Absolutely — Guest Preview lets you dive into sample lessons and see how a course is structured, no account needed. Get a feel for the teaching style before you commit." },
  { q: "Are live classes recorded?", a: "Every single one. Missed a class, or want to rewatch a tricky topic? It's sitting in your dashboard, ready whenever you are." },
  { q: "Which boards do you support?", a: "We're built around CBSE and NCERT, plus full support for the Mizoram Board (MBSE) for learners across the Northeast. More boards are on the way." },
  { q: "What competitive exams do you prepare students for?", a: "From IIT-JEE and NEET to UPSC and Civil Services, plus exams like SSC and Banking — we've got your prep covered, with more categories joining soon." },
  { q: "Can I learn on my mobile phone?", a: "Of course! ShikshaCom works wherever you are — phone, tablet or laptop — so live classes and recordings are always just a tap away." },
];

// Same static fallback as the original homepage — replaced by the CMS
// "faq" content block the moment it's populated, matching the
// "replace-if-present" convention used by Cta/Resources/WhyChooseShiksha.
const DEFAULTS = {
  eyebrow: "Frequently Asked Questions",
  heading: "Have questions?",
  heading_secondary: "We've got answers.",
};

export default function Faq({ compact = false }) {
  const rootRef = useRef(null);
  const { block } = useHomeContent("faq");
  // §3.6: the compact accordion opens its first item by default (pale-mint
  // fill); the full-width one starts fully closed, as it always has.
  const [open, setOpen] = useState(() => (compact ? 0 : -1));
  const bodies = useRef([]);
  const [items, setItems] = useState(() =>
    DEFAULT_FAQS.map((f, i) => ({ id: `d${i}`, q: f.q, a: f.a, html: false }))
  );
  // Which cards the scroll-reveal observer has already brought in.
  //
  // This MUST be React state rather than an imperative classList.add("in"),
  // which is what it used to be. Every other .rv on this page has a static
  // className, so React never rewrites it and an imperatively-added class
  // survives; the FAQ card's className is a template literal that depends on
  // `open`. Clicking a question re-rendered it, React diffed the className
  // prop, and rewrote the whole attribute — silently dropping the "in" it
  // never knew about. Without .in, .rv is opacity:0, so the card faded out
  // entirely: the reported "open the question and the question disappears
  // too". The observer had already unobserve()d it, so it never came back.
  // Keeping the class in React's hands makes that unfixable-by-accident.
  const [revealed, setRevealed] = useState(() => new Set());

  const eyebrow = homeField("faq", block, "eyebrow");
  const heading = homeField("faq", block, "heading");
  const headingSecondary = homeField("faq", block, "heading_secondary");

  useEffect(() => {
    let alive = true;
    getFaqs("home").then((rows) => {
      if (alive && rows.length) {
        setItems(rows.map((r, i) => ({
          id: r.id ?? `c${i}`,
          q: r.question,
          a: r.answer_html,
          html: true,
        })));
        setOpen(compact ? 0 : -1);
        setRevealed(new Set());   // new nodes, new reveal pass
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `compact` is a
    // static prop for a mounted instance (see the `open` init above); this
    // effect fetches exactly once regardless.
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // No IntersectionObserver (or an environment that never fires it) must
    // not leave the whole section at opacity:0 — show everything instead.
    if (typeof IntersectionObserver === "undefined") {
      root.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
      setRevealed(new Set(items.map((_, i) => i)));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          const idx = e.target.getAttribute("data-rv");
          if (idx === null) {
            // The section heading — a plain static-className node, so the
            // imperative add is safe there and stays as it was.
            e.target.classList.add("in");
          } else {
            setRevealed((prev) => new Set(prev).add(Number(idx)));
          }
        });
      },
      { threshold: 0.12 }
    );
    root.querySelectorAll(".rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
    // [items], not [items.length]: cards are keyed by id, so swapping the 6
    // static fallbacks for 6 CMS rows remounts every node while the length
    // stays 6. The old length-only dep skipped the re-run, nothing was ever
    // observed, and the entire FAQ list rendered invisible from first paint.
  }, [items]);

  // §3.7: in a paired row the wrapper (ShikshaHome.jsx) owns the section,
  // the grid and the `id="faq"` anchor — this renders its own column only,
  // the first 4 questions, first one open by default.
  if (compact) {
    const compactItems = items.slice(0, 4);
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div ref={rootRef}>
          {eyebrow && <span className="faq-compact-kicker">{eyebrow}</span>}
          <div className="faq-compact-head">
            <h2>{heading}{headingSecondary ? <> <span className="em">{headingSecondary}</span></> : null}</h2>
          </div>
          <div className="faq-compact">
            {compactItems.map((item, i) => {
              const isOpen = open === i;
              return (
                <div className={`fqc-item${isOpen ? " open" : ""}`} key={item.id}>
                  <button
                    type="button"
                    className="fqc-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    {item.q}
                    <span className="fqc-sym" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                  </button>
                  <div
                    className="fqc-a"
                    ref={(el) => (bodies.current[i] = el)}
                    style={{ maxHeight: isOpen ? bodies.current[i]?.scrollHeight : 0 }}
                  >
                    {item.html ? (
                      <div className="fqc-a-in" dangerouslySetInnerHTML={{ __html: item.a }} />
                    ) : (
                      <div className="fqc-a-in"><p>{item.a}</p></div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <a className="fqc-more" href="/faq">See all FAQs →</a>
        </div>
      </>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="sec" id="faq" ref={rootRef}>
        <div className="faq-wrap">
          <div className="sec-head rv">
            {eyebrow && (<span className="eyebrow"><u>{eyebrow}</u></span>)}
            <h2>{heading}{headingSecondary ? <> <span className="em">{headingSecondary}</span></> : null}</h2>
          </div>
          <div className="faq">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <div
                  className={`qa rv${revealed.has(i) ? " in" : ""}${isOpen ? " open" : ""}`}
                  data-rv={i}
                  key={item.id}
                >
                  <button
                    className="qa-q"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    {item.q}
                    <span className="qa-ic">
                      <ScribbleIcon name="plus" />
                    </span>
                  </button>
                  <div
                    className="qa-a"
                    ref={(el) => (bodies.current[i] = el)}
                    style={{ maxHeight: isOpen ? bodies.current[i]?.scrollHeight : 0 }}
                  >
                    {item.html ? (
                      <div className="qa-a-in" dangerouslySetInnerHTML={{ __html: item.a }} />
                    ) : (
                      <div className="qa-a-in"><p>{item.a}</p></div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
