import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, Check, MailCheck,
  RotateCw, AlertCircle,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api from "../api/apiClient";
import GoogleButton, { googleSignInConfigured } from "./GoogleButton";
import { safeReturnPath } from "./returnTo";
import "./AuthModal.css";

/* ════════════════════════════════════════════════════════════════
   AuthForm — the account form shared by the sign-up popup (AuthModal) and
   the /register page, so both get the same complete flow:

     signup   email · password (strength meter) · terms
              → "check your inbox" in place, with Open-my-inbox + resend
     login    email · password → onSignedIn(data)        (popup only)
     google   either mode; a NEW Google address gets a one-checkbox consent
              step here — consent is never inferred from the click.
     "registered but never verified" → an in-place resend, not a dead end.

   It reuses AuthContext's register / login / signInWithGoogle exactly as the
   old Register.jsx did, and stashes the same sessionStorage keys
   (post_auth_redirect, post_verify_intent, post_verify_track) so the emailed
   verification link lands where the visitor was heading.

   variant="modal"  tabs between Create account / Log in, switched in place
   variant="page"   the same two tabs, but switching navigates between
                    /register and /login so the URL keeps telling the truth
                    for bookmarks, the back button and emailed links. The
                    caller passes onModeChange to do that hop (carrying the
                    typed email across) — without it the page switches in
                    place like the popup.

   2026-12-08: /login no longer has a form of its own. Login.jsx, Register.jsx
   and AuthModal.jsx all render THIS component, so the password-strength
   meter, the "registered but never verified" resend, the Google consent step
   and the "check your inbox" screen exist once, not three times.
════════════════════════════════════════════════════════════════ */

const NEXT_KEY = "post_auth_redirect";
const INTENT_KEY = "post_verify_intent";
const TRACK_KEY = "post_verify_track";
const TRACKS = ["skill", "academy"];
const RESEND_COOLDOWN = 30;

function readErr(err, fallback) {
  const raw = err?.message ?? err;
  if (raw instanceof Error) return raw.message;
  if (typeof raw === "string" && raw) return raw;
  return err?.response?.data?.detail || fallback;
}

function strength(pw) {
  if (!pw) return 0;
  if (pw.length < 8) return 1;
  let s = 1;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}
const STRENGTH_LABEL = ["", "Too short", "Fair", "Good", "Strong"];

function inboxUrlFor(address) {
  const domain = (address.split("@")[1] || "").toLowerCase();
  if (domain === "gmail.com" || domain === "googlemail.com") return "https://mail.google.com/mail/u/0/#inbox";
  if (/^(outlook|hotmail|live|msn)\./.test(domain)) return "https://outlook.live.com/mail/";
  if (/^yahoo\./.test(domain)) return "https://mail.yahoo.com/";
  return "";
}

export default function AuthForm({
  variant = "modal",
  initialMode = "signup",
  initialEmail = "",
  next,
  intent = "",
  track = "",
  titleId,
  loginHref = "/login",
  signupHref = "/register",
  onSignedIn,
  onModeChange, // page variant: hop to the other route instead of swapping in place

  onBusyChange,
  onLeave, // the popup closes itself before following an in-app link
}) {
  const { login, register, signInWithGoogle } = useAuth();
  const isPage = variant === "page";

  // view: "form" | "sent" | "consent"
  const [view, setView] = useState("form");
  const [mode, setMode] = useState(initialMode === "login" ? "login" : "signup");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusyState] = useState(false);
  const [error, setError] = useState("");
  const [errorKind, setErrorKind] = useState(""); // "unverified" → offer a resend
  const [pendingGoogle, setPendingGoogle] = useState(null);
  const [sentTo, setSentTo] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [resendNote, setResendNote] = useState("");
  const emailRef = useRef(null);

  const setBusy = (v) => { setBusyState(v); onBusyChange?.(v); };

  useEffect(() => {
    if (view !== "form") return undefined;
    const t = window.setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(t);
  }, [view, mode]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const switchMode = (m) => {
    if (busy || m === mode) return;
    if (onModeChange) { onModeChange(m, { email }); return; }
    setMode(m);
    setError(""); setErrorKind("");
  };

  /* Registration ends in an EMAIL, so where to go afterwards must survive
     the round trip through the inbox. */
  const rememberIntent = () => {
    try {
      const target = safeReturnPath(next);
      if (target && target !== "/") sessionStorage.setItem(NEXT_KEY, target);
      if (intent) sessionStorage.setItem(INTENT_KEY, intent);
      const t = (track || "").trim().toLowerCase();
      if (TRACKS.includes(t)) sessionStorage.setItem(TRACK_KEY, t);
    } catch { /* unavailable */ }
  };

  const signedIn = (data) => {
    onBusyChange?.(false);
    onSignedIn?.(data);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setErrorKind("");
    const em = email.trim();
    if (!em) { setError("Enter your email address."); return; }
    if (!/^\S+@\S+\.\S+$/.test(em)) { setError("That email doesn’t look right."); return; }
    if (!password) { setError(mode === "signup" ? "Choose a password." : "Enter your password."); return; }

    if (mode === "signup") {
      if (password.length < 8) { setError("Use at least 8 characters for your password."); return; }
      if (!terms) { setError("Please accept the Terms of Use to continue."); return; }
      setBusy(true);
      try {
        rememberIntent();
        await register(em, password, true);
        setSentTo(em);
        setCooldown(RESEND_COOLDOWN);
        setView("sent");
      } catch (err) {
        // The backend tells "already registered" from "registered but never
        // verified" — they need different next steps, so don't flatten them.
        if (err?.code === "email_unverified") {
          setErrorKind("unverified");
          setError("This email is already registered but not verified yet.");
        } else {
          setError(readErr(err, "We couldn’t create your account. Please try again."));
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      const data = await login(em, password);
      signedIn(data);
    } catch (err) {
      const msg = readErr(err, "Login failed. Check your email and password.");
      if (/verif/i.test(msg)) setErrorKind("unverified");
      setError(msg);
      setBusy(false);
    }
  };

  const onGoogle = async (credential, consented = false) => {
    setError(""); setErrorKind("");
    setBusy(true);
    try {
      rememberIntent();
      const res = await signInWithGoogle(credential, consented);
      if (res?.unavailable) {
        setError("Google sign-in isn’t available right now. Use your email instead.");
        setBusy(false);
        return;
      }
      if (res?.needsConsent) {
        setPendingGoogle({ credential, email: res.email, name: res.name });
        setTerms(false);
        setView("consent");
        setBusy(false);
        return;
      }
      signedIn(res);
    } catch (err) {
      setError(readErr(err, "Google sign-in didn’t work. Try your email instead."));
      setBusy(false);
    }
  };

  const resend = async (addr) => {
    const target = (addr || email).trim().toLowerCase();
    if (!target || cooldown > 0) return;
    setResendNote("");
    try {
      await api.post("/accounts/resend-verification/", { email: target });
      setResendNote("Sent — check your inbox and spam folder.");
      setCooldown(RESEND_COOLDOWN);
      if (view !== "sent") { setSentTo(target); setView("sent"); }
    } catch (err) {
      setResendNote(readErr(err, "Couldn’t resend right now. Try again in a minute."));
    }
  };

  const pwScore = strength(password);
  const inboxUrl = inboxUrlFor(sentTo);

  const TermsLabel = (
    <span>
      I agree to the{" "}
      <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms of Use</Link> and{" "}
      <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
    </span>
  );

  if (view === "consent" && pendingGoogle) {
    return (
      <div className="sam-view sam-view--center" key="consent">
        <div className="sam-badge sam-badge--google" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="30" height="30">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
          </svg>
        </div>
        <h3 className="sam-heading" id={titleId}>
          {pendingGoogle.name ? `Hi ${pendingGoogle.name.split(" ")[0]}, one last thing` : "One last thing"}
        </h3>
        <p className="sam-sub">
          We’ll create your ShikshaCom account for <strong>{pendingGoogle.email}</strong>.
        </p>

        <label className="sam-check sam-check--card">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} disabled={busy} />
          <span className="sam-check__box"><Check size={12} strokeWidth={3.2} /></span>
          {TermsLabel}
        </label>

        {error && <div className="sam-alert" role="alert"><AlertCircle size={17} /><div>{error}</div></div>}

        <button
          type="button" className="sam-cta" disabled={busy || !terms}
          onClick={() => onGoogle(pendingGoogle.credential, true)}
        >
          {busy ? <><span className="sam-spin" />Creating your account…</> : <>Create my account<ArrowRight size={18} strokeWidth={2.4} /></>}
        </button>
        <button
          type="button" className="sam-ghost" disabled={busy}
          onClick={() => { setPendingGoogle(null); setError(""); setView("form"); }}
        >
          <ArrowLeft size={16} /> Use a different method
        </button>
      </div>
    );
  }

  if (view === "sent") {
    return (
      <div className="sam-view sam-view--center" key="sent">
        <div className="sam-badge sam-badge--mail" aria-hidden="true">
          <span className="sam-badge__pulse" />
          <MailCheck size={30} strokeWidth={1.9} />
        </div>
        <h3 className="sam-heading" id={titleId}>Check your inbox</h3>
        <p className="sam-sub">
          We sent a verification link to <strong>{sentTo}</strong>.
        </p>

        <ol className="sam-steps">
          <li><span>1</span>Open the email from ShikshaCom</li>
          <li><span>2</span>Tap <b>Verify my email</b></li>
          <li><span>3</span>You’re signed in and ready to go</li>
        </ol>

        {inboxUrl && (
          <a className="sam-cta" href={inboxUrl} target="_blank" rel="noopener noreferrer">
            Open my inbox <ArrowRight size={18} strokeWidth={2.4} />
          </a>
        )}

        <div className="sam-resend">
          <span>Didn’t get it? Check spam, or</span>
          <button type="button" className="sam-link" onClick={() => resend(sentTo)} disabled={cooldown > 0}>
            <RotateCw size={13} />
            {cooldown > 0 ? `resend in ${cooldown}s` : "resend the link"}
          </button>
        </div>
        {resendNote && <p className="sam-note" role="status">{resendNote}</p>}

        <button
          type="button" className="sam-ghost"
          onClick={() => { setView("form"); setMode("signup"); setPassword(""); setResendNote(""); }}
        >
          <ArrowLeft size={16} /> Use a different email
        </button>
      </div>
    );
  }

  return (
    <div className="sam-view" key={`form-${mode}`}>
      <div className="sam-tabs" role="tablist" aria-label="Account">
          <span className={`sam-tabs__pill${mode === "login" ? " is-right" : ""}`} aria-hidden="true" />
          <button
            type="button" role="tab" aria-selected={mode === "signup"}
            className={mode === "signup" ? "is-active" : ""}
            onClick={() => switchMode("signup")}
          >Create account</button>
          <button
            type="button" role="tab" aria-selected={mode === "login"}
            className={mode === "login" ? "is-active" : ""}
            onClick={() => switchMode("login")}
        >Log in</button>
      </div>

      {isPage
        ? <h1 className="sam-heading sam-heading--page" id={titleId}>
            {mode === "login"
              ? "Welcome back"
              : intent === "teach" ? "First, your account" : "Create your free account"}
          </h1>
        : <h3 className="sam-heading" id={titleId}>
            {mode === "signup" ? "Create your free account" : "Welcome back"}
          </h3>}
      <p className="sam-sub">
        {mode === "login"
          ? "Log in to pick up right where you left off."
          : intent === "teach"
            ? "Takes a minute. You’ll set up teaching right after."
            : "Join in seconds — no card, no fuss."}
      </p>

      {googleSignInConfigured() && (
        <>
          <div className="sam-google">
            <GoogleButton
              onCredential={(c) => onGoogle(c)}
              text={mode === "signup" ? "signup_with" : "continue_with"}
              disabled={busy}
            />
          </div>
          <div className="sam-or"><span>or use your email</span></div>
        </>
      )}

      <form onSubmit={submit} noValidate>
        <label className="sam-field">
          <span className="sam-field__label">Email</span>
          <span className="sam-input">
            <Mail size={17} className="sam-input__icon" />
            <input
              ref={emailRef}
              type="email" autoComplete="email" inputMode="email"
              placeholder="you@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              disabled={busy} required
            />
          </span>
        </label>

        <label className="sam-field">
          <span className="sam-field__row">
            <span className="sam-field__label">Password</span>
            {mode === "login" && (
              <Link to="/forgot-password" className="sam-link sam-link--sm" onClick={() => onLeave?.()}>
                Forgot password?
              </Link>
            )}
          </span>
          <span className="sam-input">
            <Lock size={17} className="sam-input__icon" />
            <input
              type={showPw ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
              value={password} onChange={(e) => setPassword(e.target.value)}
              disabled={busy} required minLength={mode === "signup" ? 8 : undefined}
            />
            <button
              type="button" className="sam-input__eye"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              aria-pressed={showPw} disabled={busy}
            >
              {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
          {mode === "signup" && password && (
            <span className={`sam-meter sam-meter--${pwScore}`} aria-live="polite">
              <span className="sam-meter__bars">
                {[1, 2, 3, 4].map((n) => <i key={n} className={n <= pwScore ? "on" : ""} />)}
              </span>
              <span className="sam-meter__label">{STRENGTH_LABEL[pwScore]}</span>
            </span>
          )}
        </label>

        {mode === "signup" && (
          <label className="sam-check">
            <input
              type="checkbox" checked={terms}
              onChange={(e) => setTerms(e.target.checked)} disabled={busy}
            />
            <span className="sam-check__box"><Check size={12} strokeWidth={3.2} /></span>
            {TermsLabel}
          </label>
        )}

        {error && (
          <div className="sam-alert" role="alert">
            <AlertCircle size={17} />
            <div>
              {error}
              {errorKind === "unverified" && (
                <button
                  type="button" className="sam-link sam-alert__action"
                  onClick={() => resend(email)} disabled={cooldown > 0}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend the verification email"}
                </button>
              )}
            </div>
          </div>
        )}

        <button type="submit" className="sam-cta" disabled={busy}>
          {busy ? (
            <><span className="sam-spin" />{mode === "signup" ? "Creating your account…" : "Signing you in…"}</>
          ) : (
            <>{mode === "signup" ? "Create free account" : "Log in"}<ArrowRight size={18} strokeWidth={2.4} /></>
          )}
        </button>
      </form>

      <p className="sam-switch">
        {isPage ? (
          mode === "signup"
            ? <>Already have an account? <Link className="sam-link" to={loginHref}>Log in</Link></>
            : <>New to ShikshaCom? <Link className="sam-link" to={signupHref}>Create a free account</Link></>
        ) : mode === "signup" ? (
          <>Already have an account?{" "}
            <button type="button" className="sam-link" onClick={() => switchMode("login")}>Log in</button></>
        ) : (
          <>New to ShikshaCom?{" "}
            <button type="button" className="sam-link" onClick={() => switchMode("signup")}>Create a free account</button></>
        )}
      </p>
    </div>
  );
}
