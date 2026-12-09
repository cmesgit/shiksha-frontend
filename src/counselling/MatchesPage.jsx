// PLACEMENT: src/counselling/MatchesPage.jsx   (NEW FILE — landing/frontend app)
//
// Workflow screen 4 — COUNSELLOR MATCHES: recommended counsellors with a
// match percentage and the ranked reasons behind it (straight from the
// backend's rule engine). Signed-out visitors and incomplete profiles
// see the public directory instead, with a nudge to complete the profile.

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import { getCounsellors, getMatches, getSlots } from "../api/counselling";
import { StarIc } from "./ccIcons";
import { submitContactMessage } from "../api/contentApi";
import JoinCounsellorLink from "./JoinCounsellorLink";
import CounsellingShell, { initialsOf, gradOf, matchPercent, EXPERIENCE_LABELS } from "./CounsellingShell";

// Same validation AdmissionHelpModal.jsx uses -- the backend (ContactMessage)
// does not enforce an email format itself, so this is UX only.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The directory's empty state (no counsellors onboarded yet) used to be a
// dead end: a sentence and a link, no way to ask to be told when one joins.
// There is no "counsellor" board/course row to hang a BoardNotifyRequest /
// CourseNotifyRequest off, so this reuses the same ContactMessage endpoint
// AdmissionHelpModal.jsx already repurposes for counselling leads --
// topic="admissions" is the convention that modal established for "talk to
// a counsellor" requests with no dedicated backend model of their own.
function CounsellorAlertForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setFailed("");

    const next = {};
    if (!name.trim()) next.name = true;
    if (!EMAIL_RE.test(email.trim())) next.email = true;
    if (!consent) next.consent = true;
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: "",
        role: "student",
        topic: "admissions",
        message: "Alert me when a counsellor is available — requested from the empty counsellor directory.",
        consent: true,
      });
      setDone(true);
    } catch (err) {
      setFailed(
        err?.response?.status === 429
          ? "That's a lot of requests from this connection — please wait a little while and try again."
          : "Sorry — that couldn't be sent just now. Please try again in a moment."
      );
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="cns-alert cns-alert-done" role="status" aria-live="polite">
        <span aria-hidden="true">✓</span> Thanks — we'll email {email} as soon as a counsellor is available.
      </div>
    );
  }

  return (
    <form className="cns-alert" onSubmit={onSubmit} noValidate>
      <p className="cns-alert-title">Alert me when a counsellor is available</p>
      <div className="cns-alert-row">
        <input
          value={name} onChange={(e) => setName(e.target.value)}
          type="text" placeholder="Your name" autoComplete="name"
          className={`sc-input${errors.name ? " cns-err" : ""}`}
        />
        <input
          value={email} onChange={(e) => setEmail(e.target.value)}
          type="email" placeholder="you@email.com" autoComplete="email"
          className={`sc-input${errors.email ? " cns-err" : ""}`}
        />
        <button className="sc-btn sm" type="submit" disabled={sending}>
          {sending ? "Sending…" : "Notify me"}
        </button>
      </div>
      <label className={`cns-alert-consent${errors.consent ? " cns-err" : ""}`}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>I agree ShikshaCom may email me about this.</span>
      </label>
      {(errors.name || errors.email) && (
        <small className="cns-alert-errtx">Please enter your name and a valid email address.</small>
      )}
      {failed && <small className="cns-alert-errtx">{failed}</small>}
    </form>
  );
}

export default function MatchesPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { openAuth } = useAuthModal();
  const [rows, setRows] = useState(null);      // [{counselor, match_score?, reasons?}]
  const [mode, setMode] = useState("loading"); // matched | directory
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    const run = async () => {
      try {
        if (isAuthenticated) {
          const d = await getMatches();
          if (!live) return;
          if (d.intake_complete) {
            setRows(d.results || []);
            setMode("matched");
            return;
          }
        }
        const d = await getCounsellors();
        if (!live) return;
        setRows((d.results || []).map((c) => ({ counselor: c })));
        setMode("directory");
      } catch {
        if (live) setError("Couldn't load counsellors — please refresh.");
      }
    };
    if (!authLoading) run();
    return () => { live = false; };
  }, [isAuthenticated, authLoading]);

  // The board's "Available" badge, made true: the first real open slot in
  // the next week, from the slots endpoint (same rule as the landing page).
  const [nextFree, setNextFree] = useState({});
  useEffect(() => {
    if (!rows?.length) return undefined;
    let live = true;
    rows.forEach(({ counselor: c }) => getSlots(c.id, 7)
      .then((r) => live && setNextFree((m) => ({ ...m, [c.id]: (r.slots || [])[0] || false })))
      .catch(() => {}));
    return () => { live = false; };
  }, [rows]);

  const maxScore = mode === "matched" && rows?.length
    ? Math.max(...rows.map((r) => r.match_score || 0))
    : 0;

  const goWizard = () => (isAuthenticated
    ? navigate("/counselling/profile")
    : openAuth({ reason: "counselling", next: "/counselling/profile" }));

  // Markup is the v3 board's MATCHES / DIRECTORY block, element for element.
  return (
    <CounsellingShell crumb=" / Counsellors" step="matches" board>
      <div className="sc-h2row" style={{ marginTop: "0" }}>
        <div>
          <h1 className="sc-h1">{mode === "matched" ? "Your recommended counsellors" : "Counsellor directory"}</h1>
        </div>
      </div>
      {mode !== "matched" && (
        <div className="sc-matchbar">
          <div><b>Get counsellors ranked for you</b><span>Build a quick career profile to see match scores and the reasons behind them.</span></div>
          <button className="sc-btn sm" onClick={goWizard} style={{ borderRadius: "10px" }}>Build my profile →</button>
        </div>
      )}

      {error && <div className="sc-error">{error}</div>}

      {rows === null ? (
        <div className="sc-grid3" style={{ marginTop: "18px" }}>
          {[0, 1, 2].map((i) => <div key={i} className="sc-skel" style={{ height: 230 }} />)}
        </div>
      ) : rows.length === 0 ? (
        // Not on the board, which always has demo counsellors to show.
        <div className="sc-empty" style={{ marginTop: 18 }}>
          Counsellors are onboarding right now — check back soon, or{" "}
          <Link to="/counselling/india" style={{ color: "#1b9c85", fontWeight: 700 }}>read the guides</Link>{" "}
          meanwhile.
          <CounsellorAlertForm />
          <JoinCounsellorLink />
        </div>
      ) : (
        <div className="sc-grid3" style={{ marginTop: "18px" }}>
          {rows.map(({ counselor: c, match_score }) => {
            const pct = mode === "matched" ? matchPercent(match_score, maxScore) : null;
            const free = nextFree[c.id];
            return (
              <div key={c.id} className="lms-cslr"><div className="lms-cslr-b sc-cslr">
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
                  <div className="sc-cslr-head">
                    <span className="sc-avatar" style={{ background: gradOf(c.display_name) }}>
                      {c.photo_url ? <img src={c.photo_url} alt="" /> : <span className="sc-interp">{initialsOf(c.display_name)}</span>}
                    </span>
                    <div>
                      <div className="sc-cslr-name"><span className="sc-interp">{c.display_name}</span></div>
                      <div className="sc-cslr-meta"><span className="sc-interp">{c.qualifications || EXPERIENCE_LABELS[c.years_experience] || "Counsellor"}</span></div>
                    </div>
                  </div>
                  {mode === "matched" && (
                    <div className="sc-matchpct"><b><span className="sc-interp">{pct !== null ? `${pct}%` : "New"}</span></b><span>match</span></div>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "10px 0", borderTop: "1px solid rgba(18,45,30,.07)", borderBottom: "1px solid rgba(18,45,30,.07)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <StarIc />
                    <span style={{ font: "700 12.5px 'Poppins',sans-serif", color: "#14201a" }}><span className="sc-interp">{Number(c.avg_rating) > 0 ? Number(c.avg_rating).toFixed(1) : "New"}</span></span>
                  </div>
                  <span style={{ font: "400 11.5px 'Poppins',sans-serif", color: "#8a9e82" }}><span className="sc-interp">{c.session_count || 0}</span>+ sessions</span>
                  {free !== undefined && (
                    <span style={{ marginLeft: "auto", font: "600 10.5px 'Poppins',sans-serif", color: free ? "#0d7a67" : "#8a9e82", background: free ? "rgba(13,122,103,.09)" : "rgba(18,45,30,.05)", borderRadius: "100px", padding: "3px 9px", whiteSpace: "nowrap" }}>
                      {free ? "Available" : "Booked up this week"}
                    </span>
                  )}
                </div>
                <div className="sc-tags">
                  {(c.specializations || []).slice(0, 3).map((t) => <span key={t.id} className="sc-badge teal"><span className="sc-interp">{t.name}</span></span>)}
                </div>
                <div className="sc-cslr-actions">
                  <Link className="sc-btn green sm" to={`/counselling/counsellors/${c.id}`} style={{ borderRadius: "10px" }}>View profile &amp; book</Link>
                </div>
              </div></div>
            );
          })}
        </div>
      )}
    </CounsellingShell>
  );
}
