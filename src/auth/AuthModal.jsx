import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  X, Check, ShieldCheck, Sparkles, GraduationCap, CalendarCheck, Users,
  Compass, Presentation, Clock,
} from "lucide-react";
import AuthForm from "./AuthForm";
import { safeReturnPath } from "./returnTo";
import shikshaLogo from "../assets/Shiksha.png";
import "./AuthModal.css";

/* ════════════════════════════════════════════════════════════════
   AuthModal — the premium sign-up / log-in popup.

   Opened through useAuthModal().openAuth() (contexts/AuthModalContext.jsx).
   This file is the SHELL — overlay, brand panel, focus trap, scroll lock and
   what happens once someone is signed in. The form itself (sign up, log in,
   Google consent, "check your inbox") is AuthForm, shared with /register.
════════════════════════════════════════════════════════════════ */

const NEXT_KEY = "post_auth_redirect";
const TRACKS = ["skill", "academy"];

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
  // Multi-profile account: open the "Who's learning?" popup over the current
  // page instead of navigating to the full /pick-profile page.
  onNeedsProfile,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const uid = useId();
  const titleId = `${uid}-title`;

  const copy = REASONS[reason] || REASONS.default;
  const ReasonIcon = copy.icon;

  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef(null);
  const busyRef = useRef(false);
  useEffect(() => { busyRef.current = busy; }, [busy]);

  const close = useCallback(() => {
    if (busyRef.current) return;
    setClosing(true);
    window.setTimeout(() => onClose?.(), 220);
  }, [onClose]);

  /* body scroll lock + restore focus to the trigger */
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

  /* Esc closes, Tab stays inside */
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
      if (onNeedsProfile) onNeedsProfile(target || here);
      else navigate("/pick-profile", { state: { from: target || here } });
      return;
    }
    if (target && target !== here) navigate(target);
  };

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
        <aside className="sam-aside">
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
          <AuthForm
            variant="modal"
            initialMode={initialMode}
            next={next}
            intent={intent}
            track={track}
            titleId={titleId}
            onBusyChange={setBusy}
            onSignedIn={finishSignedIn}
            onLeave={() => onClose?.()}
          />
        </section>
      </div>
    </div>,
    document.body,
  );
}
