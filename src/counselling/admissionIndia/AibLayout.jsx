// Shared frame for the four Admission in India screens (home, list, detail,
// compare), built to the "Admission in India v2" board. The board draws its
// own brand header; on the site that role is played by the site Navbar, so
// this frame starts at the board's breadcrumb row.
//
// Owns three things every screen shares:
//   * the compare tray — up to 3, and a 4th tick REPLACES the oldest with a
//     message in the tray, exactly as the board does (the previous build
//     refused the 4th instead). Same localStorage key as before
//     ("india_compare_ranks", keyed by `pos` == old `listRank`), so a tray
//     a visitor already filled survives this change.
//   * the lead modal ("Request brochure" / "Talk to counsellor" / Sign up),
//     the board's form and copy, submitted to the real contact endpoint.
//   * the board's footer note and the phone-only floating counsellor button.

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import PageBack from "../../components/PageBack";
import { submitContactMessage } from "../../api/contentApi";
import { mono, typeColor, useAdmissionIndia } from "./model";
import { AibContext as Ctx } from "./aibContext";
import "./admissionIndia.css";

const CMP_KEY = "india_compare_ranks";
const CMP_MAX = 3;
const readCmp = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(CMP_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((n) => Number.isFinite(n)).slice(0, CMP_MAX) : [];
  } catch { return []; }
};

export function Mono({ r, size = 56 }) {
  return (
    <span aria-hidden="true" className={`aib-mono s${size}`} style={{ background: typeColor(r.type) }}>
      {mono(r.name)}
    </span>
  );
}

function Crumbs({ crumbs }) {
  const navigate = useNavigate();
  return (
    <nav aria-label="Breadcrumb" className="aib-crumbs">
      <div className="aib-crumbs-in">
        <PageBack inline />
        {crumbs.map((c, i) => (
          <span key={i} className="aib-crumb">
            {c.to ? (
              <button type="button" className="aib-crumb-link" onClick={() => navigate(c.to)}>{c.label}</button>
            ) : (
              <span aria-current="page" className="aib-crumb-cur">{c.label}</span>
            )}
            {i < crumbs.length - 1 && <span aria-hidden="true" className="aib-crumb-sep">/</span>}
          </span>
        ))}
      </div>
    </nav>
  );
}

const EMPTY_LF = { name: "", phone: "", email: "", course: "", consent: false };

function LeadModal({ lead, onClose }) {
  const [lf, setLf] = useState(EMPTY_LF);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setLf((x) => ({ ...x, [k]: k === "consent" ? !x.consent : e.target.value }));

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const inst = lead.inst;
  const title = lead.kind === "brochure" ? "Request the brochure" : lead.kind === "signup" ? "Sign up for admission updates" : "Talk to a counsellor";
  const sub = lead.kind === "brochure" && inst
    ? `Share your details and we'll send information about ${inst.name}.`
    : lead.kind === "signup" ? "Get exam reminders and admission updates for the institutions you follow."
      : "Share your details and a ShikshaCom counsellor will call you back.";

  // Validation rules and messages are the board's own (submitLead).
  const submit = async (e) => {
    e.preventDefault();
    const phone = lf.phone.replace(/[\s-]/g, "");
    if (!lf.name.trim()) return setErr("Please enter your full name.");
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) return setErr("Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8 or 9).");
    if (lf.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lf.email.trim())) return setErr("Please check your email address.");
    if (!lf.consent) return setErr("Please tick the consent box so a counsellor can contact you.");
    setErr("");
    setSending(true);
    const what = lead.kind === "brochure" ? "Brochure request" : lead.kind === "signup" ? "Admission updates sign-up" : "India admissions counsellor callback request";
    try {
      await submitContactMessage({
        name: lf.name.trim(),
        email: lf.email.trim(),
        phone: phone.slice(-10),
        role: "student",
        topic: "admissions",
        message: [`${what}${inst ? ` for ${inst.name}` : ""}.`, `Course interested in: ${lf.course.trim() || "Not specified"}.`].join(" "),
        consent: true,
      });
      setDone(true);
      setLf(EMPTY_LF);
    } catch (ex) {
      setErr(ex?.response?.status === 429
        ? "That's a lot of requests from this connection — please wait a little while and try again."
        : "Sorry — that couldn't be sent just now. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  return createPortal(
    <div className="aib-modal-mask" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="aib-lead-title" className="aib-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close" className="aib-modal-x">✕</button>
        {!done ? (
          <>
            <h2 id="aib-lead-title">{title}</h2>
            <p className="aib-modal-sub">{sub}</p>
            <form onSubmit={submit} noValidate>
              <div className="aib-field">
                <label htmlFor="aib-name">Full name <i aria-hidden="true">*</i></label>
                <input id="aib-name" autoComplete="name" required autoFocus value={lf.name} onChange={set("name")} />
              </div>
              <div className="aib-field">
                <label htmlFor="aib-phone">Mobile number <i aria-hidden="true">*</i></label>
                <input id="aib-phone" type="tel" inputMode="numeric" autoComplete="tel" required placeholder="10-digit Indian mobile" value={lf.phone} onChange={set("phone")} aria-describedby="aib-phone-hint" />
                <small id="aib-phone-hint">We'll only use this to call you about admissions.</small>
              </div>
              <div className="aib-field">
                <label htmlFor="aib-email">Email (optional)</label>
                <input id="aib-email" type="email" autoComplete="email" value={lf.email} onChange={set("email")} />
              </div>
              <div className="aib-field">
                <label htmlFor="aib-course">Course you're interested in</label>
                <input id="aib-course" value={lf.course} onChange={set("course")} />
              </div>
              <label className="aib-consent">
                <input type="checkbox" checked={lf.consent} onChange={set("consent")} />
                <span>I agree that ShikshaCom may contact me by phone, SMS, WhatsApp or email about admissions, and I have read the privacy policy. I can withdraw consent at any time.</span>
              </label>
              {err && <div role="alert" className="aib-modal-err">{err}</div>}
              <button type="submit" className="aib-modal-submit" disabled={sending}>{sending ? "Submitting…" : "Submit"}</button>
            </form>
          </>
        ) : (
          <div className="aib-modal-done" role="status">
            <div aria-hidden="true" className="aib-modal-tick">✓</div>
            <h2 id="aib-lead-title">Request received</h2>
            <p>A ShikshaCom counsellor will contact you shortly.</p>
            <button type="button" onClick={onClose} className="aib-modal-close">Close</button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export default function AibLayout({ crumbs = null, onCompareScreen = false, children }) {
  const { data, error } = useAdmissionIndia();
  const navigate = useNavigate();
  const [cmp, setCmp] = useState(readCmp);
  const [cmpMsg, setCmpMsg] = useState("");
  const [lead, setLead] = useState(null);
  useEffect(() => {
    try { localStorage.setItem(CMP_KEY, JSON.stringify(cmp)); } catch { /* private mode: tray just won't persist */ }
  }, [cmp]);

  const cmpToggle = useCallback((pos) => {
    const cur = cmp;
    if (cur.includes(pos)) { setCmp(cur.filter((x) => x !== pos)); setCmpMsg(""); return; }
    if (cur.length >= CMP_MAX) {
      const out = data && data.byPos.get(cur[0]);
      setCmp([...cur.slice(1), pos]);
      setCmpMsg(`You can compare up to 3. Removed ${out ? out.name : "the oldest"}.`);
      return;
    }
    setCmp([...cur, pos]);
    setCmpMsg("");
  }, [cmp, data]);

  const openLead = useCallback((kind, inst = null) => setLead({ kind, inst }), []);
  const closeLead = useCallback(() => setLead(null), []);

  const cmpRecs = useMemo(() => (data ? cmp.map((p) => data.byPos.get(p)).filter(Boolean) : []), [cmp, data]);
  const value = useMemo(() => ({ data, cmp, cmpRecs, cmpToggle, openLead }), [data, cmp, cmpRecs, cmpToggle, openLead]);

  return (
    <Ctx.Provider value={value}>
      <div className="aib">
        {crumbs && <Crumbs crumbs={crumbs} />}
        {error ? (
          <div className="aib-error" role="alert">The institution directory could not be loaded. Please check your connection and refresh the page.</div>
        ) : !data ? (
          <div role="status" aria-label="Loading institutions" className="aib-loading">
            <div className="aib-skel" style={{ height: 220 }} />
            <div className="aib-skel" style={{ height: 110 }} />
            <div className="aib-skel" style={{ height: 110 }} />
            <span className="sr-only">Loading institutions…</span>
          </div>
        ) : (
          <>
            {children}
            <footer className="aib-foot">
              <span>Rankings: NIRF India Rankings 2025, Ministry of Education. Fees and courses are taken from official institution websites where verified; always confirm current details before applying.</span>
              <span style={{ whiteSpace: "nowrap" }}>© 2026 ShikshaCom · Empowerment Through Education</span>
            </footer>
          </>
        )}
      </div>

      {data && cmpRecs.length > 0 && !onCompareScreen && (
        <div role="region" aria-label="Compare tray" className="aib-tray">
          <div className="aib-tray-in">
            <b>Compare ({cmpRecs.length}/3)</b>
            {cmpRecs.map((r) => (
              <span key={r.pos} className="aib-tray-chip">
                {mono(r.name)} · {r.state}
                <button type="button" onClick={() => cmpToggle(r.pos)} aria-label={`Remove ${r.name} from compare`}>✕</button>
              </span>
            ))}
            {cmpMsg && <span role="status" className="aib-tray-msg">{cmpMsg}</span>}
            <span style={{ flex: 1 }} />
            <button type="button" className="aib-tray-go" onClick={() => navigate("/admission/india/compare")}>Compare now</button>
          </div>
        </div>
      )}

      {data && cmpRecs.length === 0 && !lead && (
        <button type="button" onClick={() => openLead("counsel")} className="aib-mob-cta">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
          Talk to counsellor
        </button>
      )}

      {lead && <LeadModal lead={lead} onClose={closeLead} />}
    </Ctx.Provider>
  );
}
