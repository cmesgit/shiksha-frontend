// The Career Counselling v3 board's guide reader — its CAREER GUIDANCE
// article view (the `isArticle` branch of its GUIDE screen), converted
// mechanically to JSX from the board's own template, with the board's
// view-model (`v.art` + procBlocks) ported beside it. Every one of the
// board's eleven guides is `format: "article"`, so this is the whole reader.
// Owner decision 2026-12-09: the board's guides replace the CMS ones —
// see boardGuides.js for which slugs reach this page.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CounsellingShell from "./CounsellingShell";
import { ICON_PATHS } from "./ccIconPaths";
import { GMETA, metaCard, mapSlug, guidePath } from "./boardGuides";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import useHeaderOffset from "./useHeaderOffset";

const ACT_KEY = "sc_actData";
const readAct = () => { try { return JSON.parse(localStorage.getItem(ACT_KEY)) || { done: {}, fields: {} }; } catch { return { done: {}, fields: {} }; } };

// The board's header scrolls away; ours is position:fixed. Every viewport
// offset the board measures from the top of the window (its scrollTo's 80px,
// its "current section" line at 140px) is measured here from the bottom of
// the site header instead, so the same gaps show below it.
const headerH = () => {
  const sp = document.querySelector(".skn-spacer");
  return sp ? Math.round(sp.getBoundingClientRect().height) : 0;
};

// The board's scrollTo(id): 80px above the section.
const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (el) { const top = el.getBoundingClientRect().top + window.scrollY - 80 - headerH(); window.scrollTo({ top, behavior: "smooth" }); }
};

export default function BoardGuidePage({ gd }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const [tocOpen, setTocOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState({});
  const [actData, setActData] = useState(readAct);
  const gSlug = gd.slug;
  const artRef = useRef(null);
  useHeaderOffset(artRef);

  // The board's componentDidMount scroll handler: reading-progress bar and
  // the table of contents' current section.
  useEffect(() => {
    const onScroll = () => {
      try {
        const body = document.querySelector(".art-body"); const bar = document.querySelector(".art-prog-bar");
        if (body && bar) {
          // Our header shrinks once scrolled; keep the bar on its live edge.
          const hd = document.querySelector(".skn-header");
          if (hd && bar.parentElement) bar.parentElement.style.top = Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) + "px";
          const r = body.getBoundingClientRect();
          const pct = Math.min(1, Math.max(0, (innerHeight * 0.35 - r.top) / Math.max(1, r.height - innerHeight * 0.5)));
          bar.style.width = (pct * 100).toFixed(1) + "%";
          let cur = null;
          const line = 140 + headerH();
          document.querySelectorAll(".art-sec").forEach((sec) => { if (sec.getBoundingClientRect().top < line) cur = sec.id; });
          document.querySelectorAll(".art-toc-l button[data-sec]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-sec") === cur));
        }
      } catch { /* the board swallows these too */ }
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    // The header shrinks with a transition AFTER the last scroll event, so
    // re-run when it finishes resizing too.
    const hd = document.querySelector(".skn-header");
    const ro = hd && "ResizeObserver" in window ? new ResizeObserver(onScroll) : null;
    if (ro) ro.observe(hd);
    if (hd) hd.addEventListener("transitionend", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (ro) ro.disconnect();
      if (hd) hd.removeEventListener("transitionend", onScroll);
    };
  }, [gSlug]);
  useEffect(() => { window.scrollTo(0, 0); setTocOpen(false); }, [gSlug]);

  const setActField = (key, value) => {
    const d = { ...actData, fields: { ...actData.fields, [key]: value } };
    setActData(d);
    try { localStorage.setItem(ACT_KEY, JSON.stringify(d)); } catch { /* storage full or blocked */ }
  };

  const art = useMemo(() => {
    const AF = actData.fields || {};
    // board procBlocks(blks, kp)
    const procBlocks = (blks, kp) => (blks || []).map((b, bi) => {
      const base = {
        isP: b.t === "p", text: b.text,
        isList: b.t === "list", items: b.items || [],
        isH: b.t === "h",
        isTip: b.t === "tip", title: b.title, body: b.body,
        isRef: b.t === "ref", url: b.url,
        isTable: b.t === "table", head: b.t === "table" ? b.rows[0] : [], rows: b.t === "table" ? b.rows.slice(1) : [],
        isChips: false, isTake: false, isCards: false, isSteps: false, isCompare: false, isFaq: false, isCheckW: false,
        hasTitle: false, gridCls: "sc-cards1", headA: "", headB: "",
      };
      if (b.t === "chips") return { ...base, isChips: true, items: b.items || [] };
      if (b.t === "take") return { ...base, isTake: true, text: b.text };
      if (b.t === "cards") return { ...base,
        isCards: true, title: b.title || "", hasTitle: !!b.title,
        gridCls: b.cols === 2 ? "sc-cards2" : "sc-cards1",
        items: (b.items || []).map((c) => ({ d: ICON_PATHS[c.icon] || ICON_PATHS.star, title: c.title, body: c.body, meta: c.meta || "", hasMeta: !!c.meta })),
      };
      if (b.t === "steps") return { ...base,
        isSteps: true, title: b.title || "", hasTitle: !!b.title,
        items: (b.items || []).map((it, i) => ({ n: i + 1, title: it.title, body: it.body || "" })),
      };
      if (b.t === "compare") return { ...base,
        isCompare: true, title: b.title || "", hasTitle: !!b.title,
        headA: (b.head || ["Instead of", "Try this"])[0], headB: (b.head || ["Instead of", "Try this"])[1],
        rows: (b.rows || []).map((r) => ({ a: r[0], b: r[1] })),
      };
      if (b.t === "faq") return { ...base, isFaq: true, items: (b.items || []).map((f, fi) => {
        const fk = (kp || "k") + "#" + bi + "#" + fi;
        const open = fk in faqOpen ? !!faqOpen[fk] : fi === 0;
        return { q: f.q, a: f.a, open, cls: "sc-faq-i" + (open ? " on" : ""), onToggle: () => setFaqOpen((m) => ({ ...m, [fk]: !open })) };
      }) };
      if (b.t === "check") return { ...base,
        isCheckW: true, title: b.title || "Interactive check",
        items: (b.items || []).map((it, i) => {
          const key = (kp || "k") + "#" + bi + "#" + i;
          if (it.type === "field") return { isBox: false, isField: true, label: it.label, value: AF[key] || "", onChange: (e) => setActField(key, e.target.value) };
          const on = !!AF[key];
          return { isBox: true, isField: false, label: it.label, cls: "sc-checkw-b" + (on ? " on" : ""), mark: on ? "✓" : "", onToggle: () => setActField(key, !on) };
        }),
      };
      return base;
    });

    const isAb = gd.region === "abroad";
    const secs = gd.chapters.map((c, i) => ({ id: "art-sec-" + i, n: i + 1, title: c.title, blocks: procBlocks((c.subs || []).reduce((a, sb) => a.concat(sb.blocks || []), []), gSlug + "#a" + i) }));
    const ORD = isAb ? ["abroad-basics", "abroad-country", "abroad-after-12", "abroad-after-ug", "abroad-apply", "abroad-cost", "abroad-visa"] : ["middle-school", "secondary-school", "class-11-12", "undergraduate"];
    const ci = ORD.indexOf(gSlug);
    const rel = ORD.map((sl, k) => ({ sl, d: k - ci })).filter((x) => x.d !== 0).sort((a, b) => (Math.abs(a.d) - Math.abs(b.d)) || (b.d - a.d)).slice(0, 2).map((x) => x.sl).concat(isAb ? ["class-11-12"] : ["abroad-basics"]);
    // The board's goReg(): pre-tick the region and open the profile wizard
    // (behind sign-in, as the board's requireAuth does).
    const goReg = (reg) => () => {
      const to = `/counselling/profile?location=${reg}`;
      if (isAuthenticated) navigate(to);
      else openAuth({ reason: "counselling", next: to });
    };
    return {
      title: gd.title, blurb: gd.blurb || "", audience: gd.audience, accent: gd.accent || "teal",
      updated: gd.updated || "November 2026", readMin: gd.readMin || 5, secCount: secs.length + " sections",
      highlights: gd.highlights || [], hasHighlights: !!(gd.highlights && gd.highlights.length),
      toc: secs.map((x) => ({ id: x.id, n: x.n, title: x.title, onClick: () => { setTocOpen(false); scrollToId(x.id); } })),
      tocCls: "art-toc-l" + (tocOpen ? " open" : ""), tocOpenStr: tocOpen ? "true" : "false", onToggleToc: () => setTocOpen((o) => !o),
      sections: secs,
      ctaTitle: isAb ? "Get your personalised study-abroad report" : "Get your personalised India career report",
      ctaBody: isAb ? "Answer a few questions to see courses, countries, tests and universities for careers that fit you." : "Answer a few questions to see careers that fit you, with entrance exams and top colleges in India.",
      ctaLabel: isAb ? "Get my abroad report →" : "Get my India report →",
      onCta: goReg(isAb ? "abroad" : "india"),
      related: rel.map((sl) => GMETA.find((g) => g.slug === sl)).filter(Boolean).map((g) => ({ ...metaCard(g), onOpen: () => navigate(guidePath(g.slug)) })),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gd, gSlug, tocOpen, faqOpen, actData, isAuthenticated]);

  const goMatchesFull = () => navigate("/counselling/counsellors");
  const meta = GMETA.find((x) => x.slug === mapSlug(gSlug));
  const crumb = [["Guides", "/counselling/guides"], [meta ? meta.audience : gd.audience]];

  return (
    <CounsellingShell crumb={crumb} board>
      <div className="art" ref={artRef}>
        <div className="art-prog" aria-hidden="true">
          <span className="art-prog-bar">
          </span>
        </div>
        <header className="art-head">
          <span className={`sc-badge ${art.accent}`}>
            <span className="sc-interp">{art.audience}</span>
          </span>
          <h1 className="art-h1">
            <span className="sc-interp">{art.title}</span>
          </h1>
          <p className="art-blurb">
            <span className="sc-interp">{art.blurb}</span>
          </p>
          <div className="art-meta">
            <span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2">
                </path>
                <circle cx="12" cy="7" r="4">
                </circle>
              </svg>
              Reviewed by the ShikshaCom counselling team
            </span>
            <span>
              {"Updated "}<span className="sc-interp">{art.updated}</span>
            </span>
            <span>
              <span className="sc-interp">{art.readMin}</span>{" min read"}
            </span>
            <span>
              <span className="sc-interp">{art.secCount}</span>
            </span>
          </div>
        </header>
        <div className="art-grid">
          <aside className="art-side">
            <nav className="art-toc" aria-label="Table of contents">
              <button type="button" className="art-toc-h" aria-expanded={art.tocOpenStr} onClick={art.onToggleToc}>
                <span>
                  Table of contents
                </span>
                <span className="art-toc-c">
                  <span className="sc-interp">{art.secCount}</span>
                </span>
              </button>
              <ol className={art.tocCls}>
                {(art.toc || []).map((t, tIdx) => (<React.Fragment key={tIdx}>
                  <li>
                    <button type="button" data-sec={t.id} onClick={t.onClick}>
                      <span className="n">
                        <span className="sc-interp">{t.n}</span>
                      </span>
                      <span>
                        <span className="sc-interp">{t.title}</span>
                      </span>
                    </button>
                  </li>
                </React.Fragment>))}
              </ol>
            </nav>
            <div className="art-sidecta">
              <b>
                <span className="sc-interp">{art.ctaTitle}</span>
              </b>
              <p>
                Free · takes about 2 minutes
              </p>
              <button type="button" className="sc-btn" onClick={art.onCta}>
                <span className="sc-interp">{art.ctaLabel}</span>
              </button>
            </div>
          </aside>
          <article className="art-body">
            {!!(art.hasHighlights) && (<>
              <div className="art-hl">
                <div className="art-hl-h">
                  Key highlights
                </div>
                <ul>
                  {(art.highlights || []).map((hl, hlIdx) => (<React.Fragment key={hlIdx}>
                    <li>
                      <span className="sc-interp">{hl}</span>
                    </li>
                  </React.Fragment>))}
                </ul>
              </div>
            </>)}
            {(art.sections || []).map((sec, secIdx) => (<React.Fragment key={secIdx}>
              <section className="art-sec" id={sec.id}>
                <h2 className="art-h2">
                  <span className="art-n">
                    <span className="sc-interp">{sec.n}</span>
                  </span>
                  <span className="art-t">
                    <span className="sc-interp">{sec.title}</span>
                  </span>
                </h2>
                <div className="sc-prose art-prose">
                  {(sec.blocks || []).map((bk, bkIdx) => (<React.Fragment key={bkIdx}>
                    {!!(bk.isP) && (<>
                      <p>
                        <span className="sc-interp">{bk.text}</span>
                      </p>
                    </>)}
                    {!!(bk.isH) && (<>
                      <h4 className="sc-subhead">
                        <span className="sc-interp">{bk.text}</span>
                      </h4>
                    </>)}
                    {!!(bk.isList) && (<>
                      <ul>
                        {(bk.items || []).map((it, itIdx) => (<React.Fragment key={itIdx}>
                          <li>
                            <span className="sc-interp">{it}</span>
                          </li>
                        </React.Fragment>))}
                      </ul>
                    </>)}
                    {!!(bk.isTip) && (<>
                      <div className="sc-tip">
                        <div>
                          <b>
                            <span className="sc-interp">{bk.title}</span>
                          </b>
                          <div>
                            <span className="sc-interp">{bk.body}</span>
                          </div>
                        </div>
                      </div>
                    </>)}
                    {!!(bk.isRef) && (<>
                      <p className="sc-refs">
                        <a href={bk.url} target="_blank" rel="noreferrer">
                          <span className="sc-interp">{bk.url}</span>
                        </a>
                      </p>
                    </>)}
                    {!!(bk.isChips) && (<>
                      <div className="sc-chiprow">
                        {(bk.items || []).map((ch, chIdx) => (<React.Fragment key={chIdx}>
                          <span className="sc-chip">
                            <span className="sc-interp">{ch}</span>
                          </span>
                        </React.Fragment>))}
                      </div>
                    </>)}
                    {!!(bk.isTake) && (<>
                      <div className="sc-take">
                        <svg className="sc-take-i" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2">
                          </polygon>
                        </svg>
                        <div>
                          <span className="sc-take-k">
                            Takeaway
                          </span>
                          <span className="sc-interp">{bk.text}</span>
                        </div>
                      </div>
                    </>)}
                    {!!(bk.isCards) && (<>
                      {!!(bk.hasTitle) && (<>
                        <div className="sc-blockh">
                          <span className="sc-interp">{bk.title}</span>
                        </div>
                      </>)}
                      <div className={bk.gridCls}>
                        {(bk.items || []).map((mc, mcIdx) => (<React.Fragment key={mcIdx}>
                          <div className="sc-mcard">
                            <span className="sc-mcard-i">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                <path d={mc.d}>
                                </path>
                              </svg>
                            </span>
                            <div className="sc-mcard-b">
                              <span className="sc-mcard-t">
                                <span className="sc-interp">{mc.title}</span>
                              </span>
                              <span className="sc-mcard-x">
                                <span className="sc-interp">{mc.body}</span>
                              </span>
                              {!!(mc.hasMeta) && (<>
                                <span className="sc-mcard-m">
                                  <span className="sc-interp">{mc.meta}</span>
                                </span>
                              </>)}
                            </div>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </>)}
                    {!!(bk.isSteps) && (<>
                      {!!(bk.hasTitle) && (<>
                        <div className="sc-blockh">
                          <span className="sc-interp">{bk.title}</span>
                        </div>
                      </>)}
                      <ol className="sc-steps">
                        {(bk.items || []).map((st, stIdx) => (<React.Fragment key={stIdx}>
                          <li className="sc-step">
                            <span className="sc-step-n">
                              <span className="sc-interp">{st.n}</span>
                            </span>
                            <div className="sc-step-b">
                              <span className="sc-step-t">
                                <span className="sc-interp">{st.title}</span>
                              </span>
                              <span className="sc-step-x">
                                <span className="sc-interp">{st.body}</span>
                              </span>
                            </div>
                          </li>
                        </React.Fragment>))}
                      </ol>
                    </>)}
                    {!!(bk.isCompare) && (<>
                      {!!(bk.hasTitle) && (<>
                        <div className="sc-blockh">
                          <span className="sc-interp">{bk.title}</span>
                        </div>
                      </>)}
                      <div className="sc-cmp">
                        <div className="sc-cmp-h">
                          <span className="bad">
                            <span className="sc-interp">{bk.headA}</span>
                          </span>
                          <span className="good">
                            <span className="sc-interp">{bk.headB}</span>
                          </span>
                        </div>
                        {(bk.rows || []).map((cr, crIdx) => (<React.Fragment key={crIdx}>
                          <div className="sc-cmp-r">
                            <span className="sc-cmp-a">
                              <span className="sc-interp">{cr.a}</span>
                            </span>
                            <span className="sc-cmp-ar">
                              →
                            </span>
                            <span className="sc-cmp-g">
                              <span className="sc-interp">{cr.b}</span>
                            </span>
                          </div>
                        </React.Fragment>))}
                      </div>
                    </>)}
                    {!!(bk.isFaq) && (<>
                      <div className="sc-faq">
                        {(bk.items || []).map((fq, fqIdx) => (<React.Fragment key={fqIdx}>
                          <div className={fq.cls}>
                            <button className="sc-faq-q" onClick={fq.onToggle}>
                              <span>
                                <span className="sc-interp">{fq.q}</span>
                              </span>
                              <span className="sc-faq-x">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="6 9 12 15 18 9">
                                  </polyline>
                                </svg>
                              </span>
                            </button>
                            {!!(fq.open) && (<>
                              <span className="sc-faq-a">
                                <span className="sc-interp">{fq.a}</span>
                              </span>
                            </>)}
                          </div>
                        </React.Fragment>))}
                      </div>
                    </>)}
                    {!!(bk.isCheckW) && (<>
                      <div className="sc-checkw">
                        <div className="sc-checkw-h">
                          <span className="sc-interp">{bk.title}</span>
                        </div>
                        {(bk.items || []).map((ci, ciIdx) => (<React.Fragment key={ciIdx}>
                          {!!(ci.isBox) && (<>
                            <button className={ci.cls} onClick={ci.onToggle}>
                              <span className="sc-checkw-bx">
                                <span className="sc-interp">{ci.mark}</span>
                              </span>
                              <span>
                                <span className="sc-interp">{ci.label}</span>
                              </span>
                            </button>
                          </>)}
                          {!!(ci.isField) && (<>
                            <label className="sc-checkw-f">
                              <span>
                                <span className="sc-interp">{ci.label}</span>
                              </span>
                              <input value={ci.value} onChange={ci.onChange} placeholder="Type your answer…" />
                            </label>
                          </>)}
                        </React.Fragment>))}
                      </div>
                    </>)}
                    {!!(bk.isTable) && (<>
                      <div className="sc-table-wrap">
                        <table className="sc-table">
                          <thead>
                            <tr>
                              {(bk.head || []).map((h, hIdx) => (<React.Fragment key={hIdx}>
                                <th>
                                  <span className="sc-interp">{h}</span>
                                </th>
                              </React.Fragment>))}
                            </tr>
                          </thead>
                          <tbody>
                            {(bk.rows || []).map((r, rIdx) => (<React.Fragment key={rIdx}>
                              <tr>
                                {(r || []).map((cell, cellIdx) => (<React.Fragment key={cellIdx}>
                                  <td>
                                    <span className="sc-interp">{cell}</span>
                                  </td>
                                </React.Fragment>))}
                              </tr>
                            </React.Fragment>))}
                          </tbody>
                        </table>
                      </div>
                    </>)}
                  </React.Fragment>))}
                </div>
              </section>
            </React.Fragment>))}
            <div className="art-endcta">
              <div>
                <b>
                  <span className="sc-interp">{art.ctaTitle}</span>
                </b>
                <p>
                  <span className="sc-interp">{art.ctaBody}</span>
                </p>
              </div>
              <div className="art-endcta-b">
                <button type="button" className="sc-btn" onClick={art.onCta}>
                  <span className="sc-interp">{art.ctaLabel}</span>
                </button>
                <button type="button" className="sc-btn ghost" onClick={goMatchesFull}>
                  Talk to a counsellor
                </button>
              </div>
            </div>
          </article>
        </div>
        <div className="art-related">
          <h2 className="art-rel-h">
            Related guides
          </h2>
          <div className="gc-grid3">
            {(art.related || []).map((g, gIdx) => (<React.Fragment key={gIdx}>
              <button type="button" className={g.gcCls} onClick={g.onOpen}>
                <span className="gc-cover">
                  <span className="gc-ic" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d={g.ip}>
                      </path>
                    </svg>
                  </span>
                  <span className="gc-cv">
                    <span className="gc-stage">
                      <span className="sc-interp">{g.stage}</span>
                    </span>
                    <span className="gc-for">
                      <span className="sc-interp">{g.kicker}</span>
                    </span>
                  </span>
                </span>
                <span className="gc-body">
                  <span className="gc-t">
                    <span className="sc-interp">{g.title}</span>
                  </span>
                  <span className="gc-d">
                    <span className="sc-interp">{g.blurb}</span>
                  </span>
                </span>
                <span className="gc-foot">
                  <span className="gc-meta">
                    <span className="sc-interp">{g.metaTopics}</span>
                  </span>
                  <span className="gc-btn">
                    Read
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </span>
                </span>
              </button>
            </React.Fragment>))}
          </div>
        </div>
      </div>
    </CounsellingShell>
  );
}
