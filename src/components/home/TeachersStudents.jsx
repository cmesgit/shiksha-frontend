import { homeCollection } from "../../content/homeDisplay";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import { sanitizeInline } from "../../utils/sanitizeInline";
import learnerPhoto from "../../assets/home/learners.webp";
import "./bandCard.css";

/* design_handoff_homepage_v5 §3.3: the old symmetric "teach vs learn" duo
   became a single wide learner card — teaching moved to the header nav
   (Navbar's new "Teach on ShikshaCom" link, §3.0/§6.2). The teacher
   HomeListItem row is NOT deleted: its CMS data stays exactly where it was,
   this component just stops rendering it. Selecting the learner item by its
   `icon` (the only stable field HomeListItem carries for this), not by
   array position, so a CMS reorder of the two rows can't swap which one
   renders here.

   Restyled onto the shared band card ported from
   codepen.io/tterb/pen/YJjxya — see bandCard.css for what that port keeps
   and what it deliberately leaves behind. The photo now fills the whole
   card with a translucent panel over it; the panel sits on the left here, so
   the photo still reads from the right as it did, and SkillDevBand right
   below mirrors it with `is-flipped`. The per-photo mouse tilt (useTiltCard) is gone here: the
   photo is the card's own background now, and the card has its own hover
   lift. */
const css = `.lc-sec{padding:64px 0 0}
.lc-sec .bc-card{--bc-accent:var(--sk-green-dark)}
@media (max-width:620px){.lc-sec{padding:48px 0 0}}`;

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

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="bc-sec lc-sec">
        <div className="bc-wrap">
          <article className="bc-card">
            <img className="bc-photo" src={learnerPhoto} loading="lazy" decoding="async" alt="Teacher presenting a lesson on a smart board" />
            <div className="bc-mask">
              <span className="bc-cat">FOR LEARNERS</span>
              <h2 className="bc-title">{learner.title}</h2>
              <p className="bc-desc" dangerouslySetInnerHTML={{ __html: sanitizeInline(learner.body) }} />
              <div className="bc-meta">
                {pills.map((p) => (
                  <span className="bc-meta-item" key={p}>{p}</span>
                ))}
              </div>
              <div className="bc-actions">
                <CtaLink className="bc-btn-primary" to={learner.cta_href || "/courses"}>
                  {learner.cta_label || "Start learning"}
                </CtaLink>
                {/* No CMS field exists for a second CTA — this links to a real,
                    working in-page anchor (home/Faq.jsx's section now carries
                    id="faq"), not a fabricated destination. */}
                <CtaLink className="bc-btn-secondary" to="#faq">How it works</CtaLink>
              </div>
            </div>
            <div className="bc-wedge" />
          </article>
        </div>
      </section>
    </>
  );
}
