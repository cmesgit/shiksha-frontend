import React, { useState, useEffect, useCallback } from "react";
import { Outlet, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ForumProvider, useForum } from "./ForumContext";
import HowItWorks from "./components/HowItWorks";
import ComposeModal from "./components/ComposeModal";
import { getTopics } from "../api/forum";
import Navbar from "../components/Navbar";
import TourHeaderButton from "../tour/TourHeaderButton";
import ScribbleIcon from "../components/icons/ScribbleIcon";
import PageBack from "../components/PageBack";
import { HeroDeco, HeroPhoto } from "../components/hero/HeroLook";
import heroPhoto from "../assets/hero/hero-forum.webp";
import "./forum.css";
import "./forum-refresh.css";

/* Pixel-perfect chrome ported from ShikshaCom Forum.html (fm2-* system):
   top marquee, brand header, site nav with dropdowns, page header (breadcrumb
   + title + search + bell), and the 216/1fr/272 three-column layout. Renders
   OUTSIDE the marketing <Page>, matching the standalone design. */

function PageHeader() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const { me, requireAuth } = useForum();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const isDash = pathname.startsWith("/forum/dashboard");

  // "Share a post" opens the form as a pop-up over the forum. It is a new
  // history entry (?compose=post), so the browser's back button closes it.
  const openPost = () => {
    if (requireAuth()) return;
    const next = new URLSearchParams(params);
    next.set("compose", "post");
    setParams(next, { state: { composeOpened: true } });
  };

  const submit = (e) => {
    e.preventDefault();
    const v = q.trim();
    if (v) navigate(`/forum/search?q=${encodeURIComponent(v)}`);
  };

  // The full hero (headline + calls to action) only on the forum home; every
  // other forum page gets the same look in a compact strip so the content
  // stays above the fold.
  const isHome = pathname === "/forum" || pathname === "/forum/";
  const openAsk = (mode) => { if (!requireAuth()) navigate(`/forum/ask${mode ? `?mode=${mode}` : ""}`); };

  return (
    <header className={`fh-hero has-photo${isHome ? "" : " compact"}`}>
      <HeroPhoto src={heroPhoto} />
      {/* Decorative shapes borrowed from the homepage hero (dots, dashed ring,
          gold squiggle). Purely visual. */}
      <HeroDeco />

      <div className="fh-wrap">
        <div className="fh-top">
          <nav className="fh-crumbs" aria-label="Breadcrumb">
            <PageBack inline />
            <button type="button" onClick={() => navigate("/")}>ShikshaCom</button>
            <span aria-hidden="true">/</span>
            {isDash ? (
              <>
                <button type="button" onClick={() => navigate("/forum")}>Forum</button>
                <span aria-hidden="true">/</span>
                <b>Dashboard</b>
              </>
            ) : (
              <b>Forum</b>
            )}
          </nav>
          {/* No notification bell here — the shared site navbar already carries
              the global notification bell; a second one would be redundant. */}
          <div className="fh-tools">
            {/* Always-visible way back to the forum from the dashboard (the
                sidebar Quick Links collapse on narrow screens). */}
            {isDash && (
              <button onClick={() => navigate("/forum")} className="fh-btn fh-btn-ghost fh-btn-sm">
                <ScribbleIcon name="arrow-left" size={15} />
                Back to Forum
              </button>
            )}
            {/* The avatar is the forum's discoverable entry point to the dashboard. */}
            {isAuthenticated && (
              <button
                onClick={() => navigate("/forum/dashboard")}
                aria-label="My dashboard"
                title="My dashboard"
                className="fm2-hd-dash"
                style={{ background: isDash ? "var(--sk-green-dark)" : (me?.color || "var(--sk-green-dark)") }}
              >
                {me?.initials || "YO"}
              </button>
            )}
            <TourHeaderButton pathname={pathname} />
          </div>
        </div>

        <div className="fh-body">
          <span className="fh-badge"><i />{isDash ? "Your forum activity" : "Discussion Forum"}</span>
          {isDash ? (
            <h1 className="fh-title"><span className="fh-lead">My dashboard</span></h1>
          ) : isHome ? (
            <h1 className="fh-title">
              <span className="fh-lead">Ask anything,</span>
              <span className="fh-punch">learn together.</span>
            </h1>
          ) : (
            <h1 className="fh-title"><span className="fh-lead">Discussion Forum</span></h1>
          )}
          <p className="fh-sub">
            {isDash
              ? "Your activity, notifications, and saved discussions."
              : "Ask questions, share what you know, and discuss any topic with learners and educators."}
          </p>

          {!isDash && (
            <form onSubmit={submit} className="fh-search" role="search">
              <ScribbleIcon name="search" size={17} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search discussions, topics, people…" aria-label="Search the forum" />
              <button type="submit">Search</button>
            </form>
          )}

          {isHome && (
            <div className="fh-cta-row">
              <button onClick={() => openAsk("question")} className="fh-btn fh-btn-primary" data-tour="forum-intro.ask">
                Ask a question
                <ScribbleIcon name="arrow-right" size={17} />
              </button>
              <button onClick={openPost} className="fh-btn fh-btn-ghost">
                Share a post
              </button>
              <button onClick={() => { if (!requireAuth()) navigate("/forum/answer-queue"); }} className="fh-link" data-tour="forum-intro.answer">
                <ScribbleIcon name="edit" size={15} />
                Answer questions
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const RULES = [
  "Be respectful — critique ideas, not people.",
  "Search before asking to avoid duplicates.",
  "Give context so others can help you.",
  "Mark a helpful answer as accepted.",
  "No spam, self-promotion, or misinformation.",
];

function LeftSidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, hasPermission, hasRole } = useAuth();
  const { requireAuth } = useForum();
  // Forum moderation entry lives here (in the forum), not in the top site
  // navbar — same gating the navbar used.
  const canModForum = isAuthenticated && (hasPermission?.("forum.moderate") || hasRole?.("ADMIN") || hasRole?.("MODERATOR"));
  const [params, setParams] = useSearchParams();
  const [topicOpen, setTopicOpen] = useState(false);
  const [topics, setTopics] = useState([]);
  const activeTopic = params.get("topic") || "";

  useEffect(() => {
    getTopics().then((d) => setTopics(d?.topics || d || [])).catch(() => {});
  }, []);

  // Every row carries an icon, the way the site's own Resources menu does —
  // a column of bare words read as a list of links rather than as navigation.
  const browse = [
    { label: "Forum Home", icon: "home", to: "/forum", active: pathname === "/forum", tour: "home" },
    { label: "Categories", icon: "books", to: "/forum/categories", active: pathname.startsWith("/forum/categ"), tour: "categories" },
    { label: "Spaces", icon: "users", to: "/forum/spaces", active: pathname.startsWith("/forum/space"), tour: "spaces" },
  ];
  const mine = [
    { label: "Saved", icon: "bookmark", to: "/forum/saved", active: pathname.startsWith("/forum/saved"), guard: true },
    { label: "Following", icon: "heart", to: "/forum/profile?tab=following", active: pathname.startsWith("/forum/profile") && params.get("tab") === "following", guard: true },
    { label: "Answer Queue", icon: "edit", to: "/forum/answer-queue", active: pathname.startsWith("/forum/answer-queue"), guard: true },
    { label: "Dashboard", icon: "dashboard", to: "/forum/dashboard", active: pathname.startsWith("/forum/dashboard") },
  ];

  const go = (item) => {
    if (item.guard && requireAuth()) return;
    navigate(item.to);
  };
  const row = (item) => (
    <button
      key={item.to}
      onClick={() => go(item)}
      className={`fm2-navitem${item.active ? " active" : ""}`}
      aria-current={item.active ? "page" : undefined}
      {...(item.tour ? { "data-tour": `forum-nav.${item.tour}` } : {})}
    >
      <ScribbleIcon name={item.icon} size={15} aria-hidden="true" />
      {item.label}
    </button>
  );

  const selectTopic = (t) => {
    const next = new URLSearchParams(params);
    if (t) next.set("topic", t); else next.delete("topic");
    setParams(next);
    setTopicOpen(false);
    if (pathname !== "/forum") navigate(`/forum?${next.toString()}`);
  };

  return (
    <nav className="fm2-sidebar" aria-label="Forum">
      <div className="fm2-card fm2-navcard fm2-navcard--nav">
        <div className="fm2-section-hd">Browse</div>
        <div className="fm2-navgroup">{browse.map(row)}</div>

        {isAuthenticated && (
          <>
            <div className="fm2-section-hd fm2-section-hd--next">Your activity</div>
            <div className="fm2-navgroup">{mine.map(row)}</div>
          </>
        )}

        {canModForum && (
          <div className="fm2-navgroup fm2-navgroup--top">
            <button onClick={() => navigate("/moderator")} className="fm2-navitem fm2-navitem-mod" title="Forum Moderation">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              Moderator Panel
            </button>
          </div>
        )}
      </div>

      <div className="fm2-card fm2-navcard fm2-navcard--topics">
        <button className="fm2-topic-toggle" onClick={() => setTopicOpen((o) => !o)} aria-expanded={topicOpen}>
          <span className="fm2-section-hd fm2-section-hd--inline">Filter by Topic</span>
          <span className={`fm2-topic-caret${topicOpen ? " open" : ""}`}>
            <ScribbleIcon name="chevron-down" size={13} />
          </span>
        </button>
        {topicOpen && (
          <div className="fm2-topic-list">
            {topics.map((t) => {
              const label = typeof t === "string" ? t : (t.label || t.name || t.topic);
              return <button key={label} onClick={() => selectTopic(label)} className={`fm2-navitem${activeTopic === label ? " active" : ""}`}>{label}</button>;
            })}
          </div>
        )}
        {activeTopic && (
          <div className="fm2-topic-active">
            <span>Filtering: <strong>#{activeTopic}</strong></span>
            <button onClick={() => selectTopic("")} aria-label={`Stop filtering by ${activeTopic}`}>✕</button>
          </div>
        )}
      </div>

      <div className="fm2-card fm2-navcard fm2-navcard--rules">
        <div className="fm2-section-hd">Community Guidelines</div>
        <ol className="fm2-rules">
          {RULES.map((r, i) => <li key={i}>{r}</li>)}
        </ol>
      </div>
    </nav>
  );
}

function Shell() {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  // The dashboard ships its own two-column layout (sidebar + content), so it
  // renders full-width instead of inside the standard 3-column forum grid.
  const isDash = pathname.startsWith("/forum/dashboard");

  // Pop-up "Share a post" form (see PageHeader.openPost). Signed-out
  // visitors never see it, even from a shared ?compose link.
  const compose = params.get("compose") === "post" && isAuthenticated ? "post" : null;
  const closeCompose = useCallback(() => {
    // Opened by our button: step back, exactly like the browser's back
    // button. Opened from a pasted link: just drop the parameter.
    if (state?.composeOpened) { navigate(-1); return; }
    const next = new URLSearchParams(params);
    next.delete("compose");
    setParams(next, { replace: true });
  }, [state, navigate, params, setParams]);

  return (
    <div className="fm2-shell">
      {/* Integrated site navigation (replaces the standalone fm2 top chrome) so
          the forum shares the frontend's real navbar + profile switcher. */}
      <Navbar />
      <PageHeader />
      <div className="fm2-wrap">
        {isDash ? (
          <Outlet />
        ) : (
          <div className="fm2-layout">
            <LeftSidebar />
            <main style={{ display: "flex", flexDirection: "column", gap: 13, minWidth: 0 }}>
              <Outlet />
            </main>
            <HowItWorks />
          </div>
        )}
      </div>
      {compose && <ComposeModal mode={compose} onClose={closeCompose} />}
    </div>
  );
}

export default function ForumLayout() {
  return (
    <ForumProvider>
      <Shell />
    </ForumProvider>
  );
}
