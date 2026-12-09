/**
 * activeRoom.js — remembers the Collab room this browser was last in, so a
 * person who leaves by accident (a closed tab, a dropped connection, a stray
 * click on Leave) can get back in from /live instead of hunting for the code.
 *
 * Nothing here decides whether rejoining is allowed. The server already lets
 * an admitted participant back in for as long as the room is live (a lobby
 * join request stays `admitted`, and the host is exempt from every cap), and
 * it ends an empty room on its own 7 minutes after the last person leaves.
 * So every reader of this record must confirm the room is still `live`
 * before offering "Rejoin" — a remembered room is a hint, not a fact.
 *
 * The record is keyed to the account that joined, so a different person
 * signing in on the same browser is never offered somebody else's room.
 */

const KEY = "live.activeRoom.v1";
// Longest a room can run is 180 min plus extensions; past this the record
// can only be stale, so drop it without asking the server.
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

const read = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const clear = () => {
  try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
};

export function rememberRoom({ id, userId, title = "", code = "", isHost = false }) {
  if (!id || !userId) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({
      id: String(id),
      userId: String(userId),
      title,
      code,
      isHost: !!isHost,
      savedAt: Date.now(),
    }));
  } catch { /* storage full or unavailable — rejoin from /live just won't be offered */ }
}

/** The remembered room for this account, or null. Expired records are dropped. */
export function readActiveRoom(userId) {
  const room = read();
  if (!room || !room.id) return null;
  if (!room.savedAt || Date.now() - room.savedAt > MAX_AGE_MS) {
    clear();
    return null;
  }
  if (!userId || String(room.userId) !== String(userId)) return null;
  return room;
}

/** Forget the room — only if it is the one remembered (another tab may have moved on). */
export function forgetRoom(id) {
  const room = read();
  if (!room) return;
  if (!id || String(room.id) === String(id)) clear();
}
