// PLACEMENT: src/counselling/AdmissionHelpModal.jsx   (NEW FILE)
//
// The lead-capture modal behind every "Get admission help" / "Request
// brochure" / "Talk to counsellor" control on BOTH the Admission Abroad
// board (claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga#artboard-e1ccdaae93d6)
// and the Admission in India v2 board. Shared because the field set is
// identical except for the country field and copy — see `domain` below.
//
// ── Why this exists ──────────────────────────────────────────────────
// Every one of these buttons was shipped as a <Link to="/counselling/
// counsellors">, on the (never checked) assumption that it just navigated.
// Clicking it on the real board — not screenshotting it — showed it opens
// this modal instead, on BOTH the university-card button and the header's
// global button, with copy variants sharing one field set:
//   * abroad, from a university: "Get admission help" / "...help you plan
//     your application to {University}."
//   * abroad, generic (header nav, country page): "Talk to a study abroad
//     counsellor" / "...a ShikshaCom counsellor will call you back."
//   * india, from an institution's "Request brochure": "Request brochure"
//     / "...send you {Institution}'s brochure and help with admissions."
//   * india, generic ("Talk to a counsellor"): "Talk to a counsellor" /
//     "...a ShikshaCom counsellor will call you back."
// `domain="india"` drops the Preferred country field (not meaningful for a
// domestic enquiry) and swaps "Course / study level" for the board's own
// "Course you're interested in" label.
//
// ── Where it submits ─────────────────────────────────────────────────
// There is no dedicated "admission help" endpoint, and none was built for
// this — `/api/content/contact/` (ContactMessage) already exists for
// exactly this shape: a public, unauthenticated, durable lead with a
// `topic=admissions` choice that fits verbatim. Only wrinkle: that model
// required email and left phone optional, the REVERSE of this form (mobile
// required, email optional). Fixed with one migration making
// ContactMessage.email blank=True — approved explicitly rather than
// shimmed around, see the commit. `role` is always sent as "student": the
// board's form never asks for it, and a student is overwhelmingly the
// likely sender of a study-abroad enquiry.
//
// `message` is composed from the fields the backend has no column for
// (preferred country, course/study level, which university) rather than
// inventing new ContactMessage columns for a two-field addition.

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { submitContactMessage } from "../api/contentApi";
import "./abx-guide.css";   // lead-modal styles (axg-lm-*), copied from the board

// The board's own validation (its submitLead): Indian mobile with an
// optional +91/91 prefix, spaces/dashes ignored, first digit 6-9. The backend
// does not enforce a phone format, so this is UX only.
const PHONE_RE = /^(\+?91)?[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdmissionHelpModal({ open, onClose, title, subtitle, defaultCountry = "", universityName, domain = "abroad" }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(defaultCountry);
  const [course, setCourse] = useState("");
  const [consent, setConsent] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const firstFieldRef = useRef(null);

  // Reset to a blank form each time the modal is freshly opened — a visitor
  // closing one university's form and opening another's should not see the
  // previous university's half-filled answers, only the new default country.
  useEffect(() => {
    if (open) {
      setName(""); setMobile(""); setEmail(""); setCourse("");
      setCountry(defaultCountry); setConsent(false); setErrMsg("");
      setDone(false);
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => firstFieldRef.current?.focus());
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open, defaultCountry]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrMsg("");

    const phone = mobile.replace(/[\s-]/g, "");
    if (!name.trim()) return setErrMsg("Please enter your full name.");
    if (!PHONE_RE.test(phone)) return setErrMsg("Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8 or 9).");
    if (email.trim() && !EMAIL_RE.test(email.trim())) return setErrMsg("Please check your email address.");
    if (!consent) return setErrMsg("Please tick the consent box so a counsellor can contact you.");

    const messageLines =
      domain === "india"
        ? [
            universityName
              ? `Brochure / admission help request for ${universityName}.`
              : "India admissions counsellor callback request.",
            `Course interested in: ${course.trim() || "Not specified"}.`,
          ]
        : [
            universityName
              ? `Study abroad admission help request for ${universityName}.`
              : "Study abroad counsellor callback request.",
            `Preferred country: ${country.trim() || "Not specified"}.`,
            `Course / study level: ${course.trim() || "Not specified"}.`,
          ];

    setSending(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.slice(-10),
        role: "student",
        topic: "admissions",
        message: messageLines.join(" "),
        consent: true,
      });
      setDone(true);
    } catch (err) {
      setErrMsg(
        err?.response?.status === 429
          ? "That's a lot of requests from this connection — please wait a little while and try again."
          : "Sorry — that couldn't be sent just now. Please try again in a moment."
      );
    } finally {
      setSending(false);
    }
  };

  return createPortal(
    <div className="axg-lm-mask" onClick={onClose}>
      <div className="axg-lm-box" role="dialog" aria-modal="true" aria-labelledby="ab-lead-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="axg-lm-x" onClick={onClose} aria-label="Close">✕</button>

        {done ? (
          <div className="axg-lm-done" role="status" aria-live="polite">
            <div aria-hidden="true" className="axg-lm-tick">✓</div>
            <h2 id="ab-lead-title" className="axg-lm-dh">Request received</h2>
            <p className="axg-lm-dp">
              {domain === "india" ? "A ShikshaCom counsellor" : "A ShikshaCom study abroad counsellor"} will contact you shortly.
            </p>
            <button type="button" className="axg-lm-close" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <h2 id="ab-lead-title" className="axg-lm-h">{title}</h2>
            <p className="axg-lm-p">{subtitle}</p>
            <form onSubmit={onSubmit} noValidate className="axg-lm-form">
              <div className="axg-lm-f">
                <label htmlFor="ab-name">Full name <span aria-hidden="true">*</span></label>
                <input id="ab-name" ref={firstFieldRef} autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="axg-lm-f">
                <label htmlFor="ab-phone">Mobile number <span aria-hidden="true">*</span></label>
                <input id="ab-phone" type="tel" inputMode="numeric" autoComplete="tel" required placeholder="10-digit Indian mobile"
                       value={mobile} onChange={(e) => setMobile(e.target.value)} aria-describedby="ab-phone-hint" />
                <span id="ab-phone-hint" className="axg-lm-hint">
                  We'll only use this to call you about {domain === "india" ? "admissions" : "study abroad admissions"}.
                </span>
              </div>
              <div className="axg-lm-f">
                <label htmlFor="ab-email">Email (optional)</label>
                <input id="ab-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {domain !== "india" && (
                <div className="axg-lm-f">
                  <label htmlFor="ab-country">Preferred country</label>
                  <input id="ab-country" value={country} onChange={(e) => setCountry(e.target.value)} />
                </div>
              )}
              <div className="axg-lm-f">
                <label htmlFor="ab-course">{domain === "india" ? "Course you're interested in" : "Course / study level"}</label>
                <input id="ab-course" value={course} onChange={(e) => setCourse(e.target.value)}
                       placeholder={domain === "india" ? "e.g. B.Tech Computer Science" : "e.g. MS Computer Science"} />
              </div>
              <label className="axg-lm-consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  I agree that ShikshaCom may contact me by phone, SMS, WhatsApp or email about
                  {domain === "india" ? " admissions" : " study abroad admissions"}, and I have read
                  the privacy policy. I can withdraw consent at any time.
                </span>
              </label>
              {errMsg && <div role="alert" className="axg-lm-err">{errMsg}</div>}
              <button type="submit" className="axg-lm-go" disabled={sending}>{sending ? "Submitting…" : "Submit"}</button>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
