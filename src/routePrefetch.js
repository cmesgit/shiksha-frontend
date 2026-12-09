import { useEffect } from "react";

/**
 * Route chunk prefetching.
 *
 * Every page on this site is a `lazy()` route, so a click on a nav link starts
 * a cold fetch of that page's JS chunk and the visitor watches a spinner while
 * it lands. Nothing is wrong with the navigation — the module simply isn't
 * there yet.
 *
 * This warms the chunk BEFORE the click: when a pointer comes to rest on an
 * internal link (or the link takes keyboard focus, or a finger lands on it) we
 * start its import. By the time the click happens the module is usually
 * resolved, React renders it in the same commit, and no Suspense fallback is
 * shown at all.
 *
 * It is a delegated listener on `document`, so no link anywhere in the app has
 * to opt in — a plain `<Link>` or `<a href="/blogs">` is enough.
 *
 * The import specifiers below are byte-identical to the ones in
 * `components/App.jsx`. That matters: Vite keys a chunk on the resolved module
 * id, so an identical specifier warms the exact chunk the route will ask for.
 * A "tidied" path (a different spelling of the same file) would fetch a second
 * copy and warm nothing.
 */

/* An exact path. `/blogs` is the list; `/blogs/<slug>` is an article, and they
   are different chunks — so exact matches are tried before prefixes. */
const EXACT = {
  "/blogs": () => import("./components/Blogs"),
  "/current-affairs": () => import("./components/CurrentAffairs"),
  "/explore": () => import("./explore/ExploreLanding"),
  "/admission/india": () => import("./counselling/AdmissionIndiaOverview"),
  "/admission/india/all": () => import("./counselling/AdmissionIndiaAllPage"),
  "/counselling": () => import("./counselling/LandingPage"),
  "/counselling/guides": () => import("./counselling/GuideLibraryPage"),
};

/* A path prefix: matches the path itself and anything below it. Longest wins,
   so `/explore/upload` beats `/explore`. */
const PREFIX = [
  ["/courses", () => import("./components/Courses")],
  ["/general-studies", () => import("./components/GeneralStudies")],
  ["/blogs", () => import("./components/BlogDetail")],
  ["/current-affairs", () => import("./components/CurrentAffairDetail")],
  ["/quiz", () => import("./components/QuizRoute")],
  ["/about", () => import("./components/AboutUs")],
  ["/contact", () => import("./components/Contact")],
  ["/faq", () => import("./components/Faq")],
  ["/feedback", () => import("./components/Feedback")],
  ["/terms", () => import("./components/TermsCondition")],
  ["/privacy", () => import("./components/PrivacyPolicy")],
  ["/download-app", () => import("./components/DownloadApp")],
  ["/skill/browse", () => import("./pages/SkillBrowsePage")],
  ["/experts", () => import("./pages/ExpertProfilePage")],
  ["/live", () => import("./pages/LiveLanding")],

  ["/explore/upload", () => import("./explore/UploadPage")],
  ["/explore/research", () => import("./explore/ResearchHub")],
  ["/explore/browse", () => import("./explore/ExploreBrowse")],
  ["/explore/dashboard", () => import("./explore/MyLibraryPage")],
  ["/explore/doc", () => import("./explore/DocumentPage")],
  ["/explore/author", () => import("./explore/AuthorPage")],
  ["/explore/collections", () => import("./explore/CollectionsPage")],

  ["/forum", () => import("./forum/ForumLayout")],

  ["/counselling/india", () => import("./counselling/StudyInIndiaPage")],
  ["/counselling/abroad", () => import("./counselling/StudyAbroadPage")],
  ["/counselling/spark", () => import("./counselling/SparkFinder")],
  ["/counselling/path", () => import("./counselling/MyPathPage")],
  ["/counselling/profile", () => import("./counselling/ProfileWizard")],
  ["/counselling/counsellors", () => import("./counselling/MatchesPage")],
  ["/counselling/careers", () => import("./counselling/CareerDetailPage")],
  ["/counselling/guides", () => import("./counselling/GuideRoute")],

  ["/admission/india/all", () => import("./counselling/AdmissionIndiaDetailPage")],
  ["/admission/india/compare", () => import("./counselling/AdmissionIndiaComparePage")],
  ["/admission/india/engineering", () => import("./counselling/AdmissionIndiaPage")],
  ["/admission/abroad", () => import("./counselling/AdmissionAbroadRoute")],

  ["/scholarship", () => import("./scholarship/Landing")],
  ["/login", () => import("./auth/Login")],
  ["/register", () => import("./auth/Register")],
  ["/become-a-teacher", () => import("./auth/BecomeTeacher")],
].sort((a, b) => b[0].length - a[0].length);

const started = new Set();

/** Start the import that owns `path`, at most once per page load. */
export function prefetchRoute(path) {
  if (!path) return;
  let key = path;
  let load = EXACT[path];
  if (!load) {
    const hit = PREFIX.find(([p]) => path === p || path.startsWith(`${p}/`));
    if (!hit) return;
    [key, load] = hit;
    key = `p:${key}`;
  }
  if (started.has(key)) return;
  started.add(key);
  // A failed prefetch is not an error the visitor should ever see: the real
  // navigation asks for the same chunk again and surfaces it properly.
  load().catch(() => started.delete(key));
}

/* Same-origin, same-tab, really-a-page links only. A download, an external
   host, a new tab or a bare hash is not a route we are about to render. */
export function internalPathFromEvent(event) {
  const anchor = event.target?.closest?.("a[href]");
  if (!anchor) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;
  let url;
  try {
    url = new URL(anchor.getAttribute("href"), window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname) return null;
  return url.pathname;
}

/**
 * Attach the delegated prefetch listeners for the life of the app.
 *
 * `pointerenter` does not bubble, so this listens for `pointerover` (which
 * does) and filters to the closest anchor. `focusin` covers keyboard users,
 * and `touchstart` buys a phone the ~100ms between finger-down and click.
 */
export function useLinkPrefetch() {
  useEffect(() => {
    const onIntent = (event) => prefetchRoute(internalPathFromEvent(event));
    const opts = { passive: true };
    document.addEventListener("pointerover", onIntent, opts);
    document.addEventListener("focusin", onIntent, opts);
    document.addEventListener("touchstart", onIntent, opts);
    return () => {
      document.removeEventListener("pointerover", onIntent, opts);
      document.removeEventListener("focusin", onIntent, opts);
      document.removeEventListener("touchstart", onIntent, opts);
    };
  }, []);
}

export default useLinkPrefetch;
