import CtaLink from "./CtaLink";
import skillPhoto from "../../assets/it.jpeg";
import useTiltCard from "../../hooks/useTiltCard";

/* design_handoff_homepage_v5 §3.4 — new section, key `skill_dev`.
   Static copy, not CMS-driven: "The band's copy is static in Phase 1-5
   (homeData.js). Making it CMS-editable is optional later work — don't
   block on it." Reuses the existing src/assets/it.jpeg, which the handoff's
   own README confirms IS reference/assets/skilldev-learners.jpg, rather than
   importing a duplicate file.

   ⚠ The reference copy says "verified experts" — do not ship that. Skill Dev
   has no qualification check or admin review (SkillIntro.jsx's own FAQ says
   so explicitly), so this uses "independent experts" instead.

   Same full-bleed treatment as TeachersStudents.jsx right above it, and for
   the same reason: a bordered white-ish card here made it read as a second,
   separate rectangle sitting on the white page, instead of one continuous
   green band with the learners row — no section-level background of its
   own, no card border/radius, so the two rows share one unbroken rectangle. */
const css = `.sdb-sec{position:relative;overflow:hidden;background:var(--sk-mint);padding:0 0 64px}
.sdb-wrap{max-width:1440px;margin:0 auto;padding:0 24px;display:flex;flex-wrap:wrap-reverse;gap:48px;align-items:center;perspective:1600px}
/* Mouse-tilt, ported from "Parallax Depth Cards" (codepen.io/andymerskin/pen/XNMWvQ)
   — same technique as TeachersStudents.jsx's .lc-photo right above this band. */
.sdb-photo{--tilt-x:0deg;--tilt-y:0deg;flex:1 1 460px;min-width:0;height:412px;object-fit:cover;
  display:block;border-radius:24px;box-shadow:var(--sk-sh);will-change:transform;
  transform:rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
  transition:transform 1s cubic-bezier(.445,.05,.55,.95),box-shadow .3s ease}
.sdb-photo.is-tilting{transition:transform .6s cubic-bezier(.23,1,.32,1),box-shadow .3s ease;
  box-shadow:0 34px 60px -14px rgba(11,46,32,.32)}
.sdb-text{position:relative;flex:1 1 460px;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:18px}
/* Same low-opacity brand mark as Hero/TeachersStudents's mint bands — anchored
   to the copy column itself, not the row: wrap-reverse puts it on top when
   the row stacks on a narrower screen, and it's on the right in the 2-col
   layout — the photo is on the left in this band (opposite of
   TeachersStudents) and would paint straight over a row-anchored mark. */
.sdb-text::before{content:"";position:absolute;right:-40px;bottom:-40px;
  width:clamp(180px,22vw,300px);height:clamp(180px,22vw,300px);
  background:url('/Shiksha.png') center/contain no-repeat;opacity:.08;pointer-events:none}
.sdb-pill{padding:5px 10px;background:#fff;border:1px solid var(--sk-line-2);border-radius:999px;font-family:var(--sk-font);font-size:10.5px;font-weight:700;letter-spacing:.08em;color:var(--sk-gold-deep)}
.sdb-text h2{margin:0;font-family:var(--sk-font);font-size:31px;line-height:1.25;font-weight:700;color:var(--sk-green-deep)}
.sdb-text p{margin:0;font-size:15.5px;line-height:1.65;color:var(--sk-body)}
.sdb-chips{display:flex;flex-wrap:wrap;gap:8px}
.sdb-chip{padding:6px 12px;background:#fff;border:1px solid var(--sk-line-2);border-radius:8px;font-family:var(--sk-font);font-size:12px;font-weight:600;color:var(--sk-ink)}
.sdb-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.sdb-btn-primary,.sdb-btn-secondary{display:inline-flex;align-items:center;height:48px;padding:0 22px;border-radius:999px;font-family:var(--sk-font);font-size:15px;text-decoration:none;transition:background .2s,transform .2s}
.sdb-btn-primary{background:var(--sk-green-dark);color:#fff;font-weight:600;border:none;cursor:pointer}
.sdb-btn-primary:hover{background:var(--sk-green-deep);transform:translateY(-1px)}
.sdb-btn-secondary{background:#fff;color:var(--sk-green-deep);border:1.5px solid var(--sk-green-dark);font-weight:500}
.sdb-btn-secondary:hover{background:var(--sk-paper)}
@media (max-width:620px){
  .sdb-sec{padding:0 0 48px}
  .sdb-photo{height:220px}
}
@media (prefers-reduced-motion: reduce){
  .sdb-photo,.sdb-photo.is-tilting{transition:none;transform:none}
}`;

export default function SkillDevBand() {
  const tilt = useTiltCard(6);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="sdb-sec">
        <div className="sdb-wrap">
          <img
            className="sdb-photo"
            src={skillPhoto}
            alt="Learners practising a skill together at a ShikshaCom centre"
            ref={tilt.ref}
            onMouseMove={tilt.handleMouseMove}
            onMouseLeave={tilt.handleMouseLeave}
          />
          <div className="sdb-text">
            <span className="sdb-pill">SKILL DEV · BEYOND THE SYLLABUS</span>
            <h2>Learn a skill from someone who does it</h2>
            <p>
              Find independent experts from across India for languages, music,
              coding, trades and more — online, at their place, or at yours.
              Browsing is free; book a 60-minute session at the teacher&rsquo;s
              own price.
            </p>
            <div className="sdb-chips">
              <span className="sdb-chip">Languages · Music · Coding · Trades</span>
              <span className="sdb-chip">Online or in person</span>
              <span className="sdb-chip">Any age</span>
            </div>
            <div className="sdb-actions">
              <CtaLink className="sdb-btn-primary" to="/skill/browse">Find a teacher</CtaLink>
              <CtaLink className="sdb-btn-secondary" to="/become-faculty?track=skill">Teach a skill</CtaLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
