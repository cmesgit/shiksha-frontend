import { homeField, homeCollection } from "../../content/homeDisplay";
import { useEffect, useRef } from "react";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import t1 from "../../assets/home/resource-educators.webp";
import t2 from "../../assets/home/resource-collab.webp";
import t3 from "../../assets/home/resource-app.webp";
import t4 from "../../assets/home/resource-beyond.webp";
import skillDevThumb from "../../assets/home/resource-skilldev.svg";

/* design_handoff_homepage_v5 §3.8 — a straight restyle of the section's
   layout (background wash, header row, five-card thumbnail row), new code
   throughout, so --sk-* rather than this section's old --coral/--ink
   tokens. The old horizontal scroll-rail (prev/next nav, gradient icon
   tiles, decorative ghost circles) is gone with it — five items fit one
   row at the page's content width, so there's nothing left to scroll. */
const css = `.res-sec{background:var(--sk-paper);padding:56px 0}
.res-wrap{max-width:1440px;margin:0 auto;padding:0 24px}
.res-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px}
.res-head h2{margin:0;font-family:var(--sk-font);font-size:22px;font-weight:600;color:var(--sk-green-deep)}
.res-head span{font-family:var(--sk-font);font-size:13.5px;color:var(--sk-body)}
.res-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:22px}
.res-item{flex:1 1 200px;min-width:0;display:flex;align-items:center;gap:14px;padding:16px 14px;
  background:#fff;border:1px solid var(--sk-line-2);border-radius:14px;color:var(--sk-ink);
  text-decoration:none;transition:transform .2s,box-shadow .2s}
.res-item:hover{transform:translateY(-3px);box-shadow:var(--sk-sh)}
/* Live Collaboration is a free, no-signup feature worth more weight than its
   siblings here — wider card, bigger thumb/title, same family otherwise so
   it still reads as one of the five, just the one that stands out. */
.res-item--feature{flex:1.8 1 340px;padding:20px 18px}
.res-item--feature .res-thumb{width:92px;height:92px;border-radius:14px}
.res-item--feature .res-title{font-size:16.5px}
.res-thumb{flex:none;width:64px;height:64px;border-radius:10px;object-fit:cover;background:var(--sk-mint)}
.res-copy{display:flex;flex-direction:column;gap:3px;min-width:0}
.res-kicker{font-family:var(--sk-font);font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.res-kicker.gold{color:var(--sk-gold-deep)}
.res-kicker.green{color:var(--sk-green-dark)}
.res-title{font-family:var(--sk-font);font-size:15px;line-height:1.3;font-weight:600;color:var(--sk-ink)}
.res-link{font-family:var(--sk-font);font-size:13px;font-weight:600;color:var(--sk-green-dark)}
@media (max-width:620px){
  .res-sec{padding:40px 0}
}`;

// Position-indexed thumbnails: the handoff's own assets (t1-t4.jpg,
// skilldev-thumb.svg), used until a CMS row uploads its own `img` through
// the media library — same "static default, CMS can replace" pattern as
// every other home section's artwork.
const THUMBS = [t1, t2, t3, t4, skillDevThumb];

// "If Resources items are CMS rows, add these as rows... rather than
// hard-coding" — they already are (this section has always been
// CMS-driven via HomeListItem), so this is the fallback shown until the
// CMS has its own rows, kept in sync with _homepage_seed_data.py's
// `resources` rows. `subtitle` carries the small kicker label the old
// design had no equivalent for; `tint` picks its colour (gold-deep vs
// green-dark, per the handoff's own table).
const DEFAULT_ITEMS = [
  { subtitle: "For Educators", title: "Teach live or record your own courses", cta_label: "Become a teacher", cta_href: "/become-faculty", tint: "gold" },
  { subtitle: "Live Collaboration", title: "Join or host a free session, no sign-up", cta_label: "Join Session", cta_href: "/live", tint: "green" },
  // /download-app, not a raw store link — DownloadAppHome's own real
  // cta_primary_href default (homeDefaults.json), so this points at the
  // exact same working route rather than a second, parallel one.
  { subtitle: "Mobile App", title: "Take ShikshaCom with you", cta_label: "Download for Android", cta_href: "/download-app", tint: "green" },
  { subtitle: "Beyond the Classroom", title: "Forum, counselling and opportunities", cta_label: "Visit forum", cta_href: "/forum", tint: "gold" },
  { subtitle: "Skill Dev", title: "Learn a skill from an expert near you", cta_label: "Find a teacher", cta_href: "/skill/browse", tint: "green" },
  // Was on the old pre-v5 homepage's resources row and got dropped when this
  // row was rebuilt (§3.8) — it's a real, populated feature, not stale copy,
  // so it belongs back here. cta_label deliberately isn't "Explore Library"
  // again (the title already says that) — every other card here uses a
  // distinct action verb, which the old version didn't for this one card.
  { subtitle: "Explore Library", title: "Access notes, study materials, eBooks and papers", cta_label: "Browse library", cta_href: "/explore", tint: "gold" },
];

export default function Resources() {
  const rootRef = useRef(null);
  const { block, items } = useHomeContent("resources");

  const heading = homeField("resources", block, "heading");
  const subhead = homeField("resources", block, "subhead");
  const cards = homeCollection(block, "items", items, DEFAULT_ITEMS);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      root.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
      return undefined;
    }

    // Same "don't unobserve, re-run on real content" shape this section's
    // reveal-on-scroll effect has needed every time before (see git history
    // on this file) — the CMS fetch swaps array-index keys for row ids and
    // mounts new nodes with no `.in`.
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("in");
      });
    }, { threshold: 0.12 });
    root.querySelectorAll(".rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [block, items]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="res-sec" id="resources" ref={rootRef}>
        <div className="res-wrap">
          <div className="res-head rv">
            <h2>{heading}</h2>
            {subhead && <span>{subhead}</span>}
          </div>
          <div className="res-row">
            {cards.map((c, i) => {
              const thumb = c.img || THUMBS[i % THUMBS.length];
              const kickerClass = c.tint === "gold" ? "gold" : "green";
              const isFeature = c.subtitle === "Live Collaboration";
              return (
                <CtaLink
                  className={`res-item rv${isFeature ? " res-item--feature" : ""}`}
                  to={c.cta_href || "#"}
                  key={c.id ?? i}
                >
                  <img className="res-thumb" src={thumb} alt="" loading="lazy" decoding="async" />
                  <span className="res-copy">
                    {c.subtitle && <span className={`res-kicker ${kickerClass}`}>{c.subtitle}</span>}
                    <span className="res-title">{c.title}</span>
                    <span className="res-link">{c.cta_label} →</span>
                  </span>
                </CtaLink>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
