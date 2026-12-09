/* ProfilePickerModal.jsx — "Who's learning?" as a popup.

   Opened by AuthModalContext when someone signs in through the sign-in popup
   and their account has more than one profile (context "account"). It used
   to navigate to the full /pick-profile page and then hard-reload into the
   destination, which threw away the page they were on — a Collab room link,
   say. This keeps them where they are: choose a profile, the popup closes,
   and the page carries on as that profile.

   Mounted by AuthModalProvider ABOVE <AuthLoader> for the same reason the
   sign-in popup is: selecting a profile re-bootstraps the session, and
   AuthLoader swaps its whole subtree for a spinner while that runs. */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import ProfilePicker from "./ProfilePicker.jsx";
import "./ProfilePicker.css";

export default function ProfilePickerModal({ next, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); onClose?.(); } };
    document.addEventListener("keydown", onKey, true);
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey, true);
      if (prevFocus && typeof prevFocus.focus === "function") {
        try { prevFocus.focus({ preventScroll: true }); } catch { /* gone */ }
      }
    };
  }, [onClose]);

  return createPortal(
    <div className="ppm-root" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div
        className="ppm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pp-modal-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <button type="button" className="ppm-close" onClick={onClose} aria-label="Close">
          <X size={18} strokeWidth={2.2} />
        </button>
        <ProfilePicker variant="modal" returnTo={next} onDone={onClose} />
      </div>
    </div>,
    document.body,
  );
}
