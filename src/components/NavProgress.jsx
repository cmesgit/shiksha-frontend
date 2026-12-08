import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { internalPathFromEvent } from "../routePrefetch";

/**
 * A slim progress bar across the top of the window while a page swap is in
 * flight.
 *
 * React Router renders a navigation inside a transition, so React keeps the
 * OLD page on screen until the new one is ready. That is the right behaviour
 * — it avoids a blank flash — but on its own it means a click on a slow link
 * does nothing visible for as long as the chunk takes to arrive, which reads
 * as a dead button rather than as a page that is coming.
 *
 * So: start a clock on a click, and if the location still hasn't changed
 * 180ms later, show the bar. Under 180ms (which is most navigations, now that
 * links prefetch their chunk on hover) nothing appears at all — a bar that
 * flickers on every click is worse than no bar.
 *
 * The width steps are deliberately front-loaded and never reach 100%: the bar
 * is saying "this is moving", and only the arrival of the page finishes it.
 */
const STEPS = [
  [0, 8],
  [60, 45],
  [400, 70],
  [1200, 86],
  [3000, 94],
];

export default function NavProgress() {
  const location = useLocation();
  const [width, setWidth] = useState(null); // null = not shown
  const [done, setDone] = useState(false);
  const timers = useRef([]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  /* A left-click on an internal link that goes somewhere else arms the bar. */
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!internalPathFromEvent(event)) return;
      clear();
      timers.current.push(
        setTimeout(() => {
          setDone(false);
          STEPS.forEach(([at, pct]) => {
            timers.current.push(setTimeout(() => setWidth(pct), at));
          });
          // Safety net: a click that arms the bar but never changes the
          // location (a link the app decides not to follow) would otherwise
          // leave it sitting at 94% for the rest of the visit.
          timers.current.push(
            setTimeout(() => { setWidth(null); setDone(false); }, 10000)
          );
        }, 180)
      );
    };
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("click", onClick); clear(); };
  }, []);

  /* The page arrived (or the visitor went back/forward): finish and fade. */
  useEffect(() => {
    clear();
    setWidth((shown) => {
      if (shown === null) return null;
      setDone(true);
      timers.current.push(setTimeout(() => { setWidth(null); setDone(false); }, 380));
      return 100;
    });
    // location.key, not pathname: a repeat visit to the same path is still an
    // arrival, and so is every back/forward step.
  }, [location.key]);

  if (width === null) return null;
  return (
    <div className={`nav-progress${done ? " nav-progress--done" : ""}`} aria-hidden="true">
      <div className="nav-progress-bar" style={{ width: `${width}%` }} />
    </div>
  );
}
