// PLACEMENT: src/hooks/useHomeContent.js
//
// Data-layer for the homepage's CMS-backed sections. Fetches a section's
// content block, list items, and floaters in parallel and hands back a
// shape components can render directly, with `floaters` pre-indexed by
// slot (`bySlot.cap?.label`) so a section never has to search the array
// itself. Falls back to nothing (null/[]/{}) when the CMS has no rows yet —
// callers supply their own static default copy in that case, same
// "replace-if-present" convention already used by FeaturedCourses/Faq.

import { useEffect, useState } from "react";
import { getHomeContent, getHomeFloaters, getHomeListItems, peekHomeContent } from "../api/contentApi";

// Explicit display choices distinguish an empty custom collection from defaults.
export function useHomeContent(section) {
  // A cached block (see peekHomeContent) renders immediately and counts as
  // loaded; the fetch below still runs and replaces it if the CMS changed.
  const [block, setBlock] = useState(() => peekHomeContent(section) ?? null);
  const [items, setItems] = useState([]);
  const [floaters, setFloaters] = useState({});
  const [loading, setLoading] = useState(true);
  const [blockLoading, setBlockLoading] = useState(() => peekHomeContent(section) === undefined);

  useEffect(() => {
    let alive = true;
    let sequence = 0;
    let lastRefresh = 0;
    const cached = peekHomeContent(section);
    setLoading(true);
    setBlock(cached ?? null);
    setBlockLoading(cached === undefined);
    const load = (force = false) => {
      const current = ++sequence;
      const options = { force };
      Promise.all([
        getHomeContent(section, options).then((row) => {
          if (alive && current === sequence) {
            setBlock(row);
            setBlockLoading(false);
          }
          return row;
        }),
        getHomeListItems(section, options),
        getHomeFloaters(section, options),
      ]).then(([blockRow, itemRows, floaterRows]) => {
        if (!alive || current !== sequence) return;
        setBlock(blockRow);
        setItems(itemRows);
        setFloaters(Object.fromEntries(floaterRows.map((f) => [f.slot, f])));
        setLoading(false);
      });
    };
    const refresh = () => {
      if (document.visibilityState !== "visible" || Date.now() - lastRefresh < 1000) return;
      lastRefresh = Date.now();
      load(true);
    };
    load();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      alive = false;
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [section]);

  const mode = block?.display_settings?.floaters;
  const cmsOwnsFloaters = mode === "custom" || mode === "hidden" || (!mode && Object.keys(floaters).length > 0);
  const shownFloaters = mode === "hidden" || mode === "default" ? {} : floaters;
  return { block, items, floaters: shownFloaters, cmsOwnsFloaters, loading, blockLoading };
}
