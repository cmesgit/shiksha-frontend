import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ScribbleIcon from "./icons/ScribbleIcon";

/* The site-wide back button, placed in the page rather than in the navbar.

   Two placements, one behaviour:
   - <PageBack />        the default the Navbar renders under its spacer: a
                         zero-height row aligned to the bar's 1400px column,
                         with the button absolutely placed, so it shifts no
                         page's layout.
   - <PageBack inline /> for pages that open with their own crumb/tab strip
                         (Forum, Explore, every CounsellingShell page). The
                         floating button would sit on top of that strip, so
                         the page puts the button at the strip's start
                         instead. While any inline one is mounted, the
                         floating one hides — never two back buttons. */

/* Where "back" goes when the visitor landed directly on a page (no in-site
   history). Keyed on the first path segment; anything not listed goes up one
   segment. `/skill` is not a page, so its section goes home. */
const BACK_PARENT = { experts: "/skill/browse", skill: "/" };

let inlineCount = 0;
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((fn) => fn());
const getInlineCount = () => inlineCount;

/* Goes back in history only when the previous entry is inside this site:
   react-router keeps an `idx` in history.state, and idx 0 is the entry the
   visitor landed on. Checking `location.key !== "default"` instead would be
   fooled by any page that REPLACEs its URL (filters synced to ?query on
   /skill/browse) and send a direct visitor off the site. With nothing to go
   back to, it goes up a level. */
function usePageBack(onBefore) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback(() => {
    onBefore?.();
    const idx = window.history.state?.idx;
    if (typeof idx === "number" && idx > 0) { navigate(-1); return; }
    const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    const mapped = BACK_PARENT[parts[0]];
    if (mapped && mapped !== pathname) { navigate(mapped); return; }
    parts.pop();
    navigate(parts.length ? `/${parts.join("/")}` : "/");
  }, [onBefore, navigate, pathname]);
}

export default function PageBack({ inline = false, onBefore }) {
  const { pathname } = useLocation();
  const goBack = usePageBack(onBefore);
  const inlineMounted = useSyncExternalStore(subscribe, getInlineCount, getInlineCount) > 0;

  useLayoutEffect(() => {
    if (!inline) return undefined;
    inlineCount += 1; emit();
    return () => { inlineCount -= 1; emit(); };
  }, [inline]);

  if (pathname === "/") return null;
  const button = (
    <button
      type="button"
      className={`skn-back${inline ? " skn-back--inline" : ""}`}
      onClick={goBack}
      aria-label="Go back"
      title="Back"
    >
      <ScribbleIcon name="arrow-left" size={inline ? 15 : 18} />
    </button>
  );
  if (inline) return button;
  if (inlineMounted) return null;
  return <div className="skn-pageback">{button}</div>;
}
