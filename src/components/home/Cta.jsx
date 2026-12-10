import { homeField } from "../../content/homeDisplay";
import { useEffect, useRef } from "react";
import { useHomeContent } from "../../hooks/useHomeContent";
import { useAuth } from "../../contexts/AuthContext";
import CtaLink from "./CtaLink";
import ScribbleIcon from "../icons/ScribbleIcon";
import { sanitizeInline } from "../../utils/sanitizeInline";
import ctaBg from "../../assets/home/cta_bg.webp";

/* design_handoff_homepage_v5 §3.9 — new layout (photo-under-overlay card,
   copy left / buttons right), so new --sk-* classes rather than restyling
   the old centered `.cta`/`.btn-out`/`.cwm` rules, which this replaces
   outright (no other page reuses this component's own injected styles). */
const css = `.cta2-sec{padding:0 0 72px}
.cta2-wrap{max-width:1440px;margin:0 auto;padding:0 24px}
.cta2{position:relative;overflow:hidden;border-radius:26px;background:var(--sk-green-deep)}
.cta2-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
.cta2-in{position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;
  gap:28px;padding:48px;background:rgba(12,52,34,.55)}
.cta2-copy{flex:1 1 420px;min-width:0;display:flex;flex-direction:column;gap:14px}
.cta2-kicker{font-family:var(--sk-font);font-size:12px;font-weight:700;letter-spacing:.12em;color:var(--sk-gold)}
.cta2-copy h2{margin:0;font-family:var(--sk-font);font-size:36px;font-weight:700;color:#fff}
.cta2-copy p{margin:0;max-width:560px;font-family:var(--sk-font);font-size:15.5px;line-height:1.6;color:rgba(255,255,255,.88)}
.cta2-actions{display:flex;flex-wrap:wrap;gap:12px}
.cta2-primary,.cta2-secondary{display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 26px;
  border-radius:999px;font-family:var(--sk-font);font-size:15px;font-weight:600;text-decoration:none;
  transition:background .2s,transform .2s,box-shadow .2s}
.cta2-primary{background:var(--sk-gold);color:var(--sk-ink);border:none}
.cta2-primary:hover{background:var(--sk-gold-deep);color:#fff;transform:translateY(-2px);box-shadow:0 14px 30px rgba(0,0,0,.22)}
.cta2-secondary{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.6)}
.cta2-secondary:hover{background:rgba(255,255,255,.14);border-color:#fff;transform:translateY(-2px)}
.cta2-primary:focus-visible,.cta2-secondary:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media (max-width:620px){
  .cta2-in{padding:32px 28px}
}`;

const DEFAULTS = {
  eyebrow: "Start Your Journey",
  heading: "Your learning starts here",
  body:
    "Create your free account, or look through the full course catalogue first — no sign-up needed.",
  cta_primary_label: "Create free account",
  cta_primary_href: "/register",
  // Was "Browse as guest". In this codebase a "guest" is a signed-in but
  // un-enrolled user (GUEST_TRIAL_MINUTES and friends), so the label promised
  // a guest mode that does not exist out here — the link simply opens the
  // public catalogue, which needs no account at all.
  cta_secondary_label: "Browse courses",
  cta_secondary_href: "/courses",
};

export default function Cta() {
  const rootRef = useRef(null);
  const { block } = useHomeContent("cta");
  const { isAuthenticated } = useAuth();

  const eyebrow = homeField("cta", block, "eyebrow");
  const heading = homeField("cta", block, "heading");
  const body = homeField("cta", block, "body");
  const ctaPrimaryLabel = homeField("cta", block, "cta_primary_label");
  // "Create free account" only makes sense to a signed-out visitor; someone
  // already signed in is sent back to the homepage instead of a signup form.
  const ctaPrimaryHref = isAuthenticated
    ? "/"
    : homeField("cta", block, "cta_primary_href");
  const ctaSecondaryLabel = homeField("cta", block, "cta_secondary_label");
  const ctaSecondaryHref = homeField("cta", block, "cta_secondary_href");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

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
        <section className="cta2-sec">
          <div className="cta2-wrap">
            <div className="cta2 rv">
              <img className="cta2-bg" src={ctaBg} alt="" loading="lazy" decoding="async" />
              <div className="cta2-in">
                <div className="cta2-copy">
                  {eyebrow && <span className="cta2-kicker">{eyebrow}</span>}
                  <h2>{heading}</h2>
                  {body && <p dangerouslySetInnerHTML={{ __html: sanitizeInline(body) }} />}
                </div>
                <div className="cta2-actions">
                  {(ctaPrimaryLabel && ctaPrimaryHref) && (
                    <CtaLink className="cta2-primary" to={ctaPrimaryHref}>
                      {ctaPrimaryLabel}
                      <ScribbleIcon name="arrow-right" />
                    </CtaLink>
                  )}
                  {(ctaSecondaryLabel && ctaSecondaryHref) && (
                    <CtaLink className="cta2-secondary" to={ctaSecondaryHref}>
                      {ctaSecondaryLabel}
                      <ScribbleIcon name="eye" />
                    </CtaLink>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
