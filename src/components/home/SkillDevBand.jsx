import CtaLink from "./CtaLink";
import skillPhoto from "../../assets/it.webp";
import "./bandCard.css";

/* design_handoff_homepage_v5 §3.4 — new section, key `skill_dev`.
   Static copy, not CMS-driven: "The band's copy is static in Phase 1-5
   (homeData.js). Making it CMS-editable is optional later work — don't
   block on it." Reuses the existing src/assets/it.webp, which the handoff's
   own README confirms IS reference/assets/skilldev-learners.jpg, rather than
   importing a duplicate file.

   Note: The reference copy says "verified experts" — do not ship that. Skill Dev
   has no qualification check or admin review (SkillIntro.jsx's own FAQ says
   so explicitly), so this uses "independent experts" instead.

   Same band card as TeachersStudents right above it (bandCard.css, ported
   from codepen.io/tterb/pen/YJjxya), with the copy panel on the right so the
   photo reads from the left — the mirror of the band above — and on gold
   rather than green so Skill Dev still reads as its own track. Both bands sit on one
   unbroken mint rectangle — no section background of their own. */
const css = `.sdb-sec{padding:28px 0 64px}
.sdb-sec .bc-card{--bc-accent:var(--sk-gold-deep)}
@media (max-width:620px){.sdb-sec{padding:24px 0 48px}}`;

export default function SkillDevBand() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="bc-sec sdb-sec">
        <div className="bc-wrap">
          <article className="bc-card is-flipped">
            <img className="bc-photo" src={skillPhoto} loading="lazy" decoding="async" alt="Learners practising a skill together at a ShikshaCom centre" />
            <div className="bc-mask">
              <span className="bc-cat">SKILL DEV · BEYOND THE SYLLABUS</span>
              <h2 className="bc-title">Learn a skill from someone who does it</h2>
              <p className="bc-desc">
                Find independent experts from across India for languages, music,
                coding, trades and more — online, at their place, or home tutoring.
                Browsing is free; book a 60-minute session at the teacher&rsquo;s
                own price.
              </p>
              <div className="bc-meta">
                <span className="bc-meta-item">Languages · Music · Coding · Trades</span>
                <span className="bc-meta-item">Online or in person</span>
                <span className="bc-meta-item">Any age</span>
              </div>
              <div className="bc-actions">
                <CtaLink className="bc-btn-primary" to="/skill/browse">Find a teacher</CtaLink>
                <CtaLink className="bc-btn-secondary" to="/become-faculty?track=skill">Teach a skill</CtaLink>
              </div>
            </div>
            <div className="bc-wedge" />
          </article>
        </div>
      </section>
    </>
  );
}
