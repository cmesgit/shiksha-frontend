import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ScribbleIcon from './icons/ScribbleIcon';
import { resolveCourseVideo } from '../utils/courseVideo';
import coverPlaceholder from '../assets/course-cover-placeholder.png';

import '../css/SubjectList.css';

const PALETTE = ['#7C5CFC', '#E14D2A', '#3B82F6', '#0F9D6B', '#C2410C', '#EC4E86'];
const INCLUDE_ICONS = ['books', 'live', 'award', 'users', 'quiz', 'globe', 'file-text'];
const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'included', label: "What's included" },
];

const monogram = (name = '') => {
  const words = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return '•';
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
};
const pad = (n) => String(n).padStart(2, '0');
const linesOf = (text) => (text || '').split('\n').map((l) => l.trim()).filter(Boolean);

// Group a subject's chapters by textbook. The API currently gives one textbook
// per subject; this keeps the shape ready for several.
const booksOf = (topic) => [{ name: topic.textbook || topic.title, chapters: topic.chapters || [] }];

const SubjectList = ({ course, board, selectedClass, onBack, onEnroll }) => {
  const [selected, setSelected] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  const [pastHero, setPastHero] = useState(false);
  const [isCompact, setIsCompact] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 1000 : false
  );
  const [playDemo, setPlayDemo] = useState(false);
  const heroRef = useRef(null);
  const demoVideo = resolveCourseVideo(course?.promoVideoUrl);

  const onScroll = useCallback(() => {
    const hero = heroRef.current;
    if (hero) setPastHero(hero.getBoundingClientRect().bottom <= 150);
    let current = SECTIONS[0].id;
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 160) current = id;
    });
    setActiveSection(current);
  }, []);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 1000);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [onScroll]);

  if (!course || !course.topics) return null;

  const courseName = selectedClass || course.title;
  const coursePrice = course.price;
  const boardName = board || 'CBSE';
  const isMbse = boardName.toLowerCase() === 'mbse';
  const topics = course.topics;
  const chapterTotal = topics.reduce((n, t) => n + (t.chapters?.length || 0), 0);

  const summaryText = course.desc?.trim() || (isMbse
    ? `${courseName} complete curriculum for ${boardName} with subject-wise structured coverage, chapter breakdown, and board-aligned academic preparation.`
    : `${courseName} complete curriculum with subject-wise structured coverage, chapter breakdown, and strong board exam preparation support.`);

  const generatedLearn = [
    `Master complete ${courseName} curriculum across all subjects`,
    'Attend live interactive classes with expert educators',
    'Access recorded sessions for unlimited revision',
    `Prepare comprehensively for ${boardName} board examinations`,
    'Complete chapter-wise assignments for self-assessment',
    'Take quizzes for regular practice and progress tracking',
    'Build strong conceptual understanding',
    isMbse ? 'Learn from MBSE / textbook-aligned curriculum' : 'Learn from textbook-aligned curriculum',
  ];
  const generatedIncludes = [
    `${topics.length} subject sections included in this course`,
    'Live interactive sessions + recorded access',
    'Lifetime access after course completion',
    'Private session support with educators',
    'Assignments and quizzes for self-assessment',
    'Access on mobile and desktop',
    `${boardName} curriculum-aligned content`,
  ];
  const learnItems = linesOf(course.highlights).length ? linesOf(course.highlights) : generatedLearn;
  const includeItems = linesOf(course.includes).length ? linesOf(course.includes) : generatedIncludes;

  const idx = Math.min(selected, Math.max(topics.length - 1, 0));
  const cur = topics[idx];
  const colorOf = (i) => PALETTE[i % PALETTE.length];

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 136, behavior: 'smooth' });
  };

  const backToCatalog = () => onBack?.('boards');
  const heroImage = course.thumbnail || coverPlaceholder;

  return (
    <div className={`cd-page${isCompact ? ' cd-page--bar' : ''}`}>
      {/* HERO */}
      <section className="cd-hero" id="hero" ref={heroRef}>
        <div className="cd-hero__img" role="img" aria-label="Course cover" style={{ backgroundImage: `url(${heroImage})` }} />
        <div className="cd-hero__scrim" />
        <div className="cd-hero__inner">
          <button type="button" className="cd-back" onClick={backToCatalog} aria-label="Back to all courses">
            <ScribbleIcon name="arrow-left" size={14} />All courses
          </button>
          <span className="cd-badge"><i /><span>{boardName} · {courseName}</span></span>
          <h1 className="cd-h1">{courseName} <span>Complete Academic Program</span></h1>
          <p className="cd-summary">{summaryText}</p>
          <div className="cd-ctas">
            <button type="button" className="cd-btn cd-btn--solid" onClick={onEnroll}>
              Start Subscription <ScribbleIcon name="arrow-right" size={16} />
            </button>
            <button type="button" className="cd-btn cd-btn--outline" onClick={() => goTo('curriculum')}>
              View curriculum
            </button>
          </div>
          <div className="cd-facts">
            <div className="cd-facts__list">
              <div><b>{topics.length}</b><small>Subjects</small></div>
              <div><b>{chapterTotal}</b><small>Chapters</small></div>
              <div><b>12</b><small>Months, live + recorded</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION TABS */}
      <div className="cd-tabs">
        <div className="cd-tabs__in">
          {pastHero && (
            <>
              <button type="button" className="cd-tabs__back" onClick={backToCatalog} aria-label="Back to all courses">
                <ScribbleIcon name="arrow-left" size={15} />All courses
              </button>
              <span className="cd-tabs__div" />
            </>
          )}
          <nav aria-label="On this page">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`cd-tab${activeSection === s.id ? ' is-active' : ''}`}
                onClick={() => goTo(s.id)}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* MAIN */}
      <main className="cd-main">
        <div className="cd-col">
          {demoVideo && (
            <section className="cd-card" aria-label="Course preview video">
              <div>
                <span className="cd-eyebrow">Preview</span>
                <h2 className="cd-h2">Watch the course preview</h2>
              </div>
              {demoVideo.type === 'link' ? (
                <a href={demoVideo.href} target="_blank" rel="noopener noreferrer" className="cd-demo__link">Open preview video ↗</a>
              ) : playDemo ? (
                demoVideo.type === 'file' ? (
                  <video className="cd-demo__media" controls playsInline autoPlay src={demoVideo.src} poster={course.thumbnail || undefined}>
                    Your browser cannot play this video. <a href={demoVideo.href}>Open it directly</a>.
                  </video>
                ) : (
                  <iframe className="cd-demo__media" src={demoVideo.src} title={`${courseName} course preview`} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                )
              ) : (
                <button type="button" className="cd-demo__play" onClick={() => setPlayDemo(true)} style={course.thumbnail ? { backgroundImage: `linear-gradient(rgba(0,35,24,.45),rgba(0,35,24,.65)), url(${course.thumbnail})` } : undefined}>
                  <ScribbleIcon name="play" size={28} /> Play course preview
                </button>
              )}
            </section>
          )}

          <section id="overview" className="cd-card">
            <div>
              <span className="cd-eyebrow">Overview</span>
              <h2 className="cd-h2">What you&apos;ll learn</h2>
            </div>
            <div className="cd-learn">
              {learnItems.map((item, i) => (
                <div key={i}>
                  <i><ScribbleIcon name="check" className="cd-ico" /></i>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section id="curriculum" className="cd-card">
            <div className="cd-curhead">
              <div>
                <span className="cd-eyebrow">Curriculum</span>
                <h2 className="cd-h2">Course contents</h2>
              </div>
              <span>{topics.length} subjects · {chapterTotal} chapters</span>
            </div>

            {cur && (
              <div className="cd-split">
                <div className="cd-rail" role="tablist" aria-label="Subjects">
                  {topics.map((t, i) => (
                    <button
                      key={i}
                      type="button"
                      role="tab"
                      aria-selected={i === idx}
                      className={`cd-rail__btn${i === idx ? ' is-sel' : ''}`}
                      onClick={() => setSelected(i)}
                    >
                      <span className="cd-mono" style={{ background: colorOf(i) }}>{monogram(t.title)}</span>
                      <span className="cd-rail__t">
                        <b>{t.title}</b>
                        <small>{t.chapters?.length || 0} chapters</small>
                      </span>
                    </button>
                  ))}
                </div>

                <div className="cd-panel">
                  <div className="cd-panel__head">
                    <span className="cd-mono cd-mono--lg" style={{ background: colorOf(idx) }}>{monogram(cur.title)}</span>
                    <div>
                      <h3>{cur.title}</h3>
                      <span>{cur.chapters?.length || 0} chapters · {booksOf(cur).length} textbook{booksOf(cur).length === 1 ? '' : 's'}</span>
                    </div>
                  </div>
                  {booksOf(cur).map((b, bi) => (
                    <div key={bi}>
                      <p className="cd-book"><ScribbleIcon name="book" className="cd-ico" />Textbook · {b.name}</p>
                      <ol className="cd-chapters">
                        {b.chapters.map((ch, ci) => (
                          <li key={ci}><b>{pad(ci + 1)}</b><span>{ch}</span></li>
                        ))}
                      </ol>
                    </div>
                  ))}
                  <div className="cd-panel__nav">
                    <button type="button" className="cd-pill" disabled={idx === 0} onClick={() => setSelected(idx - 1)}>
                      <ScribbleIcon name="arrow-left" className="cd-ico" />{idx > 0 ? topics[idx - 1].title : 'Previous'}
                    </button>
                    <button type="button" className="cd-pill" disabled={idx === topics.length - 1} onClick={() => setSelected(idx + 1)}>
                      {idx < topics.length - 1 ? topics[idx + 1].title : 'Next'}<ScribbleIcon name="arrow-right" className="cd-ico" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section id="included" className="cd-card">
            <div>
              <span className="cd-eyebrow">What&apos;s included</span>
              <h2 className="cd-h2">This course includes</h2>
            </div>
            <div className="cd-includes">
              {includeItems.map((item, i) => (
                <div key={i}>
                  <i><ScribbleIcon name={INCLUDE_ICONS[i % INCLUDE_ICONS.length]} className="cd-ico" /></i>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* PURCHASE CARD */}
        <aside id="plan" className="cd-plan">
          <div className="cd-plan__in">
            <div>
              <span className="cd-plan__lbl">Subscribe</span>
              <span className="cd-plan__price"><b>{coursePrice}</b> / month</span>
            </div>
            <button type="button" className="cd-plan__btn" onClick={onEnroll}>Start Subscription</button>
            <Link to="/counselling" className="cd-plan__ghost">Talk to a counsellor</Link>
            <ul>
              <li><ScribbleIcon name="check" className="cd-ico" />Duration: 12 months</li>
              <li><ScribbleIcon name="check" className="cd-ico" />Lifetime access after course completion</li>
              <li><ScribbleIcon name="check" className="cd-ico" />Access to all {topics.length} subjects</li>
            </ul>
          </div>
        </aside>
      </main>

      {isCompact && (
        <div className="cd-bar">
          <span className="cd-bar__t"><span>Subscribe</span><span><b>{coursePrice}</b> / month</span></span>
          <button type="button" onClick={onEnroll}>Subscribe</button>
        </div>
      )}
    </div>
  );
};

export default SubjectList;
