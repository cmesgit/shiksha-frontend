import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AuthShell } from "./AuthKit";
import AuthForm from "./AuthForm";

/* ════════════════════════════════════════════════════════════════
   Register — account-first signup. ONE screen, three fields.

   WHAT THIS REPLACES
   ──────────────────
   `Signup.jsx` opens by asking "are you a student or a teacher?" — a
   decision taken BEFORE the account exists, which is why every later
   combination had to be handled as a signup variant and why the backend
   serializer grew eight branching cases. A brand-new student passed through
   8 screens to reach the product; a faculty applicant, 12 and then a wait.

   Here nobody chooses a role. Everyone who registers is a learner, and
   teaching is added later from inside the product, where the person has
   context and is already authenticated. Signup itself is:

       email · password · terms          → check your inbox
       click the emailed link            → signed in, already on the dashboard

   Three screens, and the third is an email client.

   ?intent=teach
   ─────────────
   The "Teach with us" funnel must not be lost just because signup no longer
   forks. The parameter rides through registration and is stashed for the
   post-verification landing to pick up, so someone who arrived wanting to
   teach is offered the application immediately after verifying instead of
   being dropped on a learner dashboard.

   2026-12-08: the form is now AuthForm, shared with the sign-up popup
   (AuthModal) AND with /login, so all three get the same flow — password strength, an
   in-place "check your inbox" with Open-my-inbox and resend, a resend for
   "registered but never verified", and the Google consent step. The brand
   panel shows a crossfade of real photos (AuthPhotoFade) and NO promotions:
   this is the conversion page.
════════════════════════════════════════════════════════════════ */

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const qs = params.toString();

  return (
    <AuthShell role="neutral" flowLabel="Create account" brandIcon="spark" intro entry>
      <div className="sam-scope sam-page">
        <AuthForm
          variant="page"
          initialMode="signup"
          initialEmail={location.state?.email || ""}
          next={params.get("next") || ""}
          intent={params.get("intent") || ""}
          track={params.get("track") || ""}
          titleId="register-title"
          loginHref={`/login${qs ? `?${qs}` : ""}`}
          // "Log in" is the sibling PAGE, not a tab: hop, keeping ?next= and
          // whatever address was already typed.
          onModeChange={(mode, { email }) => {
            if (mode === "login") {
              navigate(`/login${qs ? `?${qs}` : ""}`, { state: { email } });
            }
          }}
          // Signed in through Google. App.jsx's /login route owns where to land.
          onSignedIn={() => navigate("/login", { replace: true })}
        />
      </div>
    </AuthShell>
  );
}
