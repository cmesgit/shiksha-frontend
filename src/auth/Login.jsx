import { useLocation, useNavigate } from "react-router-dom";
import { AuthShell } from "./AuthKit";
import AuthForm from "./AuthForm";

/* ════════════════════════════════════════════════════════════════
   Login — CLEAN single-account model (Netflix flow)

   You log in ONCE. Then the picker decides who you are.

       email + password → POST /accounts/login/
         · context "learner"  → student dashboard
         · context "teacher"  → teacher dashboard
         · context "account"  → /pick-profile  (multiple profiles, a PIN, or
                                 a teaching identity exists)

   App.jsx's /login route owns ALL of that routing: login() flips `loading`,
   which unmounts this component mid-sign-in, so nothing here may run after
   the await. That is also why this screen never navigates on success.

   REMOVED vs. the old flow: the role grid, the Learner|Teacher sub-choice,
   the pre-auth profile grid (an enumeration + child-privacy leak), the
   teacher-type picker and the admin 2FA stub. The ProfilePicker
   (/pick-profile) is the single switchboard for "who am I right now".

   2026-12-08 — Unified with sign-up.
   The two-step email-then-password form that used to live here is gone.
   /login, /register and the sign-up popup now render the same AuthForm, so
   all three have the same Google button, the same "not verified yet" resend
   and the same segmented Create account / Log in control. Switching that
   control here navigates to /register (carrying the typed email and the
   query string) rather than swapping the form in place, so the URL, the back
   button and bookmarks all keep meaning what they say.
════════════════════════════════════════════════════════════════ */

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const qs = location.search.replace(/^\?/, "");

  // Messages forwarded from signup / "identity added" / password-reset flows.
  const notice = location.state?.message || "";
  const params = new URLSearchParams(location.search);

  return (
    <AuthShell role="student" flowLabel="Log in" brandIcon="spark" loginIntro entry>
      <div className="sam-scope sam-page">
        {notice && <p className="sam-note sam-note--top" role="status">{notice}</p>}
        <AuthForm
          variant="page"
          initialMode="login"
          initialEmail={location.state?.email || ""}
          next={params.get("next") || ""}
          intent={params.get("intent") || ""}
          track={params.get("track") || ""}
          titleId="login-title"
          signupHref={`/register${qs ? `?${qs}` : ""}`}
          // Switching to "Create account" is a real page, not a tab: keep the
          // destination (?next=) and whatever was already typed.
          onModeChange={(mode, { email }) => {
            if (mode === "signup") {
              navigate(`/register${qs ? `?${qs}` : ""}`, { state: { email } });
            }
          }}
          // Signed in. App.jsx's /login route decides where to land; this
          // component is already unmounted by then.
        />
      </div>
    </AuthShell>
  );
}
