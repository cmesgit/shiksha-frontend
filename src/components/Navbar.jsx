/**
 * Navbar.jsx — redesigned site navigation.
 *
 * React port of the approved "ShikshaCom — Navigation UX/UI" prototype:
 * a fixed, blur-white header with a centred pill nav (Courses ·
 * Resources · About) that opens full-width mega menus, a Ctrl/⌘+K
 * search, auth-aware actions on the right, and a slide-in drawer with
 * accordions on mobile.
 *
 * Every destination maps to a real route in this app. Menu data lives
 * in NAV_MENUS below — edit there to add/remove links.
 * Styles: css/SiteNav.css (all classes prefixed `skn-`).
 */
import { useState, useRef, useEffect, useCallback, useMemo, memo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import ScribbleIcon from "./icons/ScribbleIcon";

import { useAuth } from "../contexts/AuthContext";
import { APP_URL, TEACHER_URL, TEACHER_DASHBOARD_URL } from "../config/urls";
import ProfileSwitcher from "../shared/ProfileSwitcher";
import { safeReturnPath } from "../auth/returnTo";
import NotificationBell from "./NotificationBell";
import { getAnnouncements } from "../api/contentApi";
import { getPublicConfig } from "../api/publicConfig";
import { getPublicNavMenu } from "../api/coursesApi";

/* Both of these are fetched on mount, and Navbar is NOT hoisted into a single
   layout — ForumLayout, SkillBrowsePage, the three Live pages and both
   moderator panels each render their own. Entering any of those routes
   remounted the navbar and refired both requests, for payloads that are
   identical for every visitor and already server-cached.

   Cached as the in-flight PROMISE, not the result, so concurrent mounts share
   one request instead of racing. Module scope means the cache dies with the
   tab, which is the right lifetime: the nav menu changes when an admin edits
   the catalog, and a reload is how you'd see that anyway. */
let navMenuPromise = null;
let announcementsPromise = null;

function fetchNavMenuOnce() {
  if (!navMenuPromise) {
    navMenuPromise = getPublicNavMenu().catch((err) => {
      navMenuPromise = null; // let a later mount retry a failed fetch
      throw err;
    });
  }
  return navMenuPromise;
}

function fetchAnnouncementsOnce() {
  if (!announcementsPromise) {
    announcementsPromise = getAnnouncements().catch((err) => {
      announcementsPromise = null;
      throw err;
    });
  }
  return announcementsPromise;
}
import "../css/theme.css";
import "../css/SiteNav.css";

/* Where "back" goes when the visitor landed directly on a page (no in-site
   history). Keyed on the first path segment; anything not listed goes up one
   segment. `/skill` is not a page, so its section goes home. */
const BACK_PARENT = { experts: "/skill/browse", skill: "/" };
import {
  IcSearch,
  IcMenu,
  IcX,
  IcChevronDown,
  IcArrowRight,
  IcExternal,
  IcBook,
  IcTarget,
  IcBriefcase,
  IcFileText,
  IcGlobe,
  IcForum,
  IcLibrary,
  IcHelp,
  IcInfo,
  IcMail,
  IcChat,
  IcPhone,
} from "./home/HomeIcons";

/* ────────────────────────── MENU DATA ────────────────────────── */

const CBSE_STATE = { selectedBoardGroup: "central", selectedBoard: "cbse" };
const MBSE_STATE = { selectedBoardGroup: "state", selectedBoard: "mbse" };

// Static first-paint fallback — also the shape the live nav-menu API merges
// into (see mergeLiveNavMenu below). "Skill & Career" has no course-catalog
// backing, so it never changes.
const STATIC_COURSES_MENU = [
  {
    title: "School Education",
    icon: IcBook,
    tabs: [
      {
        // `id` is the stored board_type lowercased and is the deep-link wire
        // value (CBSE_STATE below, and `?group=`) — it must stay "central".
        // The label/heading match what mergeLiveNavMenu swaps in from the API
        // ("National Boards"), so the first paint no longer renames itself
        // the moment the live menu arrives.
        id: "central",
        label: "National Boards",
        heading: "National Board Courses",
        links: [
          { label: "Class 8", to: "/courses", state: CBSE_STATE },
          { label: "Class 9", to: "/courses", state: CBSE_STATE },
          { label: "Class 10", to: "/courses", state: CBSE_STATE },
          { label: "Class 11 · Science", to: "/courses", state: CBSE_STATE },
          { label: "Class 11 · Commerce", to: "/courses", state: CBSE_STATE },
          { label: "Class 12", to: "/courses", state: CBSE_STATE },
        ],
      },
      {
        id: "state",
        label: "State Boards",
        heading: "State Boards",
        links: [
          { label: "MBSE Mizoram", to: "/courses", state: MBSE_STATE },
          { label: "BSEAP Andhra Pradesh", soon: true },
          { label: "ASSEB Assam", soon: true },
          { label: "BSEB Bihar", soon: true },
        ],
        viewAll: { label: "View all boards", to: "/courses" },
      },
    ],
  },
  {
    title: "Competitive Exams",
    icon: IcTarget,
    sections: [
      // The "Prepare" section (General Studies + Current Affairs) was removed
      // from this menu. Current Affairs still has its own entry under
      // Resources, which is where a reader looks for it; listing it twice made
      // the Competitive Exams menu look like it owned the page. General Studies
      // is no longer linked from anywhere — the route and component are left in
      // place, so existing links and bookmarks still resolve.
      {
        heading: "Exam tracks",
        links: [
          { label: "UPSC · Civil Services", soon: true },
          { label: "SSC · Banking", soon: true },
          { label: "Defence (NDA · CDS)", soon: true },
          { label: "State PSC", soon: true },
        ],
      },
    ],
  },
  {
    title: "Skill & Career",
    icon: IcBriefcase,
    sections: [
      {
        heading: "Skill Development",
        links: [
          { label: "Browse Skill Experts", to: "/skill/browse" },
          // Both of these pointed at bare /skill/browse with no category
          // filter, so all three rows landed on the identical unfiltered
          // list — the two specialisms promised a cut of the directory that
          // did not exist. `/skill/categories/` is what actually drives the
          // browse filters; until it carries these two, say so plainly
          // rather than sending people to a page that ignores the choice.
          { label: "Industrial Skills", soon: true },
          { label: "Specialized Skills", soon: true },
        ],
      },
      {
        heading: "Career Guidance",
        links: [
          { label: "Career Counselling", to: "/counselling" },
          { label: "Admission in India", to: "/admission/india" },
          // No source guide exists yet for study-abroad admissions —
          // point this at a real page once one is written, not at a
          // domestic guide that doesn't answer the question.
          { label: "Admission Abroad", soon: true },
        ],
      },
    ],
  },
];

// Merges the live /courses/public/nav-menu/ categories into the static menu
// shape. Two modes, and the API says which via `curated`:
//
//   curated: false — the column is DERIVED from the catalogue, as it always
//     has been. Only the parts the API covers are replaced: the school tabs
//     wholesale, and the "Exam tracks" section's links.
//   curated: true — an admin chose these links in the CMS (Courses menu).
//     The column is replaced outright, headings and all.
//
// Returns the static menu unchanged if the API has nothing usable yet, which
// is also what "Skill & Career" gets until somebody curates it — it has no
// catalogue backing, so the API returns nothing for it at all.
// "Admission Abroad" is gated on the public `admission_abroad_enabled` flag,
// the same switch that gates the route itself. Before this it was hardcoded
// `soon: true` because no page existed; now one does, and leaving the nav
// hardcoded meant an admin could turn the directory on and still have the
// only menu entry pointing at it say "Coming Soon" — the page would be live
// and unreachable by anyone who did not already know the URL.
// Categories hold their link groups under EITHER `tabs` (School Education)
// or `sections` (Skill & Career, which is where Career Guidance lives), so
// both are walked. Keying on only one of them is a silent no-op: the map
// runs, matches nothing, and the menu renders unchanged — which is exactly
// how this first shipped.
function applyAbroadFlag(menu, enabled) {
  if (!enabled) return menu;
  const relink = (l) =>
    l.label === "Admission Abroad"
      ? { label: l.label, to: "/admission/abroad" } // drops `soon`
      : l;
  const walk = (groups) =>
    (groups || []).map((g) => ({ ...g, links: (g.links || []).map(relink) }));
  return menu.map((cat) => ({
    ...cat,
    ...(cat.tabs ? { tabs: walk(cat.tabs) } : null),
    ...(cat.sections ? { sections: walk(cat.sections) } : null),
  }));
}

function mergeLiveNavMenu(categories) {
  if (!categories.length) return STATIC_COURSES_MENU;
  const byKey = {
    "School Education": categories.find((c) => c.key === "school"),
    "Competitive Exams": categories.find((c) => c.key === "competitive"),
    "Skill & Career": categories.find((c) => c.key === "skill"),
  };

  return STATIC_COURSES_MENU.map((cat) => {
    const live = byKey[cat.title];
    if (!live) return cat;

    // A CURATED column was chosen link by link in the CMS and owns its own
    // headings, so it replaces this column outright — including dropping
    // sections the static menu has. Folding it into the static headings
    // (what the derived path below does) would silently show only the
    // first curated section.
    if (live.curated) {
      if (cat.tabs && live.tabs?.length) return { ...cat, tabs: live.tabs };
      if (live.sections?.length) return { ...cat, sections: live.sections };
      return cat;
    }

    if (cat.title === "School Education" && live.tabs?.length) {
      return { ...cat, tabs: live.tabs };
    }
    // Derived competitive is one unnamed section; it fills the static
    // "Exam tracks" heading rather than renaming it. Renaming that heading
    // in STATIC_COURSES_MENU would silently empty the menu.
    if (cat.title === "Competitive Exams" && live.sections?.[0]?.links?.length) {
      return {
        ...cat,
        sections: cat.sections.map((sec) =>
          sec.heading === "Exam tracks"
            ? { ...sec, links: live.sections[0].links }
            : sec
        ),
      };
    }
    return cat;
  });
}

const RESOURCES_MENU = [
  { title: "Blogs", icon: IcFileText, to: "/blogs", desc: "Chapter-wise study articles." },
  { title: "Current Affairs", icon: IcGlobe, to: "/current-affairs", desc: "Daily and monthly updates." },
  { title: "Forum", icon: IcForum, to: "/forum", desc: "Ask and answer with peers." },
  { title: "Explore Library", icon: IcLibrary, to: "/explore", desc: "Notes, documents & papers." },
  // Research Hub is gone, not flagged `soon` — the page it pointed at was
  // entirely hardcoded sample data with no API behind it, so there was
  // nothing to launch. `/upcoming` below is different: it is a real page.
  // Quizzes only. The public hub has NO mock-test machinery — no sections, no
  // negative marking, no per-question marks — and the backend's mock support
  // is reachable only inside the academy. Naming it "Mock Test" out here
  // promised something this page does not do.
  { title: "Quizzes", icon: IcHelp, to: "/quiz", desc: "Free practice quizzes with instant explanations." },
  // Was `soon: true`, which MenuLink renders as an inert <span> — while the
  // footer and the homepage "Placement & Opportunities" card both linked to
  // /upcoming. Three entry points with the same name, two behaviours. That
  // page now leads with a Placements card, so this one links there too.
  { title: "Placements", icon: IcBriefcase, to: "/upcoming", desc: "Career & placement support." },
  { title: "Download App", icon: IcPhone, to: "/download-app", desc: "Get ShikshaCom on your Android phone." },
];

// "Vision & Mission" and "Why ShikshaCom" used to sit between About Us and
// Contact, deep-linking to /about#vision and /about#why-shiksha. The About
// page redesign renamed every section id (ap-vision, ap-mission, ap-value,
// ap-why), and an unmatched fragment is not an error — both entries silently
// dropped the visitor at the top of /about instead of the section they named.
//
// Removed rather than repointed: the redesigned page reads as one continuous
// narrative, so "About Us" already lands on all of it, and three menu rows for
// one page was the old multi-page structure showing through.
const ABOUT_MENU = [
  { title: "About Us", icon: IcInfo, to: "/about", desc: "Who we are and our vision." },
  { title: "Contact", icon: IcMail, to: "/contact", desc: "Get in touch with us." },
  { title: "FAQ", icon: IcChat, to: "/faq", desc: "Answers to common questions." },
  { title: "Feedback", icon: IcForum, to: "/feedback", desc: "Tell us what to improve." },
];

const NAV_ITEMS = [
  { id: "courses", label: "Courses" },
  { id: "resources", label: "Resources" },
  { id: "about", label: "About" },
];

/* ────────────────────────── SMALL PARTS ────────────────────────── */

function MenuLink({ link, onGo, className = "" }) {
  // Two menu datasets with two different shapes feed this one component. The
  // course catalog rows carry `label`; RESOURCES_MENU and ABOUT_MENU carry
  // `title` (because the desktop mega-menu renders those through IconCard,
  // which reads item.title). Reading only `label` made every Resources and
  // About row in the MOBILE DRAWER render as <a><span></span></a> — six and
  // four blank, correctly-linked, invisible rows. Desktop was unaffected,
  // which is why it only ever looked broken on a phone.
  const label = link.label ?? link.title;

  if (link.soon) {
    return (
      <span className={`skn-mlink skn-soon ${className}`}>
        <span>{label}</span>
        <em>Coming Soon</em>
      </span>
    );
  }
  return (
    <Link
      className={`skn-mlink ${className}`}
      to={link.to}
      state={link.state}
      onClick={onGo}
    >
      <span>{label}</span>
    </Link>
  );
}

function IconCard({ item, onGo }) {
  const Icon = item.icon;
  const inner = (
    <>
      <span className="skn-card-ic">
        <Icon />
      </span>
      <span className="skn-card-tx">
        <b>{item.title}</b>
        <small>{item.desc}</small>
      </span>
    </>
  );

  // `soon` support, mirroring MenuLink (which the mobile drawer uses for these
  // same items). Without this branch a `soon: true` entry fell through to the
  // <Link> below with `to` undefined — and React Router resolves a missing
  // `to` to the CURRENT path, so the card stayed fully clickable and silently
  // reloaded the page instead of reading as unavailable. Desktop and mobile
  // now agree on what "coming soon" looks like for one menu entry.
  if (item.soon) {
    return (
      <span className="skn-card skn-card--soon">
        {inner}
        <em className="skn-card-soon">Coming Soon</em>
      </span>
    );
  }

  if (item.hash) {
    return (
      <HashLink smooth className="skn-card" to={item.to} onClick={onGo}>
        {inner}
      </HashLink>
    );
  }
  return (
    <Link className="skn-card" to={item.to} onClick={onGo}>
      {inner}
    </Link>
  );
}

/* ────────────────────────── MEGA PANELS ────────────────────────── */

/* A link list that starts short. The catalog decides how long these lists
   are (the live menu already sends 37 state-board links and 15 exam tracks),
   so showing them all made the panel a wall of rows with a scrollbar from the
   first moment. Now the first `limit` links show, with "See more (N)" below;
   expanded, the full list scrolls inside a capped box (`scroll`), and "Show
   less" folds it back. The phone drawer passes scroll={false}: it already
   scrolls as a whole, so the list just grows in place there. */
const LINK_LIMIT = 6;
function CollapsibleLinks({ links, viewAll, onGo, limit = LINK_LIMIT, scroll = true, wide = false, keyPrefix = "" }) {
  const [open, setOpen] = useState(false);
  const extra = links.length - limit;
  const shown = open || extra <= 0 ? links : links.slice(0, limit);
  return (
    <>
      <ul className={`${wide ? "skn-list--wide" : ""}${open && scroll ? " skn-list--open" : ""}`.trim() || undefined}>
        {shown.map((l, i) => (
          <li key={`${keyPrefix}${l.label ?? l.title}-${i}`}>
            <MenuLink link={l} onGo={onGo} />
          </li>
        ))}
        {viewAll && (open || extra <= 0) && (
          <li className="skn-viewall">
            <MenuLink link={viewAll} onGo={onGo} className="skn-strong" />
          </li>
        )}
      </ul>
      {extra > 0 && (
        <button type="button" className="skn-more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? "Show less" : `See more (${extra})`}
          <span className={`skn-more-chev${open ? " skn-up" : ""}`} aria-hidden="true">
            <ScribbleIcon name="chevron-down" size={14} />
          </span>
        </button>
      )}
    </>
  );
}

const CoursesMega = memo(function CoursesMega({ onGo, menu }) {
  const [schoolTabPick, setSchoolTab] = useState("central");

  return (
    <div className="skn-mega-grid skn-mega-courses">
      {menu.map((cat) => {
        const Icon = cat.icon;
        // The static menu's tabs are "central"/"state", but a CMS-curated
        // menu names them t0, t1, … — so the "central" default matched no tab
        // and the School Education column rendered its tabs with no list under
        // either. Fall back to the first tab whenever the pick isn't present.
        const schoolTab = cat.tabs?.some((t) => t.id === schoolTabPick)
          ? schoolTabPick
          : cat.tabs?.[0]?.id;
        return (
          <div className="skn-mcol" key={cat.title}>
            <div className="skn-mcol-head">
              <span className="skn-mcol-ic">
                <Icon />
              </span>
              <h3>{cat.title}</h3>
            </div>

            {cat.tabs ? (
              <>
                <div className="skn-seg" role="tablist" aria-label="Board type">
                  {cat.tabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={schoolTab === t.id}
                      className={schoolTab === t.id ? "skn-on" : ""}
                      onClick={() => setSchoolTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                {cat.tabs
                  .filter((t) => t.id === schoolTab)
                  .map((t) => (
                    /* This list grows with the catalog: the backend emits one
                       link per board PLUS one per class that board offers, so
                       two boards already means ~20 entries and the panel
                       measured 665px inside a 720px viewport. `skn-msec--wide`
                       flows a long list into two columns instead of one tall
                       one — nothing is hidden, it just stops growing downward.
                       See SiteNav.css for the scroll backstop beyond that. */
                    /* Keyed by tab, so switching tabs starts the list folded. */
                    <div className="skn-msec" key={t.id}>
                      <h4>{t.heading}</h4>
                      <CollapsibleLinks links={t.links} viewAll={t.viewAll} onGo={onGo} />
                    </div>
                  ))}
              </>
            ) : (
              cat.sections.map((sec) => (
                <div className="skn-msec" key={sec.heading}>
                  <h4>{sec.heading}</h4>
                  <CollapsibleLinks links={sec.links} onGo={onGo} />
                </div>
              ))
            )}
          </div>
        );
      })}
    </div>
  );
});

const CardsMega = memo(function CardsMega({ items, onGo, cols = 3 }) {
  return (
    <div className={`skn-mega-cards skn-cols-${cols}`}>
      {items.map((item) => (
        <IconCard item={item} onGo={onGo} key={item.title} />
      ))}
    </div>
  );
});

/* ────────────────────────── MOBILE DRAWER ────────────────────────── */

function DrawerAccordion({ title, children, open, onToggle }) {
  return (
    <div className={`skn-acc${open ? " skn-open" : ""}`}>
      <button type="button" className="skn-acc-head" aria-expanded={open} onClick={onToggle}>
        {title}
        <span className="skn-chev">
          <IcChevronDown />
        </span>
      </button>
      <div className="skn-acc-body">
        <div>{children}</div>
      </div>
    </div>
  );
}

/* ────────────────────────── NAVBAR ────────────────────────── */

/* Dismissal identity for one announcement. Includes updated_at so that
   editing a live announcement re-shows it to visitors who dismissed the
   previous wording — the row's id alone never changes, so an id-only key
   made every edit invisible to exactly the people who had seen it before. */
const announceKey = (a) => `${a.id}:${a.updated_at || ""}`;

const readDismissedAnnouncements = () => {
  try {
    const raw = JSON.parse(window.localStorage.getItem("sk-announce-dismissed") || "[]");
    // A legacy value here is a bare id string, not an array. Treating that
    // as "nothing dismissed" is the safe direction: at worst one strip
    // reappears once, versus an announcement staying permanently hidden.
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

const SIGNED_IN_HINT_KEY = "sk-was-signed-in";

const Navbar = () => {
  const { isAuthenticated, user, loading, isTeacherContext } = useAuth();
  // Auth bootstrap for a logged-out visitor is two round trips (/me/ 401,
  // then a refresh 401), and the account area used to render nothing until
  // both landed — Log in/Sign up popped in late on every page load. Most
  // visitors are logged out, so show the guest pair straight away unless this
  // browser was signed in last time (a non-sensitive hint, only ever used to
  // pick which placeholder to show; the real state still comes from /me/).
  const [wasSignedIn] = useState(() => {
    try {
      return window.localStorage.getItem(SIGNED_IN_HINT_KEY) === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (loading) return;
    try {
      if (isAuthenticated && user) window.localStorage.setItem(SIGNED_IN_HINT_KEY, "1");
      else window.localStorage.removeItem(SIGNED_IN_HINT_KEY);
    } catch {
      /* blocked storage: fall back to the guest pair while loading */
    }
  }, [loading, isAuthenticated, user]);
  const showAccountArea = !loading || !wasSignedIn;
  // Forum & Explore moderation entries now live inside their own surfaces
  // (forum left sidebar / Explore toolbar), each gated there with its own RBAC
  // permission — no longer in the global top navbar.
  const navigate = useNavigate();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState(null);
  const [lastMenu, setLastMenu] = useState(null); // keeps panel content during close animation
  const [drawerOpen, setDrawerOpen] = useState(false);
  // All three drawer accordions start CLOSED. Defaulting to "courses" opened
  // the full course mega-menu (every board, competitive exam and skill link)
  // the moment the drawer opened, which on a 375x812 phone pushed the
  // Resources head to y=919 and About to y=975 — both below the fold. Nothing
  // was broken, but you tapped the burger, saw no Resources row, and concluded
  // the button didn't work. Closed by default, all three heads are on screen
  // at once and one tap opens the one you want.
  const [openAcc, setOpenAcc] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const [isMac, setIsMac] = useState(false);
  // The forum (/forum/*) renders its own primary "Search discussions,
  // topics, people…" input directly under this navbar (see
  // ForumLayout.jsx's PageHeader), so a global course-search box fully
  // expanded right above it would read as two competing search boxes.
  // Everywhere else the full field is the normal, always-visible control —
  // now that "Skill Dev" is gone from this cluster it fits beside "Teach on
  // ShikshaCom" without needing to collapse to an icon first.
  const isForumRoute = location.pathname.startsWith("/forum");
  const [forumSearchOpen, setForumSearchOpen] = useState(false);
  useEffect(() => {
    if (!isForumRoute) setForumSearchOpen(false);
  }, [isForumRoute]);
  const [announcements, setAnnouncements] = useState([]);
  /* design_handoff_live_ticker Phase 3. Gates only the ticker EXTRAS on the
     strip (the second line). It deliberately does NOT gate the strip itself:
     the strip is a shipped feature with live content, and hiding it behind a
     flag that defaults off would be a regression dressed up as a rollout. */
  const [tickerEnabled, setTickerEnabled] = useState(false);
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState(readDismissedAnnouncements);
  const [coursesMenu, setCoursesMenu] = useState(STATIC_COURSES_MENU);
  const [abroadEnabled, setAbroadEnabled] = useState(false); // fail closed
  const navMenu = useMemo(
    () => applyAbroadFlag(coursesMenu, abroadEnabled),
    [coursesMenu, abroadEnabled],
  );

  const headerRef = useRef(null);
  const searchRef = useRef(null);
  const closeTimer = useRef(null);

  /* Courses mega-menu — CMS/catalog-driven boards + exam tracks, merged over
     the static fallback so the menu never renders empty while this loads. */
  useEffect(() => {
    let alive = true;
    fetchNavMenuOnce()
      .then((categories) => {
        if (alive) setCoursesMenu(mergeLiveNavMenu(categories));
      })
      .catch(() => {
        /* menu keeps the static fallback — same as before */
      });
    return () => {
      alive = false;
    };
  }, []);

  /* sitewide announcement strip — CMS-driven, hidden entirely if the
     API is unreachable or nothing is currently live.

     Shows the highest-priority announcement the visitor has NOT dismissed,
     not simply rows[0]. Two bugs came out of the old `const top = rows[0]`:
     an admin's second and third live announcements were silently
     undisplayable, and dismissing the top one hid the strip outright
     instead of revealing the next.

     The dismissal key is `<id>:<updated_at>`, not the bare id. Editing a
     live announcement reuses its id, so an id-only key kept the *new*
     wording hidden for everyone who had dismissed the old one. */
  useEffect(() => {
    let alive = true;
    fetchAnnouncementsOnce()
      .then((rows) => {
        if (alive && rows.length) setAnnouncements(rows);
      })
      .catch(() => {
        /* strip stays hidden — same as before */
      });
    return () => {
      alive = false;
    };
  }, []);

  /* Read through getPublicConfig, NOT apiClient: that instance's 401
     interceptor can bounce a logged-out visitor to /login. It keeps its own
     module-level cache, so the ~10 Navbar mount sites share one request. */
  useEffect(() => {
    let alive = true;
    getPublicConfig()
      .then((cfg) => {
        if (!alive) return;
        setTickerEnabled(!!cfg.live_ticker_enabled);
        setAbroadEnabled(!!cfg.admission_abroad_enabled);
      })
      .catch(() => { /* fail closed — extras stay off */ });
    return () => { alive = false; };
  }, []);

  const announcement =
    announcements.find((r) => !dismissedAnnouncements.includes(announceKey(r))) || null;

  const dismissAnnouncement = () => {
    if (!announcement) return;
    // Recomputing `announcement` from the updated list is what reveals the
    // next live announcement instead of hiding the strip entirely.
    const next = [...new Set([...dismissedAnnouncements, announceKey(announcement)])].slice(-40);
    setDismissedAnnouncements(next);
    try {
      window.localStorage.setItem("sk-announce-dismissed", JSON.stringify(next));
    } catch {
      /* ignore — worst case it reappears next visit */
    }
  };

  const announcementVisible = !!announcement;

  /* platform hint for the ⌘K / Ctrl K badge */
  useEffect(() => {
    // navigator.platform is deprecated; userAgentData is the replacement and
    // userAgent the fallback everywhere it isn't implemented yet.
    const plat = navigator.userAgentData?.platform || navigator.userAgent || "";
    setIsMac(/mac|iphone|ipad/i.test(plat));
  }, []);

  /* compact header after slight scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* close everything on route change */
  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
  }, [location.pathname, location.hash]);

  /* Esc closes · Ctrl/⌘+K opens (if collapsed on forum) and focuses search */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setDrawerOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isForumRoute && !forumSearchOpen) {
          setForumSearchOpen(true);
          // The input doesn't exist yet on the keystroke that opens it (the
          // collapsed state renders a bare button, not a form) — focus once
          // the expanded form has mounted instead.
          requestAnimationFrame(() => searchRef.current?.focus());
        } else {
          searchRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isForumRoute, forumSearchOpen]);

  /* click outside the header closes the mega menu */
  useEffect(() => {
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  /* lock body scroll while the drawer is open */
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
  };
  useEffect(() => cancelClose, []);

  useEffect(() => {
    if (openMenu) setLastMenu(openMenu);
  }, [openMenu]);

  const closeAll = useCallback(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
  }, []);

  /* Site-wide back button (left of the logo, on every page but home).
     Goes back in history only when the previous entry is inside this site:
     react-router keeps an `idx` in history.state, and idx 0 is the entry the
     visitor landed on. Checking `location.key !== "default"` instead would be
     fooled by any page that REPLACEs its URL (filters synced to ?query on
     /skill/browse) and send a direct visitor off the site. With nothing to go
     back to, it goes up a level. */
  const goBack = useCallback(() => {
    closeAll();
    const idx = window.history.state?.idx;
    if (typeof idx === "number" && idx > 0) { navigate(-1); return; }
    const parts = location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    const mapped = BACK_PARENT[parts[0]];
    if (mapped && mapped !== location.pathname) { navigate(mapped); return; }
    parts.pop();
    navigate(parts.length ? `/${parts.join("/")}` : "/");
  }, [closeAll, navigate, location.pathname]);

  const goSearch = () => {
    const q = query.trim();
    closeAll();
    if (location.pathname.startsWith("/blogs")) {
      navigate(q ? `/blogs?q=${encodeURIComponent(q)}` : "/blogs");
      return;
    }
    if (location.pathname.startsWith("/admission/india")) {
      navigate(q ? `/admission/india/all?q=${encodeURIComponent(q)}` : "/admission/india/all");
      return;
    }
    navigate("/courses", {
      state: { resetCourses: Date.now(), searchQuery: q },
    });
  };

  const handleDashboard = () => {
    if (!user) return;
    const roles = Array.isArray(user?.roles) ? user.roles : [];
    const normalized = roles.map((r) => String(r).toLowerCase());
    const single = String(user?.role || "").toLowerCase();
    const isTeacher = normalized.includes("teacher") || single === "teacher";

    if (isTeacher) {
      window.location.href = isTeacherContext ? TEACHER_DASHBOARD_URL : "/pick-profile";
    } else {
      window.location.href = APP_URL;
    }
  };

  const rememberCounsellingReturn = () => {
    const target = safeReturnPath(location.pathname + location.search);
    if (!target || !/^\/counselling(?:\/|$)/.test(location.pathname)) return;
    try { window.sessionStorage.setItem("post_auth_redirect", target); } catch { /* unavailable */ }
  };

  const megaFor = (id) =>
    id === "courses" ? (
      <CoursesMega onGo={closeAll} menu={navMenu} />
    ) : id === "resources" ? (
      <CardsMega items={RESOURCES_MENU} onGo={closeAll} cols={3} />
    ) : (
      <CardsMega items={ABOUT_MENU} onGo={closeAll} cols={3} />
    );

  return (
    <>
      {announcementVisible && (
        <div className={`skn-annbar skn-annbar-${announcement.level}`}>
          <div className="skn-annbar-inner">
            <span className="skn-annbar-msg">
              {announcement.message}
              {/* The strip is a fixed 40px with nowrap + ellipsis
                  (SiteNav.css:50,77-83), so a second line here CANNOT change
                  its height — which is why .skn-spacer's 118/112px and
                  .toast-container's top:140px need no adjustment. Deliberately
                  no image: the design's own 390px guidance is "the message,
                  the countdown line and a 44px dismiss target, nothing else",
                  and a thumbnail is the one thing that would resize the bar. */}
              {tickerEnabled && announcement.body ? (
                <span className="skn-annbar-body"> — {announcement.body}</span>
              ) : null}
            </span>
            {announcement.link_url &&
              (announcement.link_url.startsWith("/") ? (
                <Link to={announcement.link_url} className="skn-annbar-link">
                  {announcement.link_label || "Learn more"}
                </Link>
              ) : (
                <a
                  href={announcement.link_url}
                  className="skn-annbar-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  {announcement.link_label || "Learn more"}
                </a>
              ))}
            <button
              type="button"
              className="skn-annbar-x"
              aria-label="Dismiss announcement"
              onClick={dismissAnnouncement}
            >
              <IcX />
            </button>
          </div>
        </div>
      )}
      <header
        ref={headerRef}
        className={`skn-header${scrolled ? " skn-scrolled" : ""}${openMenu ? " skn-mega-open" : ""}${announcementVisible ? " skn-has-announce" : ""}`}
      >
        <div className="skn-bar">
          {location.pathname !== "/" && (
            <button type="button" className="skn-back" onClick={goBack} aria-label="Go back" title="Back">
              <ScribbleIcon name="arrow-left" size={18} />
            </button>
          )}
          {/* Brand */}
          <Link to="/" className="skn-brand" onClick={closeAll}>
            <span className="skn-logo">
              <img src="/Shiksha.png" alt="" />
            </span>
            <span className="skn-brand-tx">
              <b>ShikshaCom</b>
              <small>Empowerment Through Education</small>
            </span>
          </Link>

          {/* Desktop pill nav */}
          <nav className="skn-pillnav" aria-label="Primary">
            <div className="skn-pill" onMouseLeave={scheduleClose}>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`skn-navbtn${openMenu === item.id ? " skn-on" : ""}`}
                  aria-expanded={openMenu === item.id}
                  onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu(item.id);
                  }}
                  onClick={() =>
                    // Hover already opens this on desktop (mouseenter fires
                    // before click for any mouse user), so a plain toggle
                    // here would immediately close what hover just opened.
                    // Click only needs to *open* — closing is handled by
                    // mouseleave/outside-click/Escape/route change.
                    setOpenMenu(item.id)
                  }
                >
                  {item.label}
                  <IcChevronDown />
                </button>
              ))}
              <Link
                to="/live"
                className={`skn-navbtn skn-navlink${location.pathname.startsWith("/live") ? " skn-on" : ""}`}
                aria-current={location.pathname.startsWith("/live") ? "page" : undefined}
                onMouseEnter={closeAll}
                onClick={closeAll}
              >
                Collab
              </Link>
            </div>

          </nav>

          {/* Right actions */}
          <div className="skn-actions">
            {isForumRoute && !forumSearchOpen ? (
              <button
                type="button"
                className="skn-search skn-search-collapsed"
                aria-label="Search courses"
                onClick={() => setForumSearchOpen(true)}
              >
                <IcSearch />
              </button>
            ) : (
              // A <form>, not a <div>: the magnifier used to be a bare <svg>
              // with no handler, so Enter was the ONLY way to run a search and
              // the thing that looks like a button did nothing. Submit also
              // gives mobile keyboards a "Go" key. The Enter handler is gone
              // because the form already does it — keeping both fired
              // goSearch twice.
              <form
                className={`skn-search${isForumRoute ? " skn-search-expanded" : ""}`}
                role="search"
                onSubmit={(e) => { e.preventDefault(); goSearch(); }}
              >
                <button type="submit" className="skn-search__go" aria-label="Search courses">
                  <IcSearch />
                </button>
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search courses…"
                  aria-label="Search courses"
                  value={query}
                  autoFocus={isForumRoute}
                  onChange={(e) => setQuery(e.target.value)}
                  onBlur={() => {
                    if (isForumRoute && !query.trim()) setForumSearchOpen(false);
                  }}
                />
                {!isForumRoute && <kbd>{isMac ? "⌘" : "Ctrl"} K</kbd>}
              </form>
            )}

            {/* Visible in both signed-in and signed-out state — only Log
                in/Sign up (below) get replaced by Dashboard/ProfileSwitcher.
                Teach on ShikshaCom points at the Faculty landing page
                (FacultyIntro.jsx links onward to Skill Dev teaching) until a
                combined chooser page exists. */}
            <Link to="/become-faculty" className="skn-toplink" onClick={closeAll}>
              Teach on ShikshaCom
            </Link>

            {showAccountArea &&
              (isAuthenticated && user ? (
                <div className="skn-authed">
                  <button
                    type="button"
                    className="skn-btn skn-btn-solid skn-dash"
                    onClick={handleDashboard}
                  >
                    Dashboard <IcExternal />
                  </button>
                  {/* Forum & Explore Moderation entries now live inside their
                      own sections (forum sidebar / Explore toolbar), not in the
                      global top navbar. */}
                  <NotificationBell />
                  <ProfileSwitcher
                    onBeforeLogout={rememberCounsellingReturn}
                    teacherSignupUrl="/become-a-teacher"
                    learnUrl={APP_URL}
                    teachUrl={TEACHER_URL}
                    quickActions={[
                      {
                        label: "Dashboard",
                        icon: <ScribbleIcon name="dashboard" size={17} />,
                        // Delegate, don't re-implement. This used to inline
                        // `isTeacherContext ? TEACHER_DASHBOARD_URL : APP_URL`,
                        // which sent a TEACHER browsing in learner context —
                        // the default landing state — to APP_URL, i.e. the
                        // Learn app. Wrong destination for a control labelled
                        // "Dashboard", and a duplicate of the Learn pill this
                        // same menu already renders via learnUrl.
                        // handleDashboard sends that case to /pick-profile.
                        onClick: handleDashboard,
                      },
                    ]}
                  />
                </div>
              ) : (
                <div className="skn-guest">
                  <Link to="/login" className="skn-btn skn-btn-ghost" onClick={closeAll}>
                    Log in
                  </Link>
                  <Link to="/register" className="skn-btn skn-btn-solid" onClick={closeAll}>
                    Sign up free
                  </Link>
                </div>
              ))}

            <button
              type="button"
              className="skn-burger"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
            >
              <IcMenu />
            </button>
          </div>
        </div>

        {/* Mega menu panel */}
        {/* Hover handlers sit on the visible panel, not the full-width
            .skn-mega strip — otherwise the empty space either side of the
            panel counted as "inside" and the menu never closed when the
            pointer moved off it sideways. */}
        <div className={`skn-mega${openMenu ? " skn-open" : ""}`}>
          <div
            className="skn-mega-inner"
            aria-hidden={!openMenu}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            {(openMenu || lastMenu) && megaFor(openMenu || lastMenu)}
          </div>
        </div>
      </header>

      {/* spacer so page content clears the fixed header */}
      <div className={`skn-spacer${scrolled ? " skn-small" : ""}${announcementVisible ? " skn-has-announce" : ""}`} />

      {/* ── Mobile drawer ── */}
      <div
        className={`skn-backdrop${drawerOpen ? " skn-open" : ""}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside className={`skn-drawer${drawerOpen ? " skn-open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="skn-drawer-head">
          <Link to="/" className="skn-brand" onClick={closeAll}>
            <span className="skn-logo">
              <img src="/Shiksha.png" alt="" />
            </span>
            <span className="skn-brand-tx">
              <b>ShikshaCom</b>
              <small>Empowerment Through Education</small>
            </span>
          </Link>
          <button
            type="button"
            className="skn-drawer-x"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          >
            <IcX />
          </button>
        </div>

        <div className="skn-drawer-search">
          {/* Below 1024px the header search is hidden entirely (SiteNav.css),
              so this drawer copy is the only search a phone or small-laptop
              visitor ever sees — it needs the tappable submit most of all. */}
          <form
            className="skn-search skn-full"
            role="search"
            onSubmit={(e) => { e.preventDefault(); goSearch(); }}
          >
            <button type="submit" className="skn-search__go" aria-label="Search courses">
              <IcSearch />
            </button>
            <input
              type="search"
              placeholder="Search courses…"
              aria-label="Search courses"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
        </div>

        <div className="skn-drawer-body">
          <Link to="/live" className="skn-mlink skn-strong" onClick={closeAll}>
            <span>Collab</span>
          </Link>
          <DrawerAccordion
            title="Courses"
            open={openAcc === "courses"}
            onToggle={() => setOpenAcc(openAcc === "courses" ? "" : "courses")}
          >
            {navMenu.map((cat) => (
              <div className="skn-dgroup" key={cat.title}>
                <h5>{cat.title}</h5>
                {/* Flattened across board tabs; folded to the first few with
                    "See more", growing in place (the drawer scrolls itself).
                    Keys carry the index because labels repeat across boards
                    (CBSE and MBSE both offer Class 8-12). */}
                <CollapsibleLinks
                  links={cat.tabs
                    ? cat.tabs.flatMap((t) => [...t.links, ...(t.viewAll ? [t.viewAll] : [])])
                    : cat.sections.flatMap((s) => s.links)}
                  onGo={closeAll}
                  scroll={false}
                  keyPrefix={`${cat.title}-`}
                />
              </div>
            ))}
          </DrawerAccordion>

          <DrawerAccordion
            title="Resources"
            open={openAcc === "resources"}
            onToggle={() => setOpenAcc(openAcc === "resources" ? "" : "resources")}
          >
            <div className="skn-dgroup">
              {RESOURCES_MENU.map((l) => (
                <MenuLink link={l} onGo={closeAll} key={l.title} className="" />
              ))}
            </div>
          </DrawerAccordion>

          <DrawerAccordion
            title="About"
            open={openAcc === "about"}
            onToggle={() => setOpenAcc(openAcc === "about" ? "" : "about")}
          >
            <div className="skn-dgroup">
              {ABOUT_MENU.map((l) =>
                l.hash ? (
                  <HashLink
                    smooth
                    className="skn-mlink"
                    to={l.to}
                    onClick={closeAll}
                    key={l.title}
                  >
                    <span>{l.title}</span>
                  </HashLink>
                ) : (
                  <Link className="skn-mlink" to={l.to} onClick={closeAll} key={l.title}>
                    <span>{l.title}</span>
                  </Link>
                )
              )}
            </div>
          </DrawerAccordion>

          <Link to="/become-faculty?track=faculty" className="skn-mlink skn-strong" onClick={closeAll}>
            <span>Become a Faculty</span>
          </Link>
          {/* Skill Dev's equivalent door. Both tracks are offered here now —
              previously only Academy was, so the drawer quietly implied
              teaching on ShikshaCom meant school faculty work. */}
          <Link to="/become-faculty?track=skill" className="skn-mlink skn-strong" onClick={closeAll}>
            <span>Teach on Skill Dev</span>
          </Link>
        </div>

        <div className="skn-drawer-cta">
          {showAccountArea &&
            (isAuthenticated && user ? (
              <>
                {/* Forum & Explore Moderation moved into their own sections. */}
                {/* Notifications + profile switcher: hidden from the top bar
                    below 640px (SiteNav.css) since .skn-authed doesn't shrink
                    to fit narrow phones — surfaced here instead so they stay
                    reachable, not just Dashboard. */}
                <div className="skn-drawer-account-row">
                  <NotificationBell />
                  <ProfileSwitcher
                    onBeforeLogout={rememberCounsellingReturn}
                    teacherSignupUrl="/become-a-teacher"
                    learnUrl={APP_URL}
                    teachUrl={TEACHER_URL}
                    quickActions={[
                      {
                        label: "Dashboard",
                        icon: <ScribbleIcon name="dashboard" size={17} />,
                        // Delegate, don't re-implement. This used to inline
                        // `isTeacherContext ? TEACHER_DASHBOARD_URL : APP_URL`,
                        // which sent a TEACHER browsing in learner context —
                        // the default landing state — to APP_URL, i.e. the
                        // Learn app. Wrong destination for a control labelled
                        // "Dashboard", and a duplicate of the Learn pill this
                        // same menu already renders via learnUrl.
                        // handleDashboard sends that case to /pick-profile.
                        onClick: handleDashboard,
                      },
                    ]}
                  />
                </div>
                <button
                  type="button"
                  className="skn-btn skn-btn-solid skn-wide"
                  onClick={() => {
                    closeAll();
                    handleDashboard();
                  }}
                >
                  Go to Dashboard <IcExternal />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="skn-btn skn-btn-ghost skn-wide"
                  onClick={closeAll}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="skn-btn skn-btn-solid skn-wide"
                  onClick={closeAll}
                >
                  Sign up free
                </Link>
              </>
            ))}
        </div>
      </aside>
    </>
  );
};

export default Navbar;
