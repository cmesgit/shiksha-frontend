/**
 * ActiveRoomBanner.jsx — "You're still in a room · Rejoin" on /live.
 *
 * Covers the leave the room page can't: a closed tab, a crashed browser, a
 * Back button. The room page remembers the room (activeRoom.js); this asks
 * the server whether it is still live before showing anything, and quietly
 * forgets it if not. Rejoin goes straight to the room, not the lobby — the
 * device check was already done, and the server lets an admitted participant
 * (and always the host) back in without knocking again.
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import groupSessionService from "../../api/groupSessionService";
import { useAuth } from "../../contexts/AuthContext";
import { readActiveRoom, forgetRoom } from "./activeRoom";

export default function ActiveRoomBanner() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return undefined;
    const remembered = readActiveRoom(user.id);
    if (!remembered) return undefined;
    let cancelled = false;
    groupSessionService.getDetail(remembered.id)
      .then((d) => {
        if (cancelled) return;
        if (d?.status === "live") {
          setRoom({
            ...remembered,
            title: d.topic || remembered.title,
            code: d.shortCode || remembered.code,
          });
        } else {
          forgetRoom(remembered.id);
        }
      })
      // 404/403: the room is gone or no longer ours to see.
      .catch((err) => {
        if (cancelled) return;
        const s = err?.response?.status;
        if (s === 404 || s === 403) forgetRoom(remembered.id);
      });
    return () => { cancelled = true; };
  }, [isAuthenticated, user?.id]);

  // Signed out, or another account signed in on this browser since.
  if (!room || !isAuthenticated || String(room.userId) !== String(user?.id)) return null;

  const dismiss = () => {
    forgetRoom(room.id);
    setRoom(null);
  };

  return (
    <div className="live-rejoin" role="region" aria-label="Room you were in">
      <span className="live-rejoin-dot" aria-hidden="true" />
      <div className="live-rejoin-text">
        <strong>{room.isHost ? "Your room is still open" : "You're still in a room"}</strong>
        <span>
          {room.title || "Collab room"}
          {room.code ? <> · <code>{room.code}</code></> : null}
        </span>
      </div>
      <div className="live-rejoin-actions">
        <button type="button" className="live-btn live-btn-primary live-rejoin-go"
          onClick={() => navigate(`/live/room/${room.id}`)}>
          Rejoin
        </button>
        <button type="button" className="live-rejoin-dismiss" onClick={dismiss} aria-label="Dismiss">
          Not now
        </button>
      </div>
    </div>
  );
}
