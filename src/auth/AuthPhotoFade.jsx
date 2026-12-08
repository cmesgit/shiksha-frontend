import { useEffect, useState } from "react";
import api from "../api/apiClient";
import "./AuthPhotoFade.css";

/* ════════════════════════════════════════════════════════════════
   AuthPhotoFade — a slow crossfade of real photos for the sign-up panel,
   in place of the drawn AuthArt scene.

   WHERE THE PHOTOS COME FROM
   The public course catalogue's thumbnails (Course.thumbnail on Bunny) —
   real study photos that an admin already manages in the CMS, so nothing is
   hard-coded here and a new course picture shows up without a deploy.
   To use specific photos (your own students or teachers), pass `photos`.

   PRODUCTION RULES
   - Only the FIRST photo loads eagerly; the rest load after it has painted.
   - Images sit in a fixed-ratio box, so nothing shifts while they load.
   - A photo that fails to load is dropped, never shown as a broken icon.
   - prefers-reduced-motion → one still photo, no fade.
   - Hidden tab → the timer stops.
   - No photos at all (API down) → `fallback` (the old illustration).
════════════════════════════════════════════════════════════════ */

const HOLD_MS = 6000;
const MAX = 4;

let cached = null; // one catalogue request per page load
function loadCatalogPhotos() {
  if (!cached) {
    cached = api.get("/courses/public/catalog/", { timeout: 8000 })
      .then(({ data }) => {
        const seen = new Set();
        return (Array.isArray(data) ? data : [])
          .filter((c) => c?.thumbnail && !seen.has(c.thumbnail) && seen.add(c.thumbnail))
          .map((c) => ({ src: c.thumbnail, label: c.title || "" }));
      })
      .catch(() => { cached = null; return []; });
  }
  return cached;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function AuthPhotoFade({ photos: given, fallback = null }) {
  const [photos, setPhotos] = useState(given || null);
  const [broken, setBroken] = useState(() => new Set());
  const [index, setIndex] = useState(0);
  // Photos that have actually finished downloading. The fade only ever moves
  // between these — fading to one still in flight showed an empty box.
  const [loaded, setLoaded] = useState(() => new Set());
  const firstLoaded = loaded.size > 0;

  useEffect(() => {
    if (given) return undefined;
    let alive = true;
    loadCatalogPhotos().then((list) => {
      if (!alive) return;
      // Spread across the catalogue rather than taking four Class-N twins.
      const step = Math.max(1, Math.floor(list.length / MAX));
      setPhotos(list.filter((_, i) => i % step === 0).slice(0, MAX));
    });
    return () => { alive = false; };
  }, [given]);

  const usable = (photos || []).filter((p) => !broken.has(p.src));
  const ready = usable.filter((p) => loaded.has(p.src));
  const n = usable.length;
  const current = ready.length ? ready[index % ready.length].src : null;

  useEffect(() => {
    if (ready.length < 2 || reducedMotion()) return undefined;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") setIndex((x) => x + 1);
    }, HOLD_MS);
    return () => clearInterval(t);
  }, [ready.length]);

  if (photos && !n) return fallback;

  return (
    <div className="apf" aria-hidden="true">
      {!photos && <div className="apf__skeleton" />}
      {usable.map((p, k) => (
        <img
          key={p.src}
          className={`apf__img${p.src === current ? " is-on" : ""}`}
          src={k === 0 || firstLoaded ? p.src : undefined}
          alt=""
          width="1200"
          height="900"
          decoding="async"
          // Only the first is requested up front; the rest start once it has
          // painted (their src is unset until then), so "lazy" is not needed.
          loading="eager"
          fetchpriority={k === 0 ? "high" : "low"}
          onLoad={() => setLoaded((s) => (s.has(p.src) ? s : new Set(s).add(p.src)))}
          onError={() => setBroken((b) => new Set(b).add(p.src))}
        />
      ))}
      <div className="apf__shade" />
      {ready.length > 1 && (
        <div className="apf__dots">
          {ready.map((p) => <i key={p.src} className={p.src === current ? "is-on" : ""} />)}
        </div>
      )}
    </div>
  );
}
