import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  X, Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, Check, ShieldCheck,
  Sparkles, GraduationCap, CalendarCheck, Users, Compass, MailCheck,
  RotateCw, AlertCircle, Presentation, Clock,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api from "../api/apiClient";
import GoogleButton, { googleSignInConfigured } from "./GoogleButton";
import { safeReturnPath } from "./returnTo";
import shikshaLogo from "../assets/Shiksha.png";
import "./AuthModal.css";

/* ════════════════════════════════════════════════════════════════
   AuthModal — the premium sign-up / log-in popup.

   Opened through useAuthModal().openAuth() (contexts/AuthModalContext.jsx).
   It is a complete auth surface, not a teaser that bounces to /register:

     signup   email · password · terms   → "check your inbox" (in the popup)
     login    email · password           → signed in, popup closes, the
                                           visitor carries on where they were
     google   either tab; a NEW Google address gets the one-checkbox consent
              step here too — consent is never inferred from the click.

   It reuses AuthContext's register / login / signInWithGoogle exactly as
   Register.jsx and Login.jsx do, and stashes the same sessionStorage keys
   (post_auth_redirect, post_verify_intent, post_verify_track) so the emailed
   verification link lands where the visitor was heading.
════════════════════════════════════════════════════════════════ */

const NEXT_KEY = "post_auth_redirect";
const INTENT_KEY = "post_verify_intent";
const TRACK_KEY = "post_verify_track";
const TRACKS = ["skill", "academy"];
const RESEND_COOLDOWN = 30;

/* Copy per reason. `subject` (a course, an expert…) is woven into the
   headline when the caller passes one. */
const REASONS = {
  enroll: {
    icon: GraduationCap,
    eyebrow: "One step from enrolling",
    title: (s) => (s ? <>Enrol in <em>{s}</em></> : <>Create your account to <em>enrol</em></>),
    lede: "Your free account holds your classes, notes and progress — in one place.",
    perks: [
      "Live classes with expert teachers",
      "Notes, quizzes and recordings for every subject",
      "Track your progress as you go",
    ],
  },
  book: {
    icon: CalendarCheck,
    eyebrow: "Almost booked",
    title: (s) => (s ? <>Book a session with <em>{s}</em></> : <>Book your <em>first session</em></>),
    lede: "Create a free account to pick a slot and confirm your booking.",
    perks: [
      "Choose a time that suits you",
      "Learn one-to-one, online or in person",
      "Message your expert before and after",
    ],
  },
  message: {
    icon: Users,
    eyebrow: "Start a conversation",
    title: (s) => (s ? <>Message <em>{s}</em></> : <>Send your first <em>message</em></>),
    lede: "Sign in so your conversation is saved and replies reach you.",
    perks: [
      "Ask questions before you book",
      "Every reply in one inbox",
      "Your details stay private",
    ],
  },
  community: {
    icon: Sparkles,
    eyebrow: "Join the community",
    title: () => <>Save, like and follow on <em>ShikshaCom</em></>,
    lede: "A free account keeps everything you save in your own library.",
    perks: [
      "Save documents to your library",
      "Follow authors, spaces and topics",
      "Ask and answer in the forum",
    ],
  },
  counselling: {
    icon: Compass,
    eyebrow: "Your career, mapped",
    title: () => <>Get <em>personal</em> guidance</>,
    lede: "Sign in to save your profile, matches and bookings.",
    perks: [
      "Talk to verified counsellors",
      "Save your career path and matches",
      "Pick up exactly where you left off",
    ],
  },
  live: {
    icon: Presentation,
    eyebrow: "Class is waiting",
    title: () => <>Join the <em>live class</em></>,
    lede: "Sign in so your teacher knows you’re here.",
    perks: [
      "Join from any device",
      "Raise your hand and ask questions",
      "Recordings when the class ends",
    ],
  },
  teach: {
    icon: Presentation,
    eyebrow: "Teach on ShikshaCom",
    title: () => <>Share what you <em>know</em></>,
    lede: "First, your account. You’ll set up teaching right after.",
    perks: [
      "Teach your craft or your subject",
      "Your own schedule and pricing",
      "Students across India",
    ],
  },
  default: {
    icon: Sparkles,
    eyebrow: "Welcome to ShikshaCom",
    title: () => <>Learn, practise and <em>grow</em></>,
    lede: "One free account to learn, practise and teach.",
    perks: [
      "Courses for every board and exam",
      "Skill development with real experts",
      "Career guidance and study abroad help",
    ],
  },
};

function readErr(err, fallback) {
  const raw = err?.message ?? err;
  if (raw instanceof Error) return raw.message;
  if (typeof raw === "string" && raw) return raw;
  return err?.response?.data?.detail || fallback;
}

function strength(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  if (pw.length < 8) return 1;
  return Math.max(1, Math.min(4, s));
}
const STRENGTH_LABEL = ["", "Too short", "Fair", "Good", "Strong"];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export default function AuthModal({
  mode: initialMode = "signup",
  reason = "default",
  subject = "",
  next,
  intent = "",
  track = "",
  onClose,
}) {
  const { login, register, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const uid = useId();

  const copy = REASONS[reason] || REASONS.default;
  const ReasonIcon = copy.icon;

  // view: "form" | "sent" | "consent"
  const [view, setView] = useState("form");
  const [mode, setMode] = useState(initialMode === "login" ? "login" : "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // "unverified" → offer a resend instead of a dead-end error
  const [errorKind, setErrorKind] = useState("");
  const [pendingGoogle, setPendingGoogle] = useState(null);
  const [sentTo, setSentTo] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [resendNote, setResendNote] = useState("");
  const [closing, setClosing] = useState(false);

  const dialogRef = useRef(null);
  const emailRef = useRef(null);
  const busyRef = useRef(false);
  busyRef.current = busy;

  /* ── close (animated) ── */
  const close = useCallback(() => {
    if (busyRef.current) return;
    setClosing(true);
    window.setTimeout(() => onClose?.(), 220);
  }, [onClose]);

  /* ── body scroll lock + restore focus to the trigger ── */
  useEffect(() => {
    const prevFocus = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (sbw > 0) document.body.style.paddingRight = `${sbw}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      if (prevFocus && typeof prevFocus.focus === "function") {
        try { prevFocus.focus({ preventScroll: true }); } catch { /* gone */ }
      }
    };
  }, []);

  /* ── Esc closes, Tab stays inside ── */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const els = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
        .filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [close]);

  /* ── focus the email field when the form shows ── */
  useEffect(() => {
    if (view !== "form") return;
    const t = window.setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(t);
  }, [view, mode]);

  /* ── resend cooldown tick ── */
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const switchMode = (m) => {
    if (busy || m === mode) return;
    setMode(m);
    setError(""); setErrorKind("");
  };

  /* Same stash Register.jsx does: registration ends in an EMAIL, so where to
     go afterwards must survive the round trip through the inbox. */
  const rememberIntent = () => {
    try {
      const target = safeReturnPath(next);
      if (target && target !== "/") sessionStorage.setItem(NEXT_KEY, target);
      if (intent) sessionStorage.setItem(INTENT_KEY, intent);
      const t = (track || "").trim().toLowerCase();
      if (TRACKS.includes(t)) sessionStorage.setItem(TRACK_KEY, t);
    } catch { /* unavailable */ }
  };

  /* Signed in. A multi-profile account still has to choose who is learning,
     so it goes through the picker carrying the destination; everyone else
     just carries on (or is taken to `next` if it is a different page). */
  const finishSignedIn = (data) => {
    const here = location.pathname + location.search + location.hash;
    const target = safeReturnPath(next);
    try { sessionStorage.removeItem(NEXT_KEY); } catch { /* noop */ }
    busyRef.current = false;
    onClose?.();
    if (intent === "teach") {
      navigate(`/become-a-teacher${TRACKS.includes(track) ? `?track=${track}` : ""}`);
      return;
    }
    if (data?.context === "account") {
      navigate("/pick-profile", { state: { from: target || here } });
      return;
    }
    if (target && target !== here) navigate(target);
  };

  /* ── email + password ── */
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
      finishSignedIn(data);
    } catch (err) {
      const msg = readErr(err, "Login failed. Check your email and password.");
      if (/verif/i.test(msg)) setErrorKind("unverified");
      setError(msg);
      setBusy(false);
    }
  };

  /* ── Google ── */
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
      finishSignedIn(res);
    } catch (err) {
      setError(readErr(err, "Google sign-in didn’t work. Try your email instead."));
      setBusy(false);
    }
  };

  /* ── resend verification (public, throttled server-side) ── */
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
  const domain = (sentTo.split("@")[1] || "").toLowerCase();
  const inboxUrl =
    domain === "gmail.com" || domain === "googlemail.com" ? "https://mail.google.com/mail/u/0/#inbox"
    : /^(outlook|hotmail|live|msn)\./.test(domain) ? "https://outlook.live.com/mail/"
    : /^yahoo\./.test(domain) ? "https://mail.yahoo.com/"
    : "";

  const titleId = `${uid}-title`;

  const TermsLabel = (
    <span>
      I agree to the{" "}
      <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms of Use</Link> and{" "}
      <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
    </span>
  );

  return createPortal(
    <div
      className={`sam-root${closing ? " is-closing" : ""}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <div
        className="sam-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
      >
        <button type="button" className="sam-close" onClick={close} aria-label="Close" disabled={busy}>
          <X size={18} strokeWidth={2.2} />
        </button>

        {/* ── LEFT: brand + context ── */}
        <aside className="sam-aside" aria-hidden={view !== "form" ? "true" : undefined}>
          <div className="sam-aside__glow" />
          <div className="sam-aside__rings" />
          <div className="sam-brand">
            <img src={shikshaLogo} alt="" />
            <span>ShikshaCom</span>
          </div>

          <div className="sam-aside__body">
            <span className="sam-eyebrow">
              <ReasonIcon size={14} strokeWidth={2.2} />
              {copy.eyebrow}
            </span>
            <h2 className="sam-aside__title">{copy.title(subject)}</h2>
            <p className="sam-aside__lede">{copy.lede}</p>

            <ul className="sam-perks">
              {copy.perks.map((p, i) => (
                <li key={p} style={{ animationDelay: `${180 + i * 80}ms` }}>
                  <span className="sam-perks__tick"><Check size={13} strokeWidth={3} /></span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="sam-trust">
            <span><ShieldCheck size={15} /> Secure sign-in</span>
            <span><Sparkles size={15} /> Free account</span>
            <span><Clock size={15} /> Under a minute</span>
          </div>
        </aside>

        {/* ── RIGHT: the form ── */}
        <section className="sam-panel">
          {view === "form" && (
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

              <h3 className="sam-heading" id={titleId}>
                {mode === "signup" ? "Create your free account" : "Welcome back"}
              </h3>
              <p className="sam-sub">
                {mode === "signup"
                  ? "Join in seconds — no card, no fuss."
                  : "Log in to pick up right where you left off."}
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
                      <Link to="/forgot-password" className="sam-link sam-link--sm" onClick={() => onClose?.()}>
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
                {mode === "signup" ? (
                  <>Already have an account?{" "}
                    <button type="button" className="sam-link" onClick={() => switchMode("login")}>Log in</button></>
                ) : (
                  <>New to ShikshaCom?{" "}
                    <button type="button" className="sam-link" onClick={() => switchMode("signup")}>Create a free account</button></>
                )}
              </p>
            </div>
          )}

          {view === "consent" && pendingGoogle && (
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
          )}

          {view === "sent" && (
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
          )}
        </section>
      </div>
    </div>,
    document.body,
  );
}
