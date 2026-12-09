import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { resolveReturnPath } from "../auth/returnTo";
import {
  HOME_URL, LOGIN_URL, APP_DASHBOARD_URL,
  TEACHER_ACADEMY_URL, TEACHER_SKILL_URL,
  signupAddTrackUrl,
} from "../config/urls";
import ProfilePickerIllustration from "./ProfilePickerIllustration.jsx";
import "./ProfilePicker.css";

/* ════════════════════════════════════════════════════════════════
   ProfilePicker — the "who am I right now" switchboard.

   Learner tiles (people) + one Teaching tile (a mode). For teachers
   approved on BOTH tracks, choosing Teaching reveals a second step:
   pick the dashboard (Academy or Skill Dev). A track still in admin
   review shows an "In review" note; a track never applied for shows
   an "Apply" link that deep-links to the add-a-track signup.
════════════════════════════════════════════════════════════════ */

const TRACK_NAME = { academy: "Academy", skill: "Skill Dev" };
const ALL_TRACKS = ["academy", "skill"];
const readPendingReturn = (from) => {
  let stored = null;
  try { stored = sessionStorage.getItem("post_auth_redirect"); } catch { /* unavailable */ }
  return resolveReturnPath(from, stored);
};
const clearPendingReturn = () => {
  try { sessionStorage.removeItem("post_auth_redirect"); } catch { /* unavailable */ }
};

const Avatar = ({ profile }) => {
  if (profile.avatar_type === "image" && profile.avatar) {
    return <img className="pp-avatar" src={profile.avatar} alt="" />;
  }
  const initial = (profile.display_name || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="pp-avatar pp-avatar-fallback">
      {profile.avatar_type === "emoji" && profile.avatar ? profile.avatar : initial}
    </div>
  );
};

/* `variant="modal"` is the popup form (ProfilePickerModal.jsx, opened by the
   sign-in popup for a multi-profile account). It must not leave the page the
   person was on: a learner choice — or a teaching one, when there is a page
   to return to — finishes IN PLACE at `returnTo` with no full reload, and
   `onDone` closes the popup. The page form (/pick-profile) is unchanged. */
const ProfilePicker = ({ variant = "page", returnTo = null, onDone = null }) => {
  const isModal = variant === "modal";
  const location = useLocation();
  const navigate = useNavigate();
  const {
    profiles, teacherInfo, context, isAuthenticated, loading,
    selectProfile, enterTeacherMode, setProfilePin,
  } = useAuth();

  const [pinFor, setPinFor]   = useState(null); // profile id awaiting a PIN
  const [pin, setPin]         = useState("");
  const [busy, setBusy]       = useState(false);
  const [error, setError]     = useState("");
  const [forgotFor, setForgotFor] = useState(null); // profile id resetting its PIN
  const [resetPin, setResetPin]   = useState("");
  const [resetPw, setResetPw]     = useState("");
  const [leaving, setLeaving] = useState(null); // label shown during fade-out before redirect

  // Teacher-mode: reveal password, then (if 2 approved tracks) choose a dashboard.
  // Only revealed when the server tells us this account has a teaching PIN.
  const [teachPinVisible, setTeachPinVisible] = useState(false);
  const [teachPin, setTeachPin]               = useState("");
  const [chooseTrack, setChooseTrack]       = useState(false);

  const approved = teacherInfo?.approved_tracks || [];
  const pending  = teacherInfo?.pending_tracks  || [];

  // Per-track status straight from the backend (serialize_teacher sends
  // `tracks: {academy, skill}`), rather than inferring it from approved/pending.
  // The old `locked` list was "everything neither approved nor pending", which
  // swallowed REJECTED into the same bucket as never-applied — so a rejected
  // applicant was cheerfully shown "+ Apply for Academy" with no hint they had
  // been rejected, let alone why, even though academy_rejection_reason is
  // already in this payload and was read by nothing in the app.
  const tracks   = teacherInfo?.tracks || {};
  const rejected = ALL_TRACKS.filter((t) => tracks[t] === "rejected");

  // Mirrors TeacherProfile.can_apply_track (accounts/models.py) exactly:
  // either track may be added whenever it is not already held.
  //
  // UPDATED 2026-09-06 alongside the backend. This used to encode the
  // asymmetric rule — a Guest expert could add Academy, but a Faculty account
  // could never add Skill Dev. That rule was policy only and has been removed;
  // leaving this mirror behind would have hidden a now-valid "+ Apply for
  // Skill Dev" link from every faculty account, which is the same drift in the
  // opposite direction that the original comment here was warning about.
  const held      = (t) => tracks[t] === "pending" || tracks[t] === "approved";
  const canApply  = (t) => !held(t);
  const appliable = ALL_TRACKS.filter((t) => !held(t) && tracks[t] !== "rejected" && canApply(t));

  // Bounce out if there's no account session, or a context is already chosen.
  useEffect(() => {
    if (isModal) {
      // The popup's own choice handlers finish it; here only close it if the
      // session went away underneath (signed out in another tab).
      if (!loading && !isAuthenticated) onDone?.();
      return;
    }
    if (loading || busy || leaving) return;
    if (!isAuthenticated) {
      window.location.href = LOGIN_URL;
    } else if (context === "learner") {
      // Selecting a profile bootstraps the app and remounts this route. The
      // destination must survive that remount instead of falling back to the
      // dashboard before the selection handler's own redirect can run.
      const destination = readPendingReturn(location.state?.from);
      clearPendingReturn();
      window.location.href = destination || APP_DASHBOARD_URL;
    } else if (context === "teacher") {
      // Route by the track actually in context — not always Academy — so a
      // Skill-Dev-only expert returning here (e.g. via back navigation) with
      // a track already chosen lands back on their own dashboard.
      window.location.href = teacherInfo?.active_track === "skill"
        ? TEACHER_SKILL_URL : TEACHER_ACADEMY_URL;
    }
  }, [isModal, onDone, loading, busy, leaving, isAuthenticated, context, teacherInfo, location.state]);

  // A profile/track choice ends in a full-page navigation. Play a short
  // fade-out + "Opening…" state first so the hard jump doesn't feel abrupt.
  const fadeThenGo = (url, label, clearReturn = false) => {
    setLeaving(label || "Opening…");
    window.setTimeout(() => {
      if (clearReturn) clearPendingReturn();
      window.location.href = url;
    }, 340);
  };
  // Popup: close, then go to the destination inside the app (if it isn't
  // where we already are). Same short "Opening…" beat as the page form.
  const finishInPlace = (path, label) => {
    setLeaving(label || "Opening…");
    window.setTimeout(() => {
      clearPendingReturn();
      onDone?.();
      const here = window.location.pathname + window.location.search + window.location.hash;
      if (path && path !== here) navigate(path);
    }, 340);
  };
  const modalReturn = isModal ? readPendingReturn(returnTo) : null;

  // Honour wherever the user was actually headed before landing here (e.g.
  // Enroll.jsx's learner-context gate sends them here to pick/create a
  // profile, then wants them back at /enroll/:courseId) — same safety rule
  // as App.jsx's LoginRedirect: only a same-site path, never an auth/gate
  // page loop. Falls back to the external student-dashboard app otherwise.
  const goLearner = (name) =>
    modalReturn
      ? finishInPlace(modalReturn, name ? `Opening ${name}'s space…` : "Opening…")
      : fadeThenGo(
      readPendingReturn(location.state?.from) || APP_DASHBOARD_URL,
      name ? `Opening ${name}'s space…` : "Opening…",
      true
    );
  const goTeacherTrack = (track) =>
    modalReturn
      ? finishInPlace(modalReturn, `Opening ${TRACK_NAME[track]}…`)
      : fadeThenGo(
      track === "academy" ? TEACHER_ACADEMY_URL : TEACHER_SKILL_URL,
      `Opening ${TRACK_NAME[track]}…`
    );

  // Forgot PIN → reset with the account password (no old PIN), then open.
  const resetAndGo = async (profile) => {
    setError("");
    if (!/^\d{4,6}$/.test(resetPin)) { setError("PIN must be 4–6 digits."); return; }
    if (!resetPw) { setError("Enter your account password."); return; }
    setBusy(true);
    try {
      await setProfilePin(profile.id, resetPin, resetPw);
      await selectProfile(profile.id, resetPin);
      goLearner(profile.display_name);
    } catch (err) {
      setError(err?.message || "Could not reset the PIN.");
      setBusy(false);
    }
  };

  const choose = async (profile) => {
    setError("");
    if (profile.requires_pin && pinFor !== profile.id) {
      setPinFor(profile.id);
      setForgotFor(null);
      setPin("");
      return;
    }
    setBusy(true);
    try {
      await selectProfile(profile.id, profile.requires_pin ? pin : undefined);
      goLearner(profile.display_name);
    } catch (err) {
      setError(err?.message || "Could not open that profile.");
      setBusy(false);
    }
  };

  // With two approved tracks the click opens the dashboard chooser; otherwise
  // it enters the single approved track directly.
  //
  // CHANGED 2026-09-06: this used to reveal an account-password field on the
  // first click and require it on the second — two clicks and a password to
  // reach your own timetable. Entry is now attempted with no PIN, and the PIN
  // field appears only if the server says one is set (`bad_pin`). An account
  // without a teaching PIN, which is the default, opens in one click.
  const teach = async () => {
    setError("");
    if (approved.length === 0) {
      setError(pending.length
        ? "Your teacher application is still in review."
        : rejected.length
          ? (teacherInfo?.academy_rejection_reason
              ? `Your application wasn't approved: ${teacherInfo.academy_rejection_reason}`
              : "Your teaching application wasn't approved.")
          : "No approved teaching track yet.");
      return;
    }
    if (approved.length >= 2 && !chooseTrack) { setChooseTrack(true); return; }
    // If the PIN field is already showing, the user is answering the prompt.
    if (teachPinVisible && !teachPin) return;
    await doEnterTeacher(approved[0]);
  };

  const doEnterTeacher = async (track) => {
    setBusy(true);
    try {
      const result = await enterTeacherMode(teachPin, track);
      if (result?.badPin) {
        // Either the silent first attempt discovering a PIN exists, or a
        // genuinely wrong one. Distinguished by whether we had already asked.
        setError(teachPinVisible ? "Incorrect PIN." : "");
        setTeachPinVisible(true);
        setTeachPin(""); setBusy(false);
        return;
      }
      if (result?.needsSignup)  { setError("No teacher identity found on this account."); setBusy(false); return; }
      if (result?.notApproved)  { setError("Your teacher account is awaiting approval."); setBusy(false); return; }
      if (result?.trackPending) { setError("That track is still in review."); setBusy(false); return; }
      if (result?.trackLocked)  { setError("You haven't been assigned to that track yet."); setBusy(false); return; }
      goTeacherTrack(track);
    } catch (err) {
      setError(err?.message || "Couldn't open your teaching dashboard.");
      setTeachPin(""); setBusy(false);
    }
  };

  const teacherSubtitle = () => {
    if (approved.length >= 2) return "Academy + Skill Dev";
    if (approved.length === 1) return TRACK_NAME[approved[0]];
    if (pending.length) return `${TRACK_NAME[pending[0]]} — in review`;
    if (rejected.length) return `${TRACK_NAME[rejected[0]]} — not approved`;
    return "Teaching";
  };

  // While the account session resolves, show a calm loader instead of a
  // flash of an empty "Who's learning?" grid that then pops full.
  if (loading || !isAuthenticated || context === "learner" || context === "teacher") {
    return (
      <div className={`pp-container${isModal ? " pp-container--modal" : ""}`}>
        <div className="pp-loading">
          <div className="pp-spinner" />
          <p>{leaving || "Loading…"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`pp-container${isModal ? " pp-container--modal" : ""}${leaving ? " pp-container--leaving" : ""}`}>
      {leaving && (
        <div className="pp-leaving" role="status" aria-live="polite">
          <div className="pp-spinner" />
          <p>{leaving}</p>
        </div>
      )}
      <div className="pp-inner">
        <ProfilePickerIllustration />
        <h1 className="pp-title pp-fade-in" id={isModal ? "pp-modal-title" : undefined}>Who&apos;s learning?</h1>

        {error && <p className="pp-error pp-fade-in">{error}</p>}

        <div className="pp-grid">
          {profiles.map((p, i) => (
            <div
              key={p.id}
              className="pp-card pp-card--enter"
              style={{ animationDelay: `${i * 55}ms` }}
            >
              <button
                type="button"
                className="pp-card-btn"
                disabled={busy}
                onClick={() => choose(p)}
              >
                <Avatar profile={p} />
                <span className="pp-name">{p.display_name}</span>
                {p.relationship === "DEPENDENT" && <span className="pp-tag">Child</span>}
                {p.requires_pin && <span className="pp-lock">🔒</span>}
              </button>

              {pinFor === p.id && p.requires_pin && forgotFor !== p.id && (
                <div className="pp-pin-row pp-reveal">
                  <input
                    className="pp-pin"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="PIN"
                    value={pin}
                    autoFocus
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => e.key === "Enter" && choose(p)}
                    disabled={busy}
                  />
                  <button className="pp-pin-go" disabled={busy || pin.length < 4} onClick={() => choose(p)}>
                    Go
                  </button>
                  <button type="button" className="pp-forgot"
                    onClick={() => { setForgotFor(p.id); setResetPin(""); setResetPw(""); setError(""); }}>
                    Forgot PIN?
                  </button>
                </div>
              )}

              {forgotFor === p.id && (
                <div className="pp-pin-row pp-reveal" style={{ flexWrap: "wrap", gap: 8, width: "min(240px, 78vw)" }}>
                  <input
                    className="pp-pin" inputMode="numeric" maxLength={6} placeholder="New PIN"
                    value={resetPin} autoFocus disabled={busy}
                    onChange={(e) => setResetPin(e.target.value.replace(/\D/g, ""))}
                  />
                  <input
                    className="pp-pin" type="password" autoComplete="current-password"
                    placeholder="Account password" value={resetPw} disabled={busy}
                    style={{ letterSpacing: "normal" }}
                    onChange={(e) => setResetPw(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && resetAndGo(p)}
                  />
                  <button className="pp-pin-go" disabled={busy} onClick={() => resetAndGo(p)}>
                    Reset &amp; open
                  </button>
                  <button type="button" className="pp-forgot" onClick={() => setForgotFor(null)}>
                    Back
                  </button>
                </div>
              )}
            </div>
          ))}

          {teacherInfo && (
            <div
              className="pp-card pp-card--enter"
              style={{ animationDelay: `${profiles.length * 55}ms` }}
            >
              <button
                type="button"
                className="pp-card-btn pp-teach"
                disabled={busy}
                onClick={teach}
              >
                <div className="pp-avatar pp-avatar-fallback pp-teach-avatar">T</div>
                <span className="pp-name">Teaching</span>
                <span className="pp-tag">{teacherSubtitle()}</span>
              </button>

              {/* Shown only when this account has a teaching PIN set. */}
              {teachPinVisible && !chooseTrack && (
                <div className="pp-reveal">
                  <p className="pp-teach-hint">
                    Enter your teaching PIN to open your teaching dashboard.
                  </p>
                  <div className="pp-pin-row">
                  <input
                    className="pp-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="off"
                    placeholder="4–6 digits"
                    value={teachPin}
                    autoFocus
                    onChange={(e) => setTeachPin(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => e.key === "Enter" && teach()}
                    disabled={busy}
                  />
                  <button
                    className="pp-pin-go"
                    disabled={busy || !/^\d{4,6}$/.test(teachPin)}
                    onClick={teach}
                  >
                    {approved.length >= 2 ? "Next" : "Go"}
                  </button>
                  </div>
                </div>
              )}

              {/* Step 2 (both tracks): choose which dashboard */}
              {chooseTrack && (
                <div className="pp-track-choose pp-reveal">
                  <p className="pp-track-choose__label">Open which dashboard?</p>
                  {approved.map((t) => (
                    <button key={t} className="pp-track-btn" disabled={busy}
                      onClick={() => doEnterTeacher(t)}>
                      {TRACK_NAME[t]}
                    </button>
                  ))}
                </div>
              )}

              {/* Track still in admin review */}
              {pending.map((t) => (
                <p key={t} className="pp-track-note">{TRACK_NAME[t]} — in review</p>
              ))}

              {/* Rejected → say so, and say why. The reason ships in
                  teacherInfo.academy_rejection_reason and used to be shown
                  nowhere, so a rejected applicant saw only "+ Apply" again. */}
              {rejected.map((t) => (
                <div key={t} className="pp-track-note pp-track-note--rejected">
                  <strong>{TRACK_NAME[t]} — not approved</strong>
                  {t === "academy" && teacherInfo?.academy_rejection_reason && (
                    <span className="pp-track-reason">{teacherInfo.academy_rejection_reason}</span>
                  )}
                  {canApply(t) && (
                    <a className="pp-track-apply" href={signupAddTrackUrl(t)}>
                      Apply again with updated details
                    </a>
                  )}
                </div>
              ))}

              {/* Track never applied for AND allowed → add-a-track signup */}
              {appliable.map((t) => (
                <a key={t} className="pp-track-apply" href={signupAddTrackUrl(t)}>
                  + Apply for {TRACK_NAME[t]}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePicker;
