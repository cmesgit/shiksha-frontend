import { homeField } from "../../content/homeDisplay";
import { useEffect, useRef } from "react";
import { useHomeContent } from "../../hooks/useHomeContent";
import CtaLink from "./CtaLink";
import ScribbleIcon from "../icons/ScribbleIcon";
import { sanitizeInline } from "../../utils/sanitizeInline";

/* Homepage promo for the Android app. Same CMS-block pattern as Cta.jsx (one
   singleton HomeContentBlock row, "download_app" — see
   shared/src/content/homeDefaults.json for the fallback copy), plus a static
   QR card that is NOT CMS-driven: it always points at the real hosted APK
   (see DownloadApp.jsx, the full page this section links to), so there is
   nothing here for an editor to accidentally point at a dead link. */
const css = `.dlh:not(:has(.dlh-vis)){grid-template-columns:minmax(0,1fr)}
.dlh{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(36px,5vw,70px);align-items:center}
.dlh-copy .eyebrow{align-items:flex-start}
.dlh-copy h2{font-size:clamp(27px,3.7vw,40px);font-weight:700}
.dlh-copy>p{margin-top:16px;color:var(--body);font-size:15.5px;max-width:520px}
.dlh-copy .btn{margin-top:28px}
.dlh-vis{display:grid;place-items:center}
.dlh-card{background:#fff;border-radius:28px;box-shadow:var(--sh-lg);padding:30px;display:flex;align-items:center;gap:22px;max-width:420px}
.dlh-card img{width:108px;height:108px;border-radius:14px;border:1px solid rgba(0,0,0,.06);flex:none}
.dlh-card-copy b{display:block;font-family:var(--display);font-weight:700;font-size:16px;color:var(--ink);margin-bottom:4px}
.dlh-card-copy p{margin:0;font-size:13.5px;color:var(--body);line-height:1.6}
@media(max-width:980px){
  .dlh{grid-template-columns:1fr}
  .dlh-copy{text-align:center}
  .dlh-copy .eyebrow{align-items:center}
  .dlh-copy>p{margin-left:auto;margin-right:auto}
  .dlh-vis{order:-1;margin-bottom:8px}
  .dlh-card{flex-direction:column;text-align:center}
}`;

export default function DownloadAppHome() {
  const rootRef = useRef(null);
  const { block } = useHomeContent("download_app");

  const eyebrow = homeField("download_app", block, "eyebrow");
  const heading = homeField("download_app", block, "heading");
  const body = homeField("download_app", block, "body");
  const ctaLabel = homeField("download_app", block, "cta_primary_label");
  const ctaHref = homeField("download_app", block, "cta_primary_href");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    root.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div ref={rootRef}>
        <section className="sec">
          <div className="wrap">
            <div className="dlh rv">
              <div className="dlh-copy">
                {eyebrow && (<span className="eyebrow"><u>{eyebrow}</u></span>)}
                <h2>{heading}</h2>
                {body && (<p dangerouslySetInnerHTML={{ __html: sanitizeInline(body) }} />)}
                {(ctaLabel && ctaHref) && (
                  <CtaLink className="btn btn-coral" to={ctaHref}>
                    {ctaLabel}
                    <ScribbleIcon name="arrow-right" />
                  </CtaLink>
                )}
              </div>
              <div className="dlh-vis">
                <div className="dlh-card">
                  <img src="/app-download-qr.png" loading="lazy" decoding="async" alt="QR code linking to the Shikshacom app download" />
                  <div className="dlh-card-copy">
                    <b>Scan to install</b>
                    <p>Android only, direct download.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
