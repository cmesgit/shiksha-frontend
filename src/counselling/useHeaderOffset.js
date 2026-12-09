import { useEffect } from "react";

// The board's career header is sticky at top:0 and its tab strip at 66px —
// under the board's own (non-fixed) header. Ours is position:fixed and
// 72–118px tall (announcement bar, breakpoint, scrolled state), so both
// would slide underneath it. Measure the live spacer, as AboutUs.jsx does,
// and counselling.css adds it to both offsets via --cf-header-h.
export default function useHeaderOffset(ref) {
  useEffect(() => {
    const root = ref.current;
    const spacer = document.querySelector(".skn-spacer");
    if (!root || !spacer) return undefined;
    const apply = () => {
      const h = Math.round(spacer.getBoundingClientRect().height);
      if (h > 0) root.style.setProperty("--cf-header-h", `${h}px`);
    };
    apply();
    if (!("ResizeObserver" in window)) {
      window.addEventListener("resize", apply, { passive: true });
      return () => window.removeEventListener("resize", apply);
    }
    const ro = new ResizeObserver(apply);
    ro.observe(spacer);
    return () => ro.disconnect();
  }, [ref]);
}
