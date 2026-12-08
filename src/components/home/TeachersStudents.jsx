import { homeCollection } from "../../content/homeDisplay";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import { sanitizeInline } from "../../utils/sanitizeInline";
import learnerPhoto from "../../assets/home/learners.jpg";
import useTiltCard from "../../hooks/useTiltCard";

/* design_handoff_homepage_v5 §3.3: the old symmetric "teach vs learn" duo
   became a single wide learner card — teaching moved to the header nav
   (Navbar's new "Teach on ShikshaCom" link, §3.0/§6.2). The teacher
   HomeListItem row is NOT deleted: its CMS data stays exactly where it was,
   this component just stops rendering it. Selecting the learner item by its
   `icon` (the only stable field HomeListItem carries for this), not by
   array position, so a CMS reorder of the two rows can't swap which one
   renders here.

   Restyled to match the Hero section's own treatment right above it
   (Hero.jsx's .sh-hero/.sh-photo): a full-bleed mint section background,
   not a bordered rounded "card" sitting on white — and the photo carries
   its own rounded corners + shadow directly, rather than being clipped by
   a shared card border. */
const css = `.lc-sec{position:relative;overflow:hidden;background:var(--sk-mint);padding:64px 0}
.lc-wrap{max-width:1440px;margin:0 auto;padding:0 24px;display:flex;flex-wrap:wrap;gap:48px;align-items:center;perspective:1600px}
.lc-text{position:relative;flex:1 1 460px;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:18px}
/* Same low-opacity brand mark as Hero/SkillDevBand's mint bands — anchored to
   the copy column itself, not the row: it's first in document order (so it's
   always the top block when the row wraps to stacked on a narrower screen),
   and the photo — on the right in the 2-col layout — never lands on this
   corner the way it would if this were anchored to the row's own box. */
.lc-text::before{content:"";position:absolute;left:-40px;bottom:-40px;
  width:clamp(180px,22vw,300px);height:clamp(180px,22vw,300px);
  background:url('/Shiksha.png') center/contain no-repeat;opacity:.08;pointer-events:none}
.lc-pill{padding:5px 10px;background:#fff;border:1px solid var(--sk-line-2);border-radius:999px;font-family:var(--sk-font);font-size:10.5px;font-weight:700;letter-spacing:.08em;color:var(--sk-green-deep)}
.lc-text h2{margin:0;font-family:var(--sk-font);font-size:31px;line-height:1.25;font-weight:700;color:var(--sk-green-deep)}
.lc-text p{margin:0;font-size:15.5px;line-height:1.65;color:var(--sk-body)}
.lc-chips{display:flex;flex-wrap:wrap;gap:8px}
.lc-chip{padding:6px 12px;background:#fff;border:1px solid var(--sk-line-2);border-radius:8px;font-family:var(--sk-font);font-size:12px;font-weight:600;color:var(--sk-ink)}
.lc-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.lc-btn-primary,.lc-btn-secondary{display:inline-flex;align-items:center;height:48px;padding:0 22px;border-radius:999px;font-family:var(--sk-font);font-size:15px;text-decoration:none;transition:background .2s,transform .2s}
.lc-btn-primary{background:var(--sk-green-dark);color:#fff;font-weight:600;border:none;cursor:pointer}
.lc-btn-primary:hover{background:var(--sk-green-deep);transform:translateY(-1px)}
.lc-btn-secondary{background:#fff;color:var(--sk-green-deep);border:1.5px solid var(--sk-green-dark);font-weight:500}
.lc-btn-secondary:hover{background:var(--sk-paper)}
/* Mouse-tilt, ported from "Parallax Depth Cards" (codepen.io/andymerskin/pen/XNMWvQ)
   — same technique as the featured-courses rail (useTiltCard + FeaturedCourses.css),
   resized here for one big photo instead of a grid of small cards: JS only ever
   writes --tilt-x/--tilt-y, the rotation/lag/return is plain CSS. */
.lc-photo{--tilt-x:0deg;--tilt-y:0deg;flex:1 1 460px;min-width:0;height:412px;object-fit:cover;
  display:block;border-radius:24px;box-shadow:var(--sk-sh);will-change:transform;
  transform:rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
  transition:transform 1s cubic-bezier(.445,.05,.55,.95),box-shadow .3s ease}
.lc-photo.is-tilting{transition:transform .6s cubic-bezier(.23,1,.32,1),box-shadow .3s ease;
  box-shadow:0 34px 60px -14px rgba(11,46,32,.32)}
@media (max-width:620px){
  .lc-sec{padding:48px 0}
  .lc-photo{height:240px}
}
@media (prefers-reduced-motion: reduce){
  .lc-photo,.lc-photo.is-tilting{transition:none;transform:none}
}`;

// Same "replace-if-present" convention as every other home section: this is
// what renders until the CMS row carries real content. `pills` matches
// `_homepage_seed_data.py`'s learner row once that's updated alongside this.
const DEFAULT_ITEMS = [
  { icon: "faculty", title: "Do you want to teach here?", body: "Share your knowledge, create and upload your own courses, teach live or record lessons, and reach learners across the country.", cta_label: "Become a teacher", cta_href: "/become-a-teacher", tint: "violet" },
  {
    icon: "book",
    title: "Learn at your pace, with real teachers",
    body: "Browse the full course catalogue without an account, enrol in structured programs for your class or exam, and learn with live classes, recordings and doubt support.",
    cta_label: "Start learning",
    cta_href: "/courses",
    tint: "green",
    pills: ["Classes 8–12", "CBSE · NCERT · MBSE", "JEE · NEET · UPSC · Banking"],
  },
];

export default function TeachersStudents() {
  const { block, items } = useHomeContent("teachers_students");
  const allItems = homeCollection(block, "items", items, DEFAULT_ITEMS);
  const learner = allItems.find((it) => it.icon === "book") || DEFAULT_ITEMS[1];
  const pills = learner.pills?.length ? learner.pills : DEFAULT_ITEMS[1].pills;
  const tilt = useTiltCard(6);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="lc-sec">
        <div className="lc-wrap">
          <div className="lc-text">
            <span className="lc-pill">FOR LEARNERS</span>
            <h2>{learner.title}</h2>
            <p dangerouslySetInnerHTML={{ __html: sanitizeInline(learner.body) }} />
            <div className="lc-chips">
              {pills.map((p) => (
                <span className="lc-chip" key={p}>{p}</span>
              ))}
            </div>
            <div className="lc-actions">
              <CtaLink className="lc-btn-primary" to={learner.cta_href || "/courses"}>
                {learner.cta_label || "Start learning"}
              </CtaLink>
              {/* No CMS field exists for a second CTA — this links to a real,
                  working in-page anchor (home/Faq.jsx's section now carries
                  id="faq"), not a fabricated destination. */}
              <CtaLink className="lc-btn-secondary" to="#faq">How it works</CtaLink>
            </div>
          </div>
          <img
            className="lc-photo"
            src={learnerPhoto}
            alt="Teacher presenting a lesson on a smart board"
            ref={tilt.ref}
            onMouseMove={tilt.handleMouseMove}
            onMouseLeave={tilt.handleMouseLeave}
          />
        </div>
      </section>
    </>
  );
}
