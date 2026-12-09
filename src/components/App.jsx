import { lazy, Suspense, useEffect, useState} from "react";
import AlreadySignedIn from "../auth/AlreadySignedIn";
import { resolveReturnPath } from "../auth/returnTo";
import { Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";

import ProtectedRoute from "../routes/ProtectedRoute";
import RequireRole from "../routes/RequireRole";
const HomePage = lazy(() => import("./HomePage"));
import useAnalytics from "../useAnalytics";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ProfileModalProvider } from "../contexts/ProfileModalContext";
import { useAuth } from "../contexts/AuthContext";
import { APP_DASHBOARD_URL, TEACHER_ACADEMY_URL, TEACHER_SKILL_URL } from "../config/urls";
const Profile = lazy(() => import("../pages/Profile"));
import { ExploreProvider } from "../explore/ExploreStore";
import ExploreToolbar from "../explore/ExploreToolbar";
import RouteErrorBoundary from "./RouteErrorBoundary";
import useLinkPrefetch from "../routePrefetch";
import NavProgress from "./NavProgress";

import "../css/App.css";

const Dashboard        = lazy(() => import("./Dashboard"));
const FormFillup       = lazy(() => import("./FormFillup"));
const FacultySignup    = lazy(() => import("./FacultySignup"));
const Enroll           = lazy(() => import("./Enroll"));
const Courses          = lazy(() => import("./Courses"));
const NotFound         = lazy(() => import("./NotFound"));
const GeneralStudies   = lazy(() => import("./GeneralStudies"));
const Blogs            = lazy(() => import("./Blogs"));
const BlogDetail       = lazy(() => import("./BlogDetail"));
const CounsellingLanding    = lazy(() => import("../counselling/LandingPage"));
const CounsellingGuide      = lazy(() => import("../counselling/GuideRoute"));
const CounsellingLibrary    = lazy(() => import("../counselling/GuideLibraryPage"));
const CounsellingProfile    = lazy(() => import("../counselling/ProfileWizard"));
const CounsellingSpark      = lazy(() => import("../counselling/SparkFinder"));
const CounsellingPath       = lazy(() => import("../counselling/MyPathPage"));
const CounsellingMatches    = lazy(() => import("../counselling/MatchesPage"));
const CounsellingJoin       = lazy(() => import("../counselling/JoinCounsellorPage"));
const CounsellingCounsellor = lazy(() => import("../counselling/CounsellorPage"));
const CounsellingAssessment = lazy(() => import("../counselling/AssessmentPage"));
const CounsellingCareer     = lazy(() => import("../counselling/CareerDetailPage"));
const AdmissionIndia        = lazy(() => import("../counselling/AdmissionIndiaPage"));
// Gated at runtime on the public `admission_abroad_enabled` flag. The route
// points at the GATE, not the page — the gate lazy-loads the page itself
// once it knows the flag is on, so a visitor never fetches the directory
// chunk (183 kB) while the feature is off.
const AdmissionAbroad       = lazy(() => import("../counselling/AdmissionAbroadRoute"));
const AdmissionIndiaAll     = lazy(() => import("../counselling/AdmissionIndiaAllPage"));
// One institution / the compare table — replace the directory's old
// cf-drawer with the board's own routable pages, same precedent as
// Admission Abroad's /universities/:slug and /compare.
const AdmissionIndiaDetail  = lazy(() => import("../counselling/AdmissionIndiaDetailPage"));
const AdmissionIndiaCompare = lazy(() => import("../counselling/AdmissionIndiaComparePage"));
// The "Admission in India v2" artboard: an OVERVIEW whose ranking block is a
// five-row preview beside an "All 980 institutions →" link. It owns
// /admission/india because its hero covers the whole 980-row directory; the
// curated 50-institution ENGINEERING list moved to /admission/india/engineering
// so the two NIRF tables stay separate (Overall vs Engineering — IIT Delhi is
// #4 on one and #2 on the other).
const AdmissionIndiaOverview = lazy(() => import("../counselling/AdmissionIndiaOverview"));
// The guides-and-careers hub the landing page's "Study in India" card
// promises. Distinct from /admission/india, which is the institutions
// directory — that card used to land there, which answered a question
// about guides with a list of colleges.
const StudyInIndia        = lazy(() => import("../counselling/StudyInIndiaPage"));
const StudyAbroad        = lazy(() => import("../counselling/StudyAbroadPage"));
// ── Instant Scholarship — pre-enrollment exam + discount flow ──
const ScholarshipLanding      = lazy(() => import("../scholarship/Landing"));
const ScholarshipCourse       = lazy(() => import("../scholarship/CourseSelect"));
const ScholarshipVerify       = lazy(() => import("../scholarship/Verify"));
const ScholarshipDetails      = lazy(() => import("../scholarship/Details"));
const ScholarshipEligibility  = lazy(() => import("../scholarship/Eligibility"));
const ScholarshipInstructions = lazy(() => import("../scholarship/Instructions"));
const ScholarshipExam         = lazy(() => import("../scholarship/Exam"));
const ScholarshipEvaluating   = lazy(() => import("../scholarship/Evaluating"));
const ScholarshipResult       = lazy(() => import("../scholarship/Result"));
const ScholarshipCheckout     = lazy(() => import("../scholarship/Checkout"));
const ScholarshipDone         = lazy(() => import("../scholarship/Confirmation"));
// ── Explore (Scribd-style document hub) — new module under src/explore ──
const Explore          = lazy(() => import("../explore/ExploreLanding"));
const ExploreBrowse    = lazy(() => import("../explore/ExploreBrowse"));
const DocumentPage     = lazy(() => import("../explore/DocumentPage"));
const AuthorPage       = lazy(() => import("../explore/AuthorPage"));
const CollectionsList  = lazy(() => import("../explore/CollectionsPage").then((m) => ({ default: m.CollectionsList })));
const CollectionPage   = lazy(() => import("../explore/CollectionsPage").then((m) => ({ default: m.CollectionPage })));
const ExploreUpload    = lazy(() => import("../explore/UploadPage"));
const ResearchHub = lazy(() => import("../explore/ResearchHub"));
/* shiksha-backend/docs/EXPLORE_VERIFICATION.md §8 — /explore/dashboard is now the
   design's single saved-sets list. DashboardPage.jsx (the six-tab version) is
   still on disk and unchanged; restoring it is this one line. Nothing it read
   was deleted — see MyLibraryPage.jsx's header for what moved where. */
const ExploreDashboard = lazy(() => import("../explore/MyLibraryPage"));
const ExploreVerify = lazy(() => import("../explore/VerifyPage"));
const CurrentAffairs   = lazy(() => import("./CurrentAffairs"));
const CurrentAffairDetail = lazy(() => import("./CurrentAffairDetail"));
const Payment          = lazy(() => import("./Payment"));
const Upcoming         = lazy(() => import("./Upcoming"));
const DownloadApp      = lazy(() => import("./DownloadApp"));
// /quiz picks between the Quiz Hub and the "coming soon" placeholder at
// runtime, on the public_quiz_hub_enabled flag. QuizRoute owns that choice
// and lazy-loads only the one it needs — see its header comment.
const QuizRoute        = lazy(() => import("./QuizRoute"));
const SkillBrowsePage  = lazy(() => import("../pages/SkillBrowsePage"));
const LiveLanding      = lazy(() => import("../pages/LiveLanding"));
const LivePreJoin      = lazy(() => import("../pages/LivePreJoin"));
const InstantGuestRoom = lazy(() => import("../pages/InstantGuestRoom"));
const LiveSummary      = lazy(() => import("../pages/LiveSummary"));
const GroupSessionLive = lazy(() => import("../pages/GroupSessionLive"));
const ExpertProfilePage= lazy(() => import("../pages/ExpertProfilePage"));
const FacultyIntro     = lazy(() => import("../pages/FacultyIntro"));
const CounsellorIntro  = lazy(() => import("../pages/CounsellorIntro"));
const ModeratorPanel   = lazy(() => import("../moderator/ModeratorPanel"));
const ExploreModeratorPanel = lazy(() => import("../exploreModerator/ExploreModeratorPanel"));
const AboutUs          = lazy(() => import("./AboutUs"));
const Contact          = lazy(() => import("./Contact"));
const TermsCondition   = lazy(() => import("./TermsCondition"));
const PrivacyPolicy    = lazy(() => import("./PrivacyPolicy"));
const Faq              = lazy(() => import("./Faq"));
const Feedback         = lazy(() => import("./Feedback"));
const ProfilePicker    = lazy(() => import("../pages/ProfilePicker"));
const ManageProfiles   = lazy(() => import("../pages/ManageProfiles"));
const Login            = lazy(() => import("../auth/Login"));
const VerifyEmail      = lazy(() => import("../auth/VerifyEmail"));
const EmailVerified    = lazy(() => import("../auth/EmailVerified"));
const Register         = lazy(() => import("../auth/Register"));
const BecomeTeacher    = lazy(() => import("../auth/BecomeTeacher"));
const TeacherTrackIntro = lazy(() => import("../auth/TeacherTrackIntro"));
const ResendVerification = lazy(() => import("./ResendVerification"));
const ForgotPassword   = lazy(() => import("../auth/ForgotPassword"));
// Forum (redesign) — a nested route tree under a shared ForumLayout.
const ForumLayout       = lazy(() => import("../forum/ForumLayout"));
const FeedPage          = lazy(() => import("../forum/pages/FeedPage"));
const ThreadPage        = lazy(() => import("../forum/pages/ThreadPage"));
const AskPage           = lazy(() => import("../forum/pages/AskPage"));
const SpacesPage        = lazy(() => import("../forum/pages/SpacesPage"));
const SpacePage         = lazy(() => import("../forum/pages/SpacePage"));
const CreateSpacePage   = lazy(() => import("../forum/pages/CreateSpacePage"));
const CategoriesPage    = lazy(() => import("../forum/pages/CategoriesPage"));
const CategoryPage      = lazy(() => import("../forum/pages/CategoryPage"));
const ForumSearchPage   = lazy(() => import("../forum/pages/SearchPage"));
const SavedPage         = lazy(() => import("../forum/pages/SavedPage"));
const AnswerQueuePage   = lazy(() => import("../forum/pages/AnswerQueuePage"));
const NotificationsPage = lazy(() => import("../forum/pages/NotificationsPage"));
const ForumProfilePage  = lazy(() => import("../forum/pages/ProfilePage"));
const UserProfilePage   = lazy(() => import("../forum/pages/UserProfilePage"));
const ForumDashboardPage = lazy(() => import("../forum/pages/DashboardPage"));

/* Scroll behaviour on navigation.
   This used to jump to the top on every pathname change and ignore the hash
   entirely, which broke every in-page anchor on the site: a deep link like
   /about#why-shiksha landed at the top of the page, because the browser's own
   hash scroll happens before React has rendered the target and this effect
   then reset the position to 0.
   Now a hash wins when its target exists, and lazy routes mean the target
   often isn't in the DOM on the first frame — so we retry briefly before
   giving up and going to the top.

   Three things make the jump itself feel smooth rather than abrupt:

   1. Every programmatic scroll here passes `behavior: "instant"`. ShikshaHome.css
      sets `html { scroll-behavior: smooth }` globally, and once the home page's
      stylesheet has loaded it stays loaded — so a bare `window.scrollTo(0, 0)`
      ANIMATED a long glide back to the top on every single navigation after a
      visit to the home page. That slow glide was the most visible part of a
      page swap. `instant` overrides the stylesheet for our own scrolls and
      leaves genuine anchor links (which ask for `smooth` explicitly) alone.

   2. Going BACK restores where you were. The browser's own restoration can't
      help here — the previous page's markup no longer exists when it fires —
      so we remember each history entry's offset as we leave it and put it back
      on a POP, retrying while the lazy chunk and its images grow the document
      to the height that offset needs.

   3. `history.scrollRestoration = "manual"` stops the browser attempting its
      own restore on top of ours, which otherwise lands twice in two places. */

/* Keyed by `location.key`, which is per history ENTRY — so the same path
   visited twice keeps two independent offsets, as the back button implies.

   `liveKey`/`liveY` are the entry we are on and where it is scrolled right
   now. Persisting happens when the key CHANGES, not in an effect cleanup: a
   cleanup is re-run by StrictMode immediately after mount, which overwrote the
   offset we had just come back to read with the new page's 0 — the restore
   then had nothing to restore to. Guarding on the key makes the write happen
   exactly once per entry, however many times React re-invokes the effect. */
const scrollOffsets = new Map();
let liveKey = null;
let liveY = 0;
let livePath = null;

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  /* Track where the current entry is scrolled, so there is something to store
     when we leave it. */
  useEffect(() => {
    const onScroll = () => { liveY = window.scrollY; };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* A hash wins when its target exists. Lazy routes mean the target often
     isn't in the DOM on the first frame, so retry briefly before giving up. */
  useEffect(() => {
    if (!hash) return undefined;
    let frame = 0;
    let raf;
    const tryHash = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      // ~1s of frames: enough for a lazy route chunk to land, short enough
      // that a genuinely missing anchor doesn't leave the page stuck.
      if (frame++ < 60) raf = requestAnimationFrame(tryHash);
      else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };
    raf = requestAnimationFrame(tryHash);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  /* Top on a forward navigation; back where you were on a POP.

     Restoring has to be sustained rather than one-shot. A page arrives in
     pieces — the chunk, then its data, then its images — and each piece makes
     the document taller. Setting the offset once lands on whatever height
     existed at that instant and the browser clamps it; measured here, a
     restore of 3000px landed at 425px because the home page was still short.
     So re-assert the offset on a short interval until it sticks, and stop the
     moment the visitor scrolls themselves — their scroll outranks ours. */
  useEffect(() => {
    if (hash) return undefined;

    /* A filter, sort or search box that mirrors itself into the query string
       (`setSearchParams(..., { replace: true })` on /skill/browse, /courses,
       the forum…) REPLACES the entry, which still mints a new key. Treating
       that as a page change snapped the visitor to the top on every filter
       click. Same path + REPLACE is the same page being edited in place:
       carry the offset over to the new key and leave the scroll alone. */
    if (navigationType === "REPLACE" && livePath === pathname && liveKey !== null) {
      liveKey = key;
      return undefined;
    }
    livePath = pathname;

    // Leaving an entry: bank its offset before we move the marker.
    if (liveKey !== null && liveKey !== key) scrollOffsets.set(liveKey, liveY);
    const target = navigationType === "POP" ? scrollOffsets.get(key) : 0;
    liveKey = key;
    liveY = window.scrollY;

    if (!target) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return undefined;
    }

    let timer;
    let quiet = 0;
    let total = 0;
    let settled = 0;
    let lastHeight = -1;
    let cancelled = false;

    const abort = () => { cancelled = true; clearTimeout(timer); };
    const step = () => {
      if (cancelled) return;
      const height = document.documentElement.scrollHeight;
      // The page is still growing, so the restore is not late — it hasn't had
      // its chance yet. Only the quiet time counts towards giving up.
      if (height !== lastHeight) { lastHeight = height; quiet = 0; } else quiet += 50;
      total += 50;

      if (height - window.innerHeight >= target) {
        if (Math.abs(window.scrollY - target) > 1) {
          window.scrollTo({ top: target, left: 0, behavior: "instant" });
          liveY = target;
          settled = 0;
        } else settled += 1;
      }
      // Stop once the offset has held through three quiet checks, or after a
      // second of a page that has stopped changing and still can't reach it
      // (it genuinely got shorter). The 5s ceiling bounds a page that never
      // settles at all, such as one with an animated-height section.
      if (settled < 3 && quiet < 1000 && total < 5000) timer = setTimeout(step, 50);
    };

    timer = setTimeout(step, 0);
    const opts = { passive: true };
    window.addEventListener("wheel", abort, opts);
    window.addEventListener("touchmove", abort, opts);
    window.addEventListener("keydown", abort, opts);

    return () => {
      abort();
      window.removeEventListener("wheel", abort, opts);
      window.removeEventListener("touchmove", abort, opts);
      window.removeEventListener("keydown", abort, opts);
    };
  }, [pathname, hash, key, navigationType]);

  return null;
}

/* The site chrome for a route.

   The Suspense boundary lives HERE, inside the chrome, and not around <Routes>
   where it used to. With one boundary above the whole route tree, loading the
   next page's chunk replaced the navbar, the content and the footer with a
   centred spinner: the entire window went blank mid-navigation and then
   rebuilt itself. Navbar and Footer are eagerly imported, so they render on
   the first frame of the new route; only the page body — the part that is
   actually still downloading — falls back. The header stays put and the swap
   reads as one page becoming another instead of a flash of nothing.

   `key={pathname}` remounts the body so the fade replays per page, and it sits
   INSIDE the boundary so the fade starts when the real content arrives rather
   than running once against the spinner. */
function Page({ children }) {
  const { pathname } = useLocation();
  return (
    <div className="page-content">
      <Navbar />
      <Suspense fallback={<RouteFallback />}>
        <div key={pathname} className="page-fade">{children}</div>
      </Suspense>
      <Footer />
    </div>
  );
}

// Explore pages share a client-side library store (saved / following / etc.)
// and a persistent Explore toolbar (My Library / Moderator / Upload access).
function ExplorePage({ children }) {
  return (
    <ExploreProvider>
      <Page><ExploreToolbar />{children}</Page>
    </ExploreProvider>
  );
}

function RouteFallback() {
  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        width: 40, height: 40,
        border: "3px solid color-mix(in srgb, var(--sk-green, #0f9d6b) 22%, transparent)",
        borderTopColor: "var(--sk-green, #0f9d6b)",
        borderRadius: "50%",
        animation: "appSpin 0.8s linear infinite",
      }} />
      <style>{`@keyframes appSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function RedirectExternal({ to }) {
  useEffect(() => { window.location.replace(to); }, [to]);
  return null;
}

// Where to send a user who just authenticated on /login. Prefer wherever they
// were actually headed — an explicit ?next=, the router state set by a
// counselling page, or the post_auth_redirect stored by ProtectedRoute — so logging in from the
// forum/explore/etc. returns there. Only when there is NO in-app destination do
// we fall back to the context dashboard (the old always-dashboard behaviour).
function LoginRedirect() {
  const { isLearnerContext, isTeacherContext, teacherInfo } = useAuth();
  const location = useLocation();
  const [showRedirect, setShowRedirect] = useState(false);

  const next = new URLSearchParams(location.search).get("next");
  let stored = null;
  try { stored = sessionStorage.getItem("post_auth_redirect"); } catch { /* unavailable */ }
  const target = resolveReturnPath(next, location.state?.from, stored);
  const isLocalTarget = !!target;

  useEffect(() => {
    if (showRedirect && isLocalTarget && stored && (isLearnerContext || isTeacherContext)) {
      try { sessionStorage.removeItem("post_auth_redirect"); } catch { /* noop */ }
    }
  }, [showRedirect, isLocalTarget, stored, isLearnerContext, isTeacherContext]);

  // A pending destination still belongs to the signed-in account. Always
  // offer the account choice before following it, including ?next= links.
  if (!showRedirect) {
    return <AlreadySignedIn onContinue={() => setShowRedirect(true)} />;
  }

  // A multi-profile account has a session but no learner selected yet.
  // Carry the destination through the picker; it consumes it after selection.
  if (isLocalTarget && !isLearnerContext && !isTeacherContext) {
    return <Navigate to="/pick-profile" replace state={{ from: target }} />;
  }
  if (isLocalTarget) return <Navigate to={target} replace />;
  if (isLearnerContext) return <RedirectExternal to={APP_DASHBOARD_URL} />;
  if (isTeacherContext) {
    const track = teacherInfo?.active_track;
    return <RedirectExternal to={track === "skill" ? TEACHER_SKILL_URL : TEACHER_ACADEMY_URL} />;
  }
  return <Navigate to="/pick-profile" replace />;
}

/* /signup → /register, or → /become-a-teacher when the old link was one of the
   add-a-track deep links. Those carried ?add_track= purely to bypass the
   "signup is for logged-out visitors" guard, because adding a track used to
   mean re-entering signup while already signed in. It doesn't any more. */
function RetiredSignupRedirect() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const addTrack = params.get("add_track");
  if (addTrack) {
    return <Navigate to={`/become-a-teacher?track=${encodeURIComponent(addTrack)}`} replace />;
  }
  if (params.get("role") === "teacher") {
    return <Navigate to="/register?intent=teach" replace />;
  }
  params.delete("role");
  const qs = params.toString();
  return <Navigate to={`/register${qs ? `?${qs}` : ""}`} replace />;
}

/**
 * /blog/<anything> → /blogs/<anything>, preserving the rest of the path,
 * the query string and the hash. A link written with the singular spelling
 * lands on the article it meant rather than on a 404.
 */
function BlogSlugRedirect() {
  const location = useLocation();
  const rest = location.pathname.replace(/^\/blog(?=\/|$)/, "");
  return <Navigate to={`/blogs${rest}${location.search}${location.hash}`} replace />;
}

/* The tab title.

   Six pages set `document.title` in a mount effect and nothing ever clears it,
   so leaving one of them for a page that sets no title left the old page's
   title in the tab — /faq → /courses still read "FAQs · ShikshaCom". Reset to
   the site default as a new path begins rendering; a page that owns its title
   sets it from its own effect, which runs after this and wins. Pages that set
   it only once their data arrives (BlogDetail, the counselling guides) show
   the default in the meantime, which is what they should show. */
const DEFAULT_TITLE =
  "ShikshaCom – Live online classes for Class 8–12, CBSE & MBSE";
let titledPath = null;
function resetTitle(pathname) {
  if (titledPath === pathname) return;
  titledPath = pathname;
  document.title = DEFAULT_TITLE;
}

function App() {
  const { isAuthenticated, loading, activeProfile } = useAuth();
  const location = useLocation();
  useAnalytics();
  useLinkPrefetch();
  resetTitle(location.pathname);

  // Counselling is PROFILE-level: intake, matches, bookings and assessments
  // belong to the active learner profile. Key its data routes by the active
  // profile id so an in-place profile switch remounts them (fresh fetch, and no
  // risk of a form loaded for one profile saving under another).
  const cKey = activeProfile?.id || "acct";

  // Show spinner while bootstrap runs — but keep the route tree mounted
  // (do NOT return null, that unmounts Routes and causes remount loops)
  // The public homepage can render while the account probe runs. Other
  // routes retain their existing loading and authentication gates.
  if (loading && location.pathname !== "/") return <RouteFallback />;

  return (
    <ProfileModalProvider>
    <div className="app">
      <ScrollToTop />
      <NavProgress />

      <RouteErrorBoundary pathname={location.pathname}>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Home — always shows the landing page, never redirects away */}
        <Route path="/" element={<HomePage />} />

        {/* Protected app routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute><Page><Dashboard /></Page></ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute><Page><Profile /></Page></ProtectedRoute>
        } />

        <Route path="/form-fillup" element={
          <ProtectedRoute><Page><FormFillup /></Page></ProtectedRoute>
        } />

        <Route path="/enroll/:courseId" element={
          <ProtectedRoute><Page><Enroll /></Page></ProtectedRoute>
        } />

        <Route path="/pick-profile" element={
          <ProtectedRoute><Page><ProfilePicker /></Page></ProtectedRoute>
        } />

        <Route path="/manage-profiles" element={
          <ProtectedRoute><Page><ManageProfiles /></Page></ProtectedRoute>
        } />

        {/*
          /login — only show the login form if the user is NOT authenticated.
          Once authenticated, <LoginRedirect> decides where to go: back to the
          in-app page they came from (?next= / post_auth_redirect) if any, else
          the context dashboard (learner/teacher) or pick-profile.
        */}
        <Route path="/login" element={
          !isAuthenticated
            ? <Login />
            : <LoginRedirect />
        } />

        {/* Account-first registration. /signup below is the older role-first
            flow, still mounted because it serves the add-a-track path until
            Phase 8 retires it. New links should point here. */}
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/" replace /> : <Register />
        } />

        {/* Adding a teaching identity from inside the product — the
            replacement for re-entering signup to add a track. Requires a
            session; that is the whole point. */}
        {/* SIGNED OUT it serves the public faculty-vs-Skill-Dev chooser
            instead: every marketing "Become a teacher" entry point links
            here, and those visitors have no account yet — a login wall is the
            wrong first answer to "how do I teach here?". `loading` is already
            handled above (RouteFallback), so this cannot flash the wrong one. */}
        <Route path="/become-a-teacher" element={
          isAuthenticated
            ? <Page><BecomeTeacher /></Page>
            : <Page><TeacherTrackIntro /></Page>
        } />

        {/* /signup is RETIRED (Phase 8). It redirects rather than 404s
            because the path is in the wild — old emails, bookmarks, and
            anything already indexed. The query string is preserved so
            ?next= and ?intent= survive the hop. */}
        <Route path="/signup" element={<RetiredSignupRedirect />} />

        <Route path="/verify-email"   element={<VerifyEmail />} />
        <Route path="/email-verified" element={<EmailVerified />} />
        <Route path="/resend-verification" element={<ResendVerification />} />

        <Route path="/forgot-password" element={
          isAuthenticated ? <Navigate to="/" replace /> : <ForgotPassword />
        } />

        {/* Public content pages */}
        {/* About.jsx was gutted to `() => null` long ago; mounting it here
            only cost a lazy chunk fetch that rendered nothing. */}
        <Route path="/about"           element={<Page><AboutUs /></Page>} />
        {/* These four were standalone pages that hand-copied the matching
            /about section. They had already drifted apart — /why-shiksha
            showed Interactive Courses' description under "Personalized
            Dashboards", and /vision's second bullet had gained a clause the
            About page never had. Now that /about is CMS-driven, keeping four
            hardcoded copies would guarantee they drift again and would make
            an editor's change look like it silently did nothing. Nothing
            links here except the homepage's Why Choose CTA; redirecting
            keeps every existing URL and bookmark working.

            The fragments below are the AboutUs redesign's section ids, which
            are `ap-`-prefixed and use the singular "value". The previous page
            used bare `#vision` / `#values` / `#why-shiksha`; leaving those in
            place would have quietly dumped all four of these URLs at the top
            of the page instead of the section they name, since an unmatched
            fragment is not an error. */}
        <Route path="/vision"          element={<Navigate to="/about#ap-vision" replace />} />
        <Route path="/mission"         element={<Navigate to="/about#ap-mission" replace />} />
        <Route path="/values"          element={<Navigate to="/about#ap-value" replace />} />
        <Route path="/why-shiksha"     element={<Navigate to="/about#ap-why" replace />} />
        <Route path="/contact"         element={<Page><Contact /></Page>} />
        <Route path="/terms"           element={<Page><TermsCondition /></Page>} />
        {/* Register.jsx has linked /privacy since launch; until now it 404'd. */}
        <Route path="/privacy"         element={<Page><PrivacyPolicy /></Page>} />
        <Route path="/privacy-policy"  element={<Navigate to="/privacy" replace />} />
        <Route path="/faq"             element={<Page><Faq /></Page>} />
        <Route path="/quiz"            element={<Page><QuizRoute /></Page>} />
        <Route path="/feedback"        element={<Page><Feedback /></Page>} />
        <Route path="/courses"         element={<Page><Courses /></Page>} />
        <Route path="/courses/:slug"   element={<Page><Courses /></Page>} />
        <Route path="/general-studies" element={<Page><GeneralStudies /></Page>} />
        <Route path="/blogs"           element={<Page><Blogs /></Page>} />
        {/* The singular form 404'd. It is the spelling people type and the one
            other sites link to, and both the nav and the footer say "Blogs",
            so the plural stays canonical and this redirects into it. In code
            rather than an admin Redirect row because the catch-all resolver
            only ever sees paths that match no route — and /blog/<slug> would
            not reach it anyway, since /blogs/* already prefix-matches. */}
        <Route path="/blog"            element={<Navigate to="/blogs" replace />} />
        <Route path="/blog/*"          element={<BlogSlugRedirect />} />
        {/* More specific than the wildcard below — React Router ranks static
            segments above wildcards regardless of declaration order, so this
            always wins for any path starting with /blogs/hi/, but declaring
            it first keeps the intent readable. Hindi is the only translated
            locale today (see BlogDetail.jsx); English stays unprefixed so
            every existing /blogs/<slug> link keeps working unchanged. */}
        <Route path="/blogs/hi/*"      element={<Page><BlogDetail locale="hi" /></Page>} />
        <Route path="/blogs/*"         element={<Page><BlogDetail locale="en" /></Page>} />
        <Route path="/faculty/signup"  element={<FacultySignup />} />
        
        <Route path="/counselling"                    element={<Page><CounsellingLanding /></Page>} />
        {/* The standalone Career Guidance Library is retired: the design
            reaches guides through Study in India's Guides tab, not a separate
            index. Old links and bookmarks redirect there rather than 404. */}
        <Route path="/counselling/guides"             element={<Page><CounsellingLibrary /></Page>} />
        <Route path="/counselling/guides/:slug"       element={<Page><CounsellingGuide /></Page>} />
        <Route path="/counselling/profile"            element={<Page key={cKey}><CounsellingProfile /></Page>} />
        <Route path="/counselling/spark"              element={<Page key={cKey}><CounsellingSpark /></Page>} />
        <Route path="/counselling/path"               element={<Page key={cKey}><CounsellingPath /></Page>} />
        {/* Career Detail (workflow §7a) — public reference content, no auth
            gate: a visitor can read a full career profile before signing up,
            same as the guide library. */}
        <Route path="/counselling/careers/:key"       element={<Page><CounsellingCareer /></Page>} />
        {/* Ungated like the guide library — a visitor reads guides and
            career profiles before signing up; only the report needs an
            account. `?tab=careers` opens the second tab directly. */}
        <Route path="/counselling/india"              element={<Page><StudyInIndia /></Page>} />
        <Route path="/counselling/abroad"              element={<Page><StudyAbroad /></Page>} />
        {/* Admission in India — the Colleges-tab destination and the navbar
            entry. Public, like the guide library. */}
        <Route path="/admission/india"                element={<Page><AdmissionIndiaOverview /></Page>} />
        <Route path="/admission/abroad"               element={<Page><AdmissionAbroad /></Page>} />
        {/* Admission Abroad → Countries, from the Country guides board. Gated
            by the SAME AdmissionAbroadRoute as the directory, so the flag has
            one gate and a second route cannot become an unguarded way in. */}
        <Route path="/admission/abroad/universities"  element={<Page><AdmissionAbroad screen="universities" /></Page>} />
        <Route path="/admission/abroad/countries"     element={<Page><AdmissionAbroad screen="countries" /></Page>} />
        {/* One destination. Goes through AdmissionAbroadRoute like every
            other abroad screen so the feature flag keeps exactly one gate. */}
        <Route path="/admission/abroad/countries/:slug" element={<Page><AdmissionAbroad screen="country" /></Page>} />
        {/* One university. Replaces the directory's drawer with the board's
            own routable page — same gate, same pattern as /countries/:slug. */}
        <Route path="/admission/abroad/universities/:slug" element={<Page><AdmissionAbroad screen="university" /></Page>} />
        {/* The sticky compare bar's "Compare now" — same gate as every
            other abroad screen. */}
        <Route path="/admission/abroad/compare"       element={<Page><AdmissionAbroad screen="compare" /></Page>} />
        {/* The board's own study-abroad guide (its GUIDE view) — same gate. */}
        <Route path="/admission/abroad/guide"          element={<Page><AdmissionAbroad screen="guide" /></Page>} />
        <Route path="/admission/abroad/guide/:n"       element={<Page><AdmissionAbroad screen="guide" /></Page>} />
        <Route path="/admission/abroad/guide/:n/:i"    element={<Page><AdmissionAbroad screen="guide" /></Page>} />
        <Route path="/admission/india/all"            element={<Page><AdmissionIndiaAll /></Page>} />
        {/* One institution. Route param is the directory position (`pos` in
            admissionIndia.json, the old nirf980 `listRank`), not a name slug —
            980 rows have near-collisions a derived slug can't be trusted against. */}
        <Route path="/admission/india/all/:rank"      element={<Page><AdmissionIndiaDetail /></Page>} />
        {/* The sticky compare bar's "Compare now". */}
        <Route path="/admission/india/compare"        element={<Page><AdmissionIndiaCompare /></Page>} />
        {/* The curated NIRF **Engineering** top 50 — a different NIRF table
            with scores, founding years and admission prose the 980-row
            directory does not carry. Career pages deep-link it with
            ?program= (admissionLinks.js). */}
        <Route path="/admission/india/engineering"    element={<Page><AdmissionIndia /></Page>} />
        <Route path="/counselling/counsellors"        element={<Page key={cKey}><CounsellingMatches /></Page>} />
        <Route path="/counselling/join"               element={<Page key={cKey}><CounsellingJoin /></Page>} />
        <Route path="/counselling/counsellors/:id"    element={<Page key={cKey}><CounsellingCounsellor /></Page>} />
        <Route path="/counselling/appointments/:id/assessment"
               element={<Page key={cKey}><CounsellingAssessment /></Page>} />
        <Route path="/counselling/assessment"
               element={<Navigate to="/counselling/counsellors" replace />} />

        {/* Instant Scholarship — landing + course pick are public; identity
            verification onward requires an account (that's the actual auth
            gate — see Verify.jsx). Exam/Evaluating are intentionally full-
            screen with no <Page> shell at all, per the design brief. */}
        <Route path="/scholarship"                       element={<Page><ScholarshipLanding /></Page>} />
        <Route path="/scholarship/course"                element={<ScholarshipCourse />} />
        <Route path="/scholarship/verify"                element={<ProtectedRoute><ScholarshipVerify /></ProtectedRoute>} />
        <Route path="/scholarship/details"               element={<ProtectedRoute><ScholarshipDetails /></ProtectedRoute>} />
        <Route path="/scholarship/eligibility"            element={<ProtectedRoute><ScholarshipEligibility /></ProtectedRoute>} />
        <Route path="/scholarship/instructions"           element={<ProtectedRoute><ScholarshipInstructions /></ProtectedRoute>} />
        <Route path="/scholarship/exam/:sessionId"        element={<ProtectedRoute><ScholarshipExam /></ProtectedRoute>} />
        <Route path="/scholarship/evaluating/:sessionId"  element={<ProtectedRoute><ScholarshipEvaluating /></ProtectedRoute>} />
        <Route path="/scholarship/result/:sessionId"      element={<ProtectedRoute><ScholarshipResult /></ProtectedRoute>} />
        <Route path="/scholarship/checkout/:sessionId"    element={<ProtectedRoute><ScholarshipCheckout /></ProtectedRoute>} />
        <Route path="/scholarship/done"                   element={<ProtectedRoute><ScholarshipDone /></ProtectedRoute>} />

        <Route path="/explore"                 element={<ExplorePage><Explore /></ExplorePage>} />
        <Route path="/explore/browse"          element={<ExplorePage><ExploreBrowse /></ExplorePage>} />
        <Route path="/explore/doc/:id"         element={<ExplorePage><DocumentPage /></ExplorePage>} />
        <Route path="/explore/author/:id"      element={<ExplorePage><AuthorPage /></ExplorePage>} />
        <Route path="/explore/collections"     element={<ExplorePage><CollectionsList /></ExplorePage>} />
        <Route path="/explore/collections/:id" element={<ExplorePage><CollectionPage /></ExplorePage>} />
        {/* Orphaned page (no in-app link); DashboardPage.jsx is its superset. Redirect protects any bookmarked links. */}
        <Route path="/explore/library"         element={<Navigate to="/explore/dashboard" replace />} />
        <Route path="/explore/dashboard"       element={<ExplorePage><ExploreDashboard /></ExplorePage>} />
        <Route path="/explore/research" element={<ExplorePage><ResearchHub /></ExplorePage>} />
        {/* Community verification (shiksha-backend/docs/EXPLORE_VERIFICATION.md).
            Deliberately NOT wrapped in ProtectedRoute: the page itself
            handles both the signed-out case and the feature flag being off,
            and a route guard would bounce a guest to login for a page that
            should simply explain itself. */}
        <Route path="/explore/verify"          element={<ExplorePage><ExploreVerify /></ExplorePage>} />
        <Route path="/explore/upload"          element={<ExplorePage><ExploreUpload /></ExplorePage>} />
        {/* Explore Moderation panel — the SECOND, separate moderator surface
            (distinct from the forum's /moderator). Renders the shared site
            <Navbar /> itself (like /moderator), so it sits outside the
            <Page>/<ExplorePage> wrapper but still reads as part of the site.
            Gated on the documents.moderate RBAC permission (backend
            IsDocumentsModerator is the real boundary). */}
        <Route path="/explore/moderator" element={
          <RequireRole permissions={["documents.moderate"]} roles={["ADMIN", "MODERATOR"]}>
            <ExploreModeratorPanel />
          </RequireRole>
        } />
        <Route path="/current-affairs" element={<Page><CurrentAffairs /></Page>} />
        <Route path="/current-affairs/:slug" element={<Page><CurrentAffairDetail /></Page>} />
        {/* Legacy mini-app retired — redirect to the live, login-gated pages.
            Keeps old links/bookmarks working. The new canonical pages are
            /skill/browse (directory) and /experts/:id (profile + book + message). */}
        <Route path="/skill-development" element={<Navigate to="/skill/browse" replace />} />
        <Route path="/skill/browse"  element={<SkillBrowsePage />} />
        <Route path="/experts/:id"   element={<ExpertProfilePage />} />
        <Route path="/live"          element={<LiveLanding />} />
        {/* Pre-join lobby (screen 03, design_handoff_live_sessions) — device
            check + entitlement/limits preflight + "Ask to join". Declared
            BEFORE the bare /live/room/:id route below so the router doesn't
            need any special-casing (React Router already ranks the more
            specific static "/lobby" segment above the param-only route
            regardless of order, but declaring it first keeps the intent
            readable, same precedent as the /blogs/hi/* comment above). */}
        <Route path="/live/room/:id/lobby" element={<LivePreJoin />} />
        <Route path="/live/guest/:id" element={<InstantGuestRoom />} />
        <Route path="/live/room/:id" element={
          <ProtectedRoute gate><GroupSessionLive /></ProtectedRoute>
        } />
        {/* Post-session summary (screen 09) — Phase 5. Reached via the room's
            own T-0 cap-based timeout redirect (?reason=timeout) or a plain
            Leave/End. Renders its own Navbar/Footer, same convention as
            LivePreJoin above (no <Page> wrapper). */}
        <Route path="/live/session/:id/summary" element={
          <ProtectedRoute gate={{ title: "Sign in to see this session", body: "Sign in to see the summary, files and your attendance." }}><LiveSummary /></ProtectedRoute>
        } />

        {/*
          Faculty / Academy entry points.

          The teacher app's TrackSwitcher sends a Guest expert who taps the
          locked "Academy" tab to `${HOME_URL}/become-faculty` (and the reverse
          — a Faculty teacher tapping the locked "Skill Dev" tab — to
          `${HOME_URL}/expert-apply`). Those routes lived nowhere on this app,
          so the redirect landed on "No routes matched location".

          • /become-faculty → "Teach on ShikshaCom", the combined track
            chooser (FacultyIntro.jsx): Skill Dev and Academy faculty, with
            counsellor shown as coming soon. ?track=skill|faculty picks the
            track, faculty by default. Since 2026-12-08 it renders INSIDE the
            marketing <Page> chrome (site Navbar + Footer).
          • /become-expert → redirects to the chooser with the Skill track
            preselected. It was a separate SkillIntro page (2026-09-09); folded
            into the chooser 2026-12-08 so the two tracks are described in one
            place. Kept as a redirect because old links and the Skill browse
            page's CMS teach banner may still point at it.
          • /expert-apply → kept as a permanent alias, because the teacher
            app's TrackSwitcher has been sending Faculty teachers here for a
            long time and those builds are already in the wild. It used to
            <Navigate> straight into /become-a-teacher, which is a
            ProtectedRoute — so a signed-out visitor was bounced to /login
            with nothing explaining what they were signing in FOR. It now
            lands on the chooser's Skill track, which routes correctly for both.
            (The Faculty→Skill policy block referred to in the old comment
            here was removed on 2026-09-06 — both directions work now.)
        */}
        <Route path="/become-faculty" element={<Page><FacultyIntro /></Page>} />
        <Route path="/become-expert"  element={<Navigate to="/become-faculty?track=skill" replace />} />
        <Route path="/expert-apply"   element={<Navigate to="/become-faculty?track=skill" replace />} />
        {/* The third provider track's door, added for the same reason the two
            above exist: the counsellor console had NO public entry point, so
            the only way in was already knowing the teacher-app URL. It is an
            in-app route rather than a cross-app link because `safeReturnPath`
            correctly refuses a cross-origin ?next=, so a signed-out visitor
            needs somewhere on this origin to come back to. */}
        <Route path="/become-counsellor" element={<CounsellorIntro />} />

        {/*
          Moderator Panel — ported from the internal Admin-dashboard app so
          moderators/admins can moderate the forum without leaving this site.
          Gated on the ADMIN/MODERATOR role (same server-side IsForumModerator/
          is_staff checks on the backend remain the real security boundary —
          this route is lazy-loaded so anonymous visitors never download it).
          Sits outside the marketing <Page> wrapper but renders the shared
          site <Navbar /> itself (same integration the forum uses), so it reads
          as part of the site rather than a standalone tool.
        */}
        <Route path="/moderator" element={
          <RequireRole permissions={["forum.moderate"]} roles={["ADMIN", "MODERATOR"]}>
            <ModeratorPanel />
          </RequireRole>
        } />

        <Route path="/upcoming"        element={<Upcoming />} />
        <Route path="/download-app"    element={<DownloadApp />} />
        <Route path="/payment"         element={<Page><Payment /></Page>} />
        {/* Forum renders its OWN chrome (topstrip/header/sitenav) to match the
            standalone design, so it sits outside the marketing <Page> wrapper —
            same precedent as /moderator and /become-faculty. */}
        <Route path="/forum" element={<ForumLayout />}>
          <Route index element={<FeedPage />} />
          <Route path="dashboard" element={<ForumDashboardPage />} />
          <Route path="thread/:id" element={<ThreadPage />} />
          <Route path="ask" element={<AskPage />} />
          <Route path="spaces" element={<SpacesPage />} />
          <Route path="spaces/new" element={<CreateSpacePage />} />
          <Route path="space/:slug" element={<SpacePage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="category/:id" element={<CategoryPage />} />
          <Route path="search" element={<ForumSearchPage />} />
          <Route path="saved" element={<SavedPage />} />
          <Route path="answer-queue" element={<AnswerQueuePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ForumProfilePage />} />
          <Route path="u/:username" element={<UserProfilePage />} />
        </Route>

        {/*
          Catch-all 404. MUST stay last — React Router v6 ranks static routes
          above this one, so it only wins when nothing else matched.

          Before this existed an unmatched path rendered an empty <div
          className="app"> — a blank white page, no nav, no way back (React
          Router just logged "No routes matched location"). That is why
          /become-faculty and /expert-apply above were patched in one at a
          time as broken links got reported. New dead links now land here
          instead of nowhere.
        */}
        <Route path="*" element={<Page><NotFound /></Page>} />
      </Routes>
      </Suspense>
      </RouteErrorBoundary>
    </div>
    </ProfileModalProvider>
  );
}

export default App;
