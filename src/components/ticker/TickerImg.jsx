import { useState } from "react";

/* One <img> for every ticker/advert surface, so they all behave the same in
 * production:
 *  - explicit width/height → the browser reserves the box (no layout shift)
 *  - lazy + async decoding, except where `eager` is asked for
 *  - a picture that fails to load renders NOTHING (or `fallback`), never a
 *    broken-image icon on a public page — Bunny 404s and expired uploads
 *    happen, and the card still reads fine without its picture.
 * Pictures on these cards are decoration next to the headline, so alt="".
 */
export default function TickerImg({ src, className, width, height, eager = false, fallback = null }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  return (
    <img
      className={className}
      src={src}
      alt=""
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
