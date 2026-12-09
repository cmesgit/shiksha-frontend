// Pointer-tilt math ported from Andy Merskin's "Parallax Depth Cards"
// (https://codepen.io/andymerskin/pen/XNMWvQ): rotate the card toward the
// cursor on mousemove, let CSS transitions do the smoothing (no rAF needed),
// and ease back flat on mouseleave. The pen used Vue + a fixed 240x320 photo
// card; this re-tunes the same math to a resizable element with no photo
// layer, so the degrees are a prop instead of the pen's hardcoded 30.
import { useRef } from "react";

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * @param {number} maxTilt — max rotation in degrees at the card's edge.
 * @returns ref to attach to the tilting element, plus its mouse handlers.
 */
export default function useTiltCard(maxTilt = 8) {
  const ref = useRef(null);
  const leaveTimer = useRef(null);

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    clearTimeout(leaveTimer.current);
    const rect = el.getBoundingClientRect();
    const px = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const py = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    el.style.setProperty("--tilt-x", `${(py * -2 * maxTilt).toFixed(2)}deg`);
    el.style.setProperty("--tilt-y", `${(px * 2 * maxTilt).toFixed(2)}deg`);
    el.style.setProperty("--tilt-px", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--tilt-py", `${(py * 100).toFixed(1)}%`);
    el.classList.add("is-tilting");
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    // A short hold before resetting to flat reads as inertia rather than a
    // snap back — matching the pen's own 1s mouseleave delay.
    leaveTimer.current = setTimeout(() => {
      el.style.setProperty("--tilt-x", "0deg");
      el.style.setProperty("--tilt-y", "0deg");
      el.classList.remove("is-tilting");
    }, 60);
  };

  return { ref, handleMouseMove, handleMouseLeave };
}
