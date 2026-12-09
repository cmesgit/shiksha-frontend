/**
 * GroupSessionLive.jsx — shiksha-frontend's OWN copy.
 *
 * Ported from shared/src/pages/GroupSessionLive.jsx (canonical, synced by
 * shared/sync.mjs into shiksha-teacher-dashboard + shiksha-student-dashboard
 * only). This app deliberately keeps an independent copy instead — its
 * navigate() destinations differ (e.g. "/live" here vs "/group-sessions" in
 * the dashboard apps, which don't exist on this domain) — so `npm run
 * check:shared` in this app does NOT and cannot cover this file. If you fix a
 * bug in the canonical version, check whether it applies here too.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import { DisconnectReason } from "livekit-client";
import { RoomExitScreen, LeaveRoomDialog } from "../components/live/RoomExit";
import { rememberRoom, forgetRoom } from "../components/live/activeRoom";
import MobileAudioGate from "../components/live/MobileAudioGate";
import ReconnectingBanner from "../components/live/ReconnectingBanner";
import groupSessionService, { extractApiError } from "../api/groupSessionService";
import GroupSessionClassroomUI from "../components/live/GroupSessionClassroomUI";
import { useAuth } from "../contexts/AuthContext";
import { ACADEMY_BROWSE_URL } from "../config/urls";

const fullscreenWrap = {
  width: "100vw",
  height: "100vh",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  background: "#c9dde1",
  boxSizing: "border-box",
  padding: "14px",
};

const liveKitWrap = {
  flex: 1,
  minHeight: 0,
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
};

const centerMsg = {
  width: "100vw",
  height: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexDirection: "column",
  gap: 16,
  background: "#c9dde1",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function GroupSessionLive() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resolvedId, setResolvedId] = useState(
    UUID_RE.test(String(id || "")) ? String(id) : null
  );
  const [livekitData, setLivekitData] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remainingMs, setRemainingMs] = useState(null);
  // "idle" (not gated) | "pending" (knocking) | "denied" | "paywall"
  const [gateStatus, setGateStatus] = useState("idle");
  const [denyMessage, setDenyMessage] = useState("");
  // Bumped by "Rejoin" to run the join again from scratch.
  const [joinNonce, setJoinNonce] = useState(0);
  // Why we're out of the room: null (in it, or joining) | "left" | "dropped"
  // | "elsewhere" | "ended" | "host_ended" | "removed". See RoomExit.jsx.
  const [exit, setExit] = useState(null);
  // The ref is the source of truth: LiveKit's onDisconnected fires AFTER our
  // own Leave/End decided why, and must not overwrite that reason.
  const exitRef = useRef(null);
  // Host has asked to end: ignore the disconnect the room close causes.
  const endingRef = useRef(false);
  // Host's Leave / End dialog: null | "leave" | "end".
  const [leaveDialog, setLeaveDialog] = useState(null);
  const [endBusy, setEndBusy] = useState(false);
  const [endError, setEndError] = useState("");

  const { user } = useAuth();
  const roomId = resolvedId || id;

  const isHost = !!(
    user?.id &&
    sessionDetail?.hostId &&
    String(user.id) === String(sessionDetail.hostId)
  );

  // A scheduled (non-instant) session's invited teacher is a presenter too,
  // even though they aren't the host — otherwise they'd join their own
  // class muted and without host controls.
  const isInvitedTeacher = !!(
    user?.id &&
    sessionDetail?.invitedTeacherId &&
    String(user.id) === String(sessionDetail.invitedTeacherId)
  );

  const leaveTo = useCallback((kind) => {
    if (!exitRef.current) exitRef.current = kind;
    if (exitRef.current === "ended" || exitRef.current === "host_ended" || exitRef.current === "removed") {
      forgetRoom(roomId);
    }
    setLeaveDialog(null);
    setExit(exitRef.current);
  }, [roomId]);

  // Every way LiveKit can drop us lands here. Transient blips never do —
  // LiveKitRoom reconnects those itself under <ReconnectingBanner>; this
  // runs once it has given up, or the server closed or kicked us.
  const handleDisconnected = useCallback((reason) => {
    if (endingRef.current) return;
    switch (reason) {
      case DisconnectReason.ROOM_DELETED: return leaveTo("ended");
      case DisconnectReason.PARTICIPANT_REMOVED: return leaveTo("removed");
      case DisconnectReason.DUPLICATE_IDENTITY: return leaveTo("elsewhere");
      case DisconnectReason.CLIENT_INITIATED: return leaveTo("left");
      default: return leaveTo("dropped");
    }
  }, [leaveTo]);

  // The server's own "session_ended" frame. It may arrive after LiveKit's
  // ROOM_DELETED; if it says the host did it, say so rather than "ended".
  const handleRoomEnded = useCallback((reason) => {
    if (endingRef.current) return;
    const kind = reason === "host_ended" ? "host_ended" : "ended";
    if (exitRef.current === "ended" || exitRef.current === "host_ended") exitRef.current = null;
    leaveTo(kind);
  }, [leaveTo]);

  const rejoin = useCallback(() => {
    exitRef.current = null;
    setExit(null);
    setLivekitData(null);
    setError(null);
    setGateStatus("idle");
    setLoading(true);
    setJoinNonce((n) => n + 1);
  }, []);

  // End for everyone (host). The old version navigated away even when the
  // call failed, telling the host the room was over while it carried on.
  const confirmEnd = async () => {
    setEndBusy(true);
    setEndError("");
    endingRef.current = true;
    try {
      await groupSessionService.endSession(roomId);
      exitRef.current = "host_ended";
      forgetRoom(roomId);
      navigate(`/live/session/${roomId}/summary?reason=ended`);
    } catch (e) {
      endingRef.current = false;
      setEndError(extractApiError(e, "Couldn't end the session. Check your connection and try again."));
      setEndBusy(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!id) return undefined;

    if (UUID_RE.test(String(id))) {
      setResolvedId(String(id));
      return undefined;
    }

    (async () => {
      try {
        const res = await groupSessionService.joinByCode(id);
        if (cancelled) return;

        if (res?.session_id) {
          setResolvedId(String(res.session_id));
        } else {
          setError("No room found for that code.");
          setLoading(false);
        }
      } catch (err) {
        if (cancelled) return;
        setError(extractApiError(err, "No room found for that code."));
        setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    if (!resolvedId) return undefined;

    const load = async () => {
      try {
        // getDetail and joinRoom are independent reads/writes on the same
        // resolvedId — run them concurrently rather than back-to-back to
        // save a full round-trip of latency on every join.
        const [detail, joinData] = await Promise.all([
          groupSessionService.getDetail(resolvedId),
          groupSessionService.joinRoom(resolvedId),
        ]);
        if (cancelled) return;
        setSessionDetail(detail);

        // 202 { status: "pending" } — the host has admit_mode="lobby" and
        // hasn't let us in yet. Start knocking instead of rendering the room.
        if (joinData?.status === "pending") {
          setGateStatus("pending");
          return;
        }
        setLivekitData(joinData);
        setRemainingMs(joinData.remaining_ms ?? null);
      } catch (err) {
        if (cancelled) return;
        setError(extractApiError(err, "Unable to join group session. It may not be open yet."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [resolvedId, joinNonce]);

  // While knocking: poll every 2s for the host's decision. Admit/deny is a
  // one-time, low-frequency event, so a short poll is simpler and lower-risk
  // than a dedicated realtime channel here (the guest has no LiveKit room
  // yet to receive a data-channel message on).
  //
  // This effect ONLY updates gateStatus — it deliberately does NOT also fetch
  // the real LiveKit credentials inline. Doing both in one async closure is
  // unsafe: setGateStatus("admitted") is a dependency of this very effect, so
  // it tears the effect down (running the cleanup that flips this closure's
  // own `cancelled` to true) before the *same* tick's later `await
  // joinRoom()` resolves — which then bails out via `if (cancelled) return`
  // and never calls setLoading(false), leaving the screen stuck forever.
  // The actual join happens in a separate effect below, keyed off gateStatus.
  useEffect(() => {
    if (gateStatus !== "pending" || !resolvedId) return undefined;
    let cancelled = false;
    let resolved = false;

    const tick = async () => {
      if (resolved) return;
      try {
        const res = await groupSessionService.getJoinStatus(resolvedId);
        if (cancelled || resolved) return;
        if (res.status === "admitted") {
          resolved = true;
          setGateStatus("admitted");
        } else if (res.status === "denied") {
          resolved = true;
          setGateStatus("denied");
          setDenyMessage(res.deny_message || "");
        }
      } catch {
        /* transient poll failure — try again next tick */
      }
    };

    const interval = setInterval(tick, 2000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [gateStatus, resolvedId]);

  // Just been admitted — fetch the real LiveKit credentials. Separate from
  // the polling effect above (see the comment there for why).
  useEffect(() => {
    if (gateStatus !== "admitted" || !resolvedId) return undefined;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const joinData = await groupSessionService.joinRoom(resolvedId);
        if (cancelled) return;
        setLivekitData(joinData);
        setRemainingMs(joinData.remaining_ms ?? null);
      } catch (err) {
        if (cancelled) return;
        setError(extractApiError(err, "Unable to join group session."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [gateStatus, resolvedId]);

  useEffect(() => {
    if (remainingMs == null || remainingMs <= 0) return;

    const startedAt = Date.now();
    const startValue = remainingMs;
    const interval = setInterval(() => {
      const next = Math.max(0, startValue - (Date.now() - startedAt));
      setRemainingMs(next);
      if (next <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [livekitData]);

  useEffect(() => {
    if (remainingMs != null && remainingMs <= 0 && livekitData) {
      setGateStatus("paywall");
    }
  }, [remainingMs, livekitData]);

  const roomTitle =
    sessionDetail?.topic ||
    sessionDetail?.subjectName ||
    (sessionDetail?.sessionType === "instant" ? "Collab room" : "Group session");

  // In the room: remember it so /live can offer "Rejoin" after a closed tab.
  useEffect(() => {
    if (!livekitData || !sessionDetail || !user?.id) return;
    rememberRoom({
      id: roomId,
      userId: user.id,
      title: roomTitle,
      code: sessionDetail.shortCode || "",
      isHost,
    });
  }, [livekitData, sessionDetail, user?.id, roomId, roomTitle, isHost]);

  // Closing or reloading the tab mid-call asks first — the cheapest guard
  // against the most common accidental leave.
  const inRoom = !!livekitData && !exit && gateStatus !== "paywall";
  useEffect(() => {
    if (!inRoom) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [inRoom]);

  if (exit) {
    return (
      <RoomExitScreen
        kind={exit}
        sessionId={roomId}
        title={sessionDetail ? roomTitle : ""}
        code={sessionDetail?.shortCode || ""}
        onRejoin={rejoin}
        onBack={() => navigate("/live")}
        onSummary={() => navigate(`/live/session/${roomId}/summary`)}
        onConfirmedEnded={() => forgetRoom(roomId)}
      />
    );
  }

  if (loading) {
    return (
      <div style={centerMsg}>
        <p style={{ fontSize: 16, color: "#0f172a", margin: 0 }}>Joining group session…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={centerMsg}>
        <h2 style={{ margin: 0, color: "#0f172a" }}>Unable to join group session</h2>
        <p style={{ color: "#475569", margin: 0 }}>{error}</p>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => navigate("/live")}
            style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#015865", color: "#fff", fontWeight: 600, cursor: "pointer" }}
          >
            Back to Live
          </button>
          <button
            onClick={() => window.location.reload()}
            style={{ padding: "10px 24px", borderRadius: 8, border: "2px solid #94a3b8", background: "transparent", color: "#475569", fontWeight: 600, cursor: "pointer" }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (gateStatus === "pending") {
    return (
      <div style={centerMsg}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%", background: "#415B7E",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 700, fontSize: 22,
        }}>
          {(sessionDetail?.hostName || "?").charAt(0).toUpperCase()}
        </div>
        <h2 style={{ margin: 0, color: "#0f172a" }}>Asking to join…</h2>
        <p style={{ color: "#475569", margin: 0 }}>The host will let you in shortly</p>
        <button
          onClick={() => navigate("/live")}
          style={{ padding: "10px 24px", borderRadius: 8, border: "2px solid #94a3b8", background: "transparent", color: "#475569", fontWeight: 600, cursor: "pointer" }}
        >
          Cancel
        </button>
      </div>
    );
  }

  if (gateStatus === "denied") {
    return (
      <div style={centerMsg}>
        <h2 style={{ margin: 0, color: "#0f172a" }}>The host didn't let you in</h2>
        {denyMessage && <p style={{ color: "#475569", margin: 0 }}>{denyMessage}</p>}
        <button
          onClick={() => navigate("/live")}
          style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#015865", color: "#fff", fontWeight: 600, cursor: "pointer" }}
        >
          Back to Live
        </button>
      </div>
    );
  }

  if (!livekitData) {
    return (
      <div style={centerMsg}>
        <h2 style={{ margin: 0, color: "#0f172a" }}>Group session not open yet</h2>
        <p style={{ color: "#475569", margin: 0 }}>
          The room hasn't started. Please wait for someone to accept and try again.
        </p>
        <button
          onClick={() => navigate("/live")}
          style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#015865", color: "#fff", fontWeight: 600, cursor: "pointer" }}
        >
          Back to Live
        </button>
      </div>
    );
  }

  if (gateStatus === "paywall") {
    return (
      <div style={centerMsg}>
        <h2 style={{ margin: 0, color: "#0f172a" }}>Your free 15 minutes are up</h2>
        <p style={{ color: "#475569", margin: 0, maxWidth: 360, textAlign: "center" }}>
          Enroll in a course to keep watching live sessions.
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => { window.location.href = ACADEMY_BROWSE_URL; }}
            style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#006d78", color: "#fff", fontWeight: 700, cursor: "pointer" }}
          >
            See courses
          </button>
        </div>
        <button
          onClick={() => navigate("/live")}
          style={{ background: "none", border: "none", color: "#64748b", textDecoration: "underline", cursor: "pointer", fontSize: 13 }}
        >
          Leave
        </button>
      </div>
    );
  }

  // Live-session-rules enrichment (design_handoff_live_sessions phase 4) —
  // join_group_session (sessions_app/group_session_views.py) returns these
  // additively alongside the pre-existing livekit_url/token/remaining_ms.
  // GroupSessionClassroomUI owns the room UI (stage, control bar, right
  // sidebar) and is where RemainingTimePill/FilesPanel/HostControlsPanel
  // actually mount — this file only unpacks the payload and hands it down,
  // it doesn't render LiveKitRoom's children directly.
  const {
    features: liveFeatures = {},
    limits: liveLimits = {},
    entitlement: liveEntitlement = null,
    cap_ends_at: liveCapEndsAtFromJoin = null,
  } = livekitData || {};

  return (
    <div style={fullscreenWrap}>
      <LiveKitRoom
        serverUrl={livekitData.livekit_url}
        token={livekitData.token}
        connect={true}
        video={false}
        audio={true}
        style={liveKitWrap}
        onDisconnected={handleDisconnected}
      >
        <ReconnectingBanner />
        <GroupSessionClassroomUI
          role={
            sessionDetail?.sessionType === "instant" || isHost || isInvitedTeacher
              ? "PRESENTER"
              : "STUDENT"
          }
          liveFeatures={liveFeatures}
          liveLimits={liveLimits}
          liveEntitlement={liveEntitlement}
          liveCapEndsAt={liveCapEndsAtFromJoin}
          session={{
            ...sessionDetail,
            id: resolvedId || id,
            subject: sessionDetail?.subjectName,
            topic: sessionDetail?.topic,
            shortCode: sessionDetail?.shortCode,
            sessionType: sessionDetail?.sessionType,
            admitMode: sessionDetail?.admitMode,
            roomStartedAt: sessionDetail?.roomStartedAt,
            hostId: sessionDetail?.hostId,
            hostName: sessionDetail?.hostName,
          }}
          chatConfig={{
            restGetPath:  `/sessions/group-sessions/${resolvedId || id}/chat/`,
            restPostPath: `/sessions/group-sessions/${resolvedId || id}/chat/send/`,
            wsPath:       `/ws/group-session/${resolvedId || id}/chat/`,
          }}
          groupSession={true}
          groupSessionRemainingMs={remainingMs}
          isHost={isHost}
          onLeave={() => leaveTo("left")}
          onLeaveRequest={isHost ? () => { setEndError(""); setLeaveDialog("leave"); } : null}
          onEndSession={isHost ? () => { setEndError(""); setLeaveDialog("end"); } : null}
          onRoomEnded={handleRoomEnded}
        />
        <RoomAudioRenderer />
        <MobileAudioGate />
      </LiveKitRoom>
      {leaveDialog && (
        <LeaveRoomDialog
          mode={leaveDialog}
          busy={endBusy}
          error={endError}
          onLeave={() => leaveTo("left")}
          onEnd={confirmEnd}
          onCancel={() => setLeaveDialog(null)}
        />
      )}
    </div>
  );
}
