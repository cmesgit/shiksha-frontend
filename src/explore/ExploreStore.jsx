// ─────────────────────────────────────────────────────────────────────────────
// src/explore/ExploreStore.jsx
//
// Client-side "library" state for Explore: which documents the person has
// saved, liked, viewed, uploaded, and which authors they follow. Persisted to
// localStorage so it survives refreshes while there's no backend. Every mutation
// also fires the matching exploreApi write (a no-op in mock mode), so swapping
// to the real server later is just flipping USE_MOCK in exploreApi.js.
// ─────────────────────────────────────────────────────────────────────────────

import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import { saveDocument, followAuthor, likeDocument } from "./exploreApi";

// Namespaced per authenticated user (falls back to a shared anonymous key
// when logged out) so switching accounts on the same browser doesn't leak
// another user's saved/viewed/liked state. Mirrors the `storageKey(profileId)`
// pattern used by src/pages/Profile.jsx.
const BASE_KEY = "shiksha.explore.library.v1";
const storageKey = (userId) => (userId ? `${BASE_KEY}.${userId}` : `${BASE_KEY}.anon`);
const EMPTY = { saved: [], following: [], likes: [], viewed: [], myDocs: [] };

function load(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

const ExploreCtx = createContext(null);

export function ExploreProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const nav = useNavigate();
  const key = storageKey(user?.id);
  const [lib, setLib] = useState(() => load(key));
  const [prevKey, setPrevKey] = useState(key);

  // Re-load from the correct namespaced key whenever the signed-in user
  // changes (login, logout, account switch) instead of carrying over the
  // previous user's in-memory state. Done during render (React's documented
  // "adjusting state when a prop changes" pattern) rather than in an effect,
  // so it doesn't trigger an extra commit/render pass.
  if (prevKey !== key) {
    setPrevKey(key);
    setLib(load(key));
  }

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(lib)); } catch { /* quota */ }
  }, [key, lib]);

  // Lets applyToggle read the CURRENT lists without doing it inside a state
  // updater (see the note there). Written in an effect, not during render —
  // mutating a ref while rendering is the thing react-hooks/refs forbids, and
  // an effect is early enough regardless: it commits long before any click
  // can reach applyToggle.
  const libRef = useRef(lib);
  useEffect(() => { libRef.current = lib; }, [lib]);

  // Note: Save / Like / Follow all POST to IsAuthenticated endpoints
  // (documents/views.py ToggleSaveView, ToggleLikeView, FollowAuthorView), but
  // the controls render for anonymous visitors on /explore and /explore/browse,
  // which are AllowAny. So a logged-out click 401'd, apiClient's interceptor
  // tried a refresh, failed, and called redirectToLogin() —
  // `window.location.href = LOGIN_URL`, a FULL page navigation with no `next`.
  // The local store had already flipped to "saved", so the icon filled in and
  // then the tab left the site with no path back to the document. The
  // `.catch(() => {})` below cannot prevent that; by then it has navigated.
  //
  // Gate here rather than in each component so every caller is covered, and
  // send them somewhere they can come back FROM.
  const requireAuth = useCallback(() => {
    if (isAuthenticated) return true;
    openAuth({ mode: "login", reason: "community" });
    return false;
  }, [isAuthenticated, openAuth]);

  /* Note: The request fires OUTSIDE the updater. These three used to call
     saveDocument / followAuthor / likeDocument *inside* `setLib(s => …)`,
     and StrictMode (on, see main.jsx) deliberately double-invokes updaters —
     so every click sent the write TWICE. Against the old blind-toggle
     endpoints that was a net no-op: the UI moved and the server ended up
     exactly where it started. A state updater has to be pure; the double
     invocation is React telling you so, not a quirk to work around. */
  // `listKey`, not `key` — `key` up there is the localStorage key.
  const applyToggle = useCallback((listKey, id, call) => {
    if (!requireAuth()) return;
    const has = libRef.current[listKey].includes(id);
    const next = !has;
    // Send the state we want, not "flip it" — see _desired_state server-side.
    call(id, next).catch(() => {});
    setLib((s) => ({
      ...s,
      [listKey]: next ? [id, ...s[listKey].filter((x) => x !== id)] : s[listKey].filter((x) => x !== id),
    }));
  }, [requireAuth]);

  const toggleSave = useCallback((id) => applyToggle("saved", id, saveDocument), [applyToggle]);
  const toggleFollow = useCallback((authorId) => applyToggle("following", authorId, followAuthor), [applyToggle]);
  const toggleLike = useCallback((id) => applyToggle("likes", id, likeDocument), [applyToggle]);

  /* Reconcile local membership with what the server says about a document.
     The serializers have always emitted is_saved / is_liked and nothing read
     them, so this store's answer came purely from localStorage — which is
     per-browser. Saving on a laptop then opening the same document on a phone
     showed "Save", because the phone's localStorage had never heard of it.
     Returns `s` unchanged when nothing differs, so calling this from an
     effect on every load cannot loop. */
  const syncServerState = useCallback((rows) => {
    const list = (Array.isArray(rows) ? rows : [rows]).filter(Boolean);
    if (!list.length) return;
    setLib((s) => {
      let saved = s.saved, likes = s.likes, changed = false;
      for (const r of list) {
        if (r.id == null) continue;
        for (const [flag, listKey] of [["is_saved", "saved"], ["is_liked", "likes"]]) {
          if (typeof r[flag] !== "boolean") continue;   // field absent → no opinion
          const arr = listKey === "saved" ? saved : likes;
          const has = arr.includes(r.id);
          if (r[flag] === has) continue;
          const nextArr = r[flag] ? [r.id, ...arr] : arr.filter((x) => x !== r.id);
          if (listKey === "saved") saved = nextArr; else likes = nextArr;
          changed = true;
        }
      }
      return changed ? { ...s, saved, likes } : s;
    });
  }, []);

  const recordView = useCallback((id) => {
    setLib((s) => (s.viewed[0] === id ? s : { ...s, viewed: [id, ...s.viewed.filter((x) => x !== id)].slice(0, 40) }));
  }, []);

  const addMyDoc = useCallback((id) => {
    setLib((s) => ({ ...s, myDocs: [id, ...s.myDocs.filter((x) => x !== id)] }));
  }, []);

  // Drop a document from every local list. Called after it is deleted server-
  // side: without this its id lingers in saved/viewed/likes, and every list
  // that resolves ids through `?ids=` silently comes back one item short with
  // nothing explaining the gap.
  const forget = useCallback((id) => {
    setLib((s) => ({
      ...s,
      saved: s.saved.filter((x) => x !== id),
      likes: s.likes.filter((x) => x !== id),
      viewed: s.viewed.filter((x) => x !== id),
      myDocs: s.myDocs.filter((x) => x !== id),
    }));
  }, []);

  const value = useMemo(() => ({
    ...lib,
    isSaved: (id) => lib.saved.includes(id),
    isFollowing: (id) => lib.following.includes(id),
    isLiked: (id) => lib.likes.includes(id),
    toggleSave, toggleFollow, toggleLike, recordView, addMyDoc, forget, syncServerState,
  }), [lib, toggleSave, toggleFollow, toggleLike, recordView, addMyDoc, forget, syncServerState]);

  return <ExploreCtx.Provider value={value}>{children}</ExploreCtx.Provider>;
}

export function useExplore() {
  const ctx = useContext(ExploreCtx);
  if (!ctx) throw new Error("useExplore must be used inside <ExploreProvider>");
  return ctx;
}
