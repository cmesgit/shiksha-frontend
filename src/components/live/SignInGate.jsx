/**
 * SignInGate.jsx — a signed-out visitor on a Collab room link.
 *
 * ProtectedRoute used to <Navigate to="/login">: a full sign-in page, then a
 * redirect back. Here the room link stays in the address bar, the sign-in
 * popup opens over it straight away, and once signed in ProtectedRoute
 * simply renders the room — no page change at all. Closing the popup leaves
 * this card, so the visitor can reopen it or go back to Collab.
 */
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthModal } from "../../contexts/AuthModalContext";
import "./RoomExit.css";

export default function SignInGate({
  title = "Sign in to join this room",
  body = "Your room link is kept — sign in and you'll go straight in.",
  backTo = "/live",
  backLabel = "Back to Collab",
}) {
  const { openAuth } = useAuthModal();
  const location = useLocation();
  const navigate = useNavigate();
  const here = location.pathname + location.search + location.hash;

  const open = () => openAuth({ mode: "login", reason: "live", next: here });

  // Open once on arrival. `here` is stable for this mount.
  useEffect(() => { open(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rx-screen">
      <div className="rx-card">
        <div className="rx-mark" aria-hidden="true">↪</div>
        <h1 className="rx-title">{title}</h1>
        <p className="rx-body">{body}</p>
        <div className="rx-actions">
          <button type="button" className="rx-btn rx-btn--primary" onClick={open}>Sign in</button>
          <button type="button" className="rx-btn rx-btn--ghost" onClick={() => navigate(backTo)}>{backLabel}</button>
        </div>
      </div>
    </div>
  );
}
