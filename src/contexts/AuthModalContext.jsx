import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

/* ════════════════════════════════════════════════════════════════
   AuthModalContext — the sign-up / log-in popup.

   Anything that needs an account ("Enrol now", "Book a session", Like,
   Save, Follow, the marketing "Create free account" CTAs) calls
   `openAuth(...)` instead of navigating away to /register or /login, so the
   visitor never loses the page they were on.

       const { openAuth } = useAuthModal();
       openAuth({ mode: "signup", reason: "enroll", subject: "Class 10 · CBSE",
                  next: "/courses?board=cbse&open=12" });

   Why the provider sits above <AuthLoader> (main.jsx)
   ───────────────────────────────────────────────────
   login() / signInWithGoogle() flip `loading` on while they re-bootstrap the
   session, and both AuthLoader and App swap their whole subtree for a
   spinner while that is true (except on "/"). A modal mounted anywhere under
   them would be unmounted mid-sign-in, taking its "Signing in…" state and
   the post-login redirect with it. Mounted here it survives; the page under
   it remounts at the same URL, which is harmless.

   LINKS TO /register, /login (and the retired /signup) open it too
   ─────────────────────────────────────────────────────────────────
   A capture-phase click listener turns any same-site <a href="/register…">
   or <a href="/login…"> into openAuth() for a signed-out visitor — the navbar, footer, homepage and
   About CTAs, and any CMS-edited href, without touching each one. It runs
   before React Router's <Link> handler, which skips navigation once
   defaultPrevented is set, while the link's own onClick (closing the mobile
   drawer, say) still runs. Modified clicks (new tab, etc.) are left alone,
   and so are links clicked ON an auth page, where the full page is the point.

   /register and /login still exist for direct links, emails and bookmarks.
════════════════════════════════════════════════════════════════ */

const AuthModal = lazy(() => import("../auth/AuthModal.jsx"));
// "Who's learning?" as a popup — what a multi-profile account sees after
// signing in through the popup, instead of being sent to /pick-profile.
const ProfilePickerModal = lazy(() => import("../pages/ProfilePickerModal.jsx"));

const AuthModalContext = createContext({
  openAuth: () => {},
  closeAuth: () => {},
  openProfilePicker: () => {},
});

export function AuthModalProvider({ children }) {
  // `opts` null = closed. A fresh object per open() re-keys the modal so a
  // second open never inherits the previous one's half-typed form.
  const [opts, setOpts] = useState(null);

  const openAuth = useCallback((o = {}) => {
    const here = typeof window !== "undefined"
      ? window.location.pathname + window.location.search + window.location.hash
      : "/";
    setOpts({ mode: "signup", reason: "default", next: here, ...o, _k: Date.now() });
  }, []);
  const closeAuth = useCallback(() => setOpts(null), []);

  // Profile picker popup: `null` = closed, else { next, _k }.
  const [picker, setPicker] = useState(null);
  const openProfilePicker = useCallback((o = {}) => {
    const here = typeof window !== "undefined"
      ? window.location.pathname + window.location.search + window.location.hash
      : "/";
    setPicker({ next: here, ...o, _k: Date.now() });
  }, []);
  const closeProfilePicker = useCallback(() => setPicker(null), []);

  const { isAuthenticated } = useAuth();
  useEffect(() => {
    if (isAuthenticated) return undefined;
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url;
      try { url = new URL(a.getAttribute("href"), window.location.href); } catch { return; }
      if (url.origin !== window.location.origin) return;
      const wantsLogin = /^\/login\/?$/.test(url.pathname);
      if (!wantsLogin && !/^\/(register|signup)\/?$/.test(url.pathname)) return;
      if (/^\/(login|register|signup|forgot-password|reset-password|verify-email|resend-verification)(\/|$)/.test(window.location.pathname)) return;
      e.preventDefault();
      const q = url.searchParams;
      const teach = q.get("intent") === "teach" || q.get("role") === "teacher";
      openAuth({
        mode: wantsLogin ? "login" : "signup",
        reason: teach ? "teach" : "default",
        ...(teach ? { intent: "teach" } : {}),
        ...(q.get("track") ? { track: q.get("track") } : {}),
        ...(q.get("next") ? { next: q.get("next") } : {}),
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [isAuthenticated, openAuth]);

  const value = useMemo(
    () => ({ openAuth, closeAuth, openProfilePicker }),
    [openAuth, closeAuth, openProfilePicker],
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      {opts && (
        <Suspense fallback={null}>
          <AuthModal
            key={opts._k}
            {...opts}
            onClose={closeAuth}
            onNeedsProfile={(next) => openProfilePicker({ next })}
          />
        </Suspense>
      )}
      {picker && (
        <Suspense fallback={null}>
          <ProfilePickerModal key={picker._k} next={picker.next} onClose={closeProfilePicker} />
        </Suspense>
      )}
    </AuthModalContext.Provider>
  );
}

export const useAuthModal = () => useContext(AuthModalContext);
