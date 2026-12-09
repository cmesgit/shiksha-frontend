import { homeField } from "../../content/homeDisplay";
// PLACEMENT: src/components/courses/CoursesHero.jsx
//
// Originally the two-column hero from ShikshaCourses.html/.jsx (`.chero`), rebuilt as a
// real component. Copy, CTAs and the illustration still come from the CMS via
// useHomeContent("courses_hero") — same singleton-content-block pattern
// WhyChooseShiksha/TeachersStudents use — so an admin can rewrite the text or
// swap the image from Admin-dashboard without a deploy. Static defaults are the
// fallback ("replace-if-present", like Faq.jsx's DEFAULT_FAQS).
//
// Two deliberate changes from the HTML mock:
//
// 1. The facts row ("40+ courses / 120+ educators / 50,000+ learners") is EMPTY
//    by default. Those numbers came from the design reference and don't exist
//    anywhere in the real data. Fill FACTS below only with numbers you can
//    actually stand behind — the row hides itself when the array is empty, so
//    the layout is fine either way.
//
// 2. The floating chip subtitles were reworded. The mock said "Starts 6:00 PM",
//    which is an invented schedule. The features themselves are real, so the
//    chips stay; only the fake specifics went.
//
// Class names are prefixed `ch-` and animations `chBob`/`chRise` so nothing
// collides if ShikshaCourses.jsx is still mounted elsewhere in the app.

import { useState } from 'react';
import { useHomeContent } from '../../hooks/useHomeContent';
import ScribbleIcon from '../icons/ScribbleIcon';
// Unsplash License (Ivan Aleksic, PDRFeeDniCk) — no attribution required.
// 1600x900 webp; same low-opacity backdrop treatment as the Resources heroes.
import coursesHeroPhoto from '../../assets/hero/hero-courses.webp';

// Add entries only when the number is real. Empty array = row not rendered.
// e.g. [{ value: '12', label: 'Structured courses' }]
const FACTS = [];

// 2026-12-08: the circular photo + floating chips were removed. The photo is
// now a full-bleed backdrop under a pale wash, the copy is one column, and the
// feature strip that used to be its own band below (CoursesStrip) lives inside
// the hero as three cards that open a detail line on hover / keyboard focus.
// The old "Certificate · On completion" chip went with the image — there is no
// completion certificate in the product (see CoursesStrip.jsx's header).
const FEATURES = [
  {
    icon: 'video', title: 'Live classes', sub: 'Taught in real time',
    detail: 'Join scheduled classes with your teacher, ask questions as you go, and watch the recording later.',
  },
  {
    icon: 'book', title: 'Structured curriculum', sub: 'Chapter by chapter',
    detail: 'Every course is split into subjects and chapters, with study material for each one.',
  },
  {
    icon: 'quiz', title: 'Quizzes & tests', sub: 'Practise as you go',
    detail: 'Chapter quizzes and assignments from your teachers, with your marks and feedback in one place.',
  },
];

const css = `
.ch-hero{position:relative;isolation:isolate;overflow:hidden;
  padding:clamp(48px,7vw,96px) 0 clamp(32px,4vw,48px);
  background:linear-gradient(180deg,#F8FCFA 0%,#fff 100%)}

.ch-photo{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.ch-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  object-position:center 40%;opacity:.5;transform:scale(1.03)}
.ch-photo::after{content:"";position:absolute;inset:0;background:
  linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.06) 40%,rgba(255,255,255,.2) 70%,#fff 100%),
  linear-gradient(90deg,#F6FCF9 0%,rgba(246,252,249,.95) 32%,rgba(234,247,240,.66) 60%,rgba(234,247,240,.34) 100%)}

.ch-copy{max-width:640px;animation:chRise .7s cubic-bezier(.2,.7,.2,1) both}

.ch-badge{display:inline-flex;align-items:center;gap:9px;
  font-family:var(--sk-font,'Poppins',system-ui,sans-serif);font-size:13px;font-weight:700;
  color:var(--sk-green-dark,#0B5B3E);background:rgba(231,246,238,.9);
  border:1px solid rgba(15,157,107,.2);border-radius:999px;padding:7px 16px 7px 12px}
.ch-badge i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--sk-green,#0F9D6B);
  box-shadow:0 0 0 4px rgba(15,157,107,.18)}

.ch-hero h1{margin:18px 0 0;font-family:var(--sk-font,'Poppins',system-ui,sans-serif);
  font-size:clamp(32px,4.2vw,54px);font-weight:800;line-height:1.1;letter-spacing:-.025em;
  color:var(--sk-ink,#0B2E20);text-wrap:balance}
.ch-hero h1 em{font-style:normal;color:var(--sk-green,#0F9D6B)}
.ch-sub{margin:18px 0 0;max-width:34em;color:var(--sk-body,#5E7469);
  font-size:clamp(15px,1.15vw,17px);line-height:1.65}

.ch-cta-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.ch-cta{display:inline-flex;align-items:center;gap:9px;
  font-family:var(--sk-font,'Poppins',system-ui,sans-serif);font-weight:700;font-size:14.5px;
  padding:13px 26px;border-radius:999px;border:2px solid transparent;cursor:pointer;
  transition:transform .2s,background .2s,color .2s,border-color .2s,box-shadow .2s}
.ch-cta svg{width:16px;height:16px;transition:transform .2s}
.ch-cta:hover svg{transform:translateX(3px)}
.ch-cta--primary{background:var(--sk-green,#0F9D6B);color:#fff;box-shadow:0 10px 24px rgba(15,157,107,.25)}
.ch-cta--primary:hover{background:var(--sk-green-dark,#0B5B3E);transform:translateY(-2px)}
.ch-cta--ghost{background:rgba(255,255,255,.85);color:var(--sk-green,#0F9D6B);border-color:var(--sk-green,#0F9D6B)}
.ch-cta--ghost:hover{background:var(--sk-green,#0F9D6B);color:#fff;transform:translateY(-2px)}
.ch-cta:focus-visible{outline:3px solid var(--sk-green,#0F9D6B);outline-offset:3px}

.ch-facts{display:flex;flex-wrap:wrap;gap:26px;margin-top:32px}
.ch-fact b{display:block;font-family:var(--sk-font,'Poppins',system-ui,sans-serif);
  font-size:23px;font-weight:800;line-height:1.1;color:var(--sk-ink,#0B2E20)}
.ch-fact span{font-size:12.5px;color:var(--sk-body,#5E7469)}

/* Feature cards: title + subline always; the detail line opens on hover or
   keyboard focus. Cards align to the top so an open card grows downward
   without shifting its neighbours. */
.ch-feats{list-style:none;padding:0;margin-left:0;margin-right:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;
  margin-top:clamp(36px,5vw,60px);align-items:start;
  animation:chRise .7s .12s cubic-bezier(.2,.7,.2,1) both}
.ch-feat{position:relative;display:flex;gap:13px;align-items:flex-start;padding:16px 18px;
  border-radius:16px;background:rgba(255,255,255,.86);backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);border:1px solid rgba(15,157,107,.14);
  box-shadow:0 8px 24px rgba(11,46,32,.06);outline:none;cursor:default;
  transition:transform .25s,box-shadow .25s,border-color .25s,background .25s}
.ch-feat:hover,.ch-feat:focus-visible{transform:translateY(-3px);background:#fff;
  border-color:rgba(15,157,107,.38);box-shadow:0 18px 40px rgba(11,46,32,.12)}
.ch-feat:focus-visible{outline:3px solid var(--sk-green,#0F9D6B);outline-offset:2px}
.ch-feat-ic{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;
  background:var(--sk-mint,#E7F6EE);color:var(--sk-green,#0F9D6B);transition:background .25s,color .25s}
.ch-feat:hover .ch-feat-ic,.ch-feat:focus-visible .ch-feat-ic{background:var(--sk-green,#0F9D6B);color:#fff}
.ch-feat-txt{min-width:0}
.ch-feat b{display:block;font-family:var(--sk-font,'Poppins',system-ui,sans-serif);
  font-size:15px;font-weight:700;line-height:1.3;color:var(--sk-ink,#0B2E20)}
.ch-feat-sub{display:block;margin-top:2px;font-size:12.5px;color:var(--sk-body,#5E7469)}
.ch-feat-detail{display:grid;grid-template-rows:0fr;opacity:0;
  transition:grid-template-rows .3s ease,opacity .25s ease,margin .3s ease}
.ch-feat-detail > span{overflow:hidden;font-size:13px;line-height:1.55;color:var(--sk-body,#5E7469)}
.ch-feat:hover .ch-feat-detail,.ch-feat:focus-visible .ch-feat-detail{grid-template-rows:1fr;opacity:1;margin-top:8px}
/* Touch screens have no hover: show the detail outright. */
@media(hover:none){
  .ch-feat-detail{grid-template-rows:1fr;opacity:1;margin-top:8px}
}

/* "Browse Categories" opens a row of real categories under the CTAs. */
.ch-caret{display:inline-grid;transition:transform .25s}
.ch-cta.is-open .ch-caret{transform:rotate(180deg)}
.ch-cta--ghost.is-open{background:var(--sk-green,#0F9D6B);color:#fff}
.ch-cats{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .32s ease,opacity .25s ease,margin .32s ease}
.ch-cats.is-open{grid-template-rows:1fr;opacity:1;margin-top:16px}
.ch-cats-in{overflow:hidden;display:flex;flex-wrap:wrap;gap:8px}
.ch-cat{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:9px 16px;border-radius:14px;
  background:rgba(255,255,255,.9);border:1px solid rgba(15,157,107,.22);cursor:pointer;text-align:left;
  font-family:var(--sk-font,'Poppins',system-ui,sans-serif);transition:transform .2s,border-color .2s,box-shadow .2s,background .2s}
.ch-cat b{font-size:13.5px;font-weight:700;color:var(--sk-ink,#0B2E20)}
.ch-cat span{font-size:11.5px;color:var(--sk-body,#5E7469)}
.ch-cat:hover{transform:translateY(-2px);border-color:var(--sk-green,#0F9D6B);box-shadow:0 10px 24px rgba(11,46,32,.1)}
.ch-cat:focus-visible{outline:3px solid var(--sk-green,#0F9D6B);outline-offset:2px}
.ch-cat.is-active{background:var(--sk-green,#0F9D6B);border-color:var(--sk-green,#0F9D6B)}
.ch-cat.is-active b,.ch-cat.is-active span{color:#fff}
@media(max-width:760px){.ch-cat{flex:1 1 calc(50% - 8px)}}
@media(prefers-reduced-motion:reduce){.ch-cats,.ch-caret,.ch-cat{transition:none}}

@keyframes chRise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}

@media(max-width:980px){
  .ch-photo img{opacity:.42}
  .ch-feats{grid-template-columns:1fr;max-width:560px;gap:12px}
}
@media(max-width:760px){
  .ch-photo img{opacity:.32;object-position:60% center}
  .ch-photo::after{background:linear-gradient(180deg,rgba(255,255,255,.8) 0%,rgba(255,255,255,.58) 45%,#fff 100%)}
  .ch-cta{flex:1 1 auto;justify-content:center}
}
@media(prefers-reduced-motion:reduce){
  .ch-copy,.ch-feats{animation:none}
  .ch-cta,.ch-feat,.ch-feat-detail{transition:none}
}
`;

const ArrowIcon = () => <ScribbleIcon name="arrow-right" />;

export default function CoursesHero({ onBrowse, categories = [], activeCategory, onPickCategory }) {
  const { block } = useHomeContent('courses_hero');
  const [catsOpen, setCatsOpen] = useState(false);

  const eyebrow = homeField("courses_hero", block, "eyebrow");
  const heading = homeField("courses_hero", block, "heading");
  const headingSecondary = homeField("courses_hero", block, "heading_secondary");
  const subhead = homeField("courses_hero", block, "subhead");
  const ctaPrimaryLabel = homeField("courses_hero", block, "cta_primary_label");
  const ctaSecondaryLabel = homeField("courses_hero", block, "cta_secondary_label");
  // Serializer field is named `img` (content/serializers.py), not `image`.
  // An admin-set image replaces the default backdrop; "hidden" drops it.
  const image = homeField("courses_hero", block, "img");
  const showPhoto = block?.display_settings?.image !== "hidden";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="ch-hero">
        {showPhoto && (
          <div className="ch-photo" aria-hidden="true">
            <img src={image || coursesHeroPhoto} alt="" decoding="async" />
          </div>
        )}
        <div className="wrap">
          <div className="ch-copy">
            {(eyebrow) && (<span className="ch-badge"><i aria-hidden="true" />{eyebrow}</span>)}
            <h1>{heading} <em>{headingSecondary}</em></h1>
            {(subhead) && (<p className="ch-sub">{subhead}</p>)}

            <div className="ch-cta-row">
              {(ctaPrimaryLabel) && (<button type="button" className="ch-cta ch-cta--primary" onClick={onBrowse}>
                {ctaPrimaryLabel} <ArrowIcon />
              </button>)}
              {(ctaSecondaryLabel && categories.length > 0) && (<button
                type="button"
                className={`ch-cta ch-cta--ghost${catsOpen ? ' is-open' : ''}`}
                aria-expanded={catsOpen}
                aria-controls="ch-cats"
                onClick={() => setCatsOpen((o) => !o)}
              >
                {ctaSecondaryLabel} <span className="ch-caret" aria-hidden="true"><ScribbleIcon name="chevron-down" size={14} /></span>
              </button>)}
            </div>

            {categories.length > 0 && (
              <div id="ch-cats" className={`ch-cats${catsOpen ? ' is-open' : ''}`} inert={!catsOpen}>
                <div className="ch-cats-in">
                  {categories.map((c) => (
                    <button
                      type="button"
                      key={c.key}
                      className={`ch-cat${c.key === activeCategory ? ' is-active' : ''}`}
                      onClick={() => onPickCategory?.(c.key)}
                    >
                      <b>{c.label}</b>
                      {c.hint && <span>{c.hint}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {FACTS.length > 0 && (
              <div className="ch-facts">
                {FACTS.map((f) => (
                  <div className="ch-fact" key={f.label}>
                    <b>{f.value}</b><span>{f.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <ul className="ch-feats" role="list">
            {FEATURES.map((f) => (
              <li className="ch-feat" key={f.title} tabIndex={0}>
                <span className="ch-feat-ic" aria-hidden="true"><ScribbleIcon name={f.icon} size={20} /></span>
                <span className="ch-feat-txt">
                  <b>{f.title}</b>
                  <span className="ch-feat-sub">{f.sub}</span>
                  <span className="ch-feat-detail"><span>{f.detail}</span></span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
