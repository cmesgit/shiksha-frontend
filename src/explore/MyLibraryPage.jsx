// ─────────────────────────────────────────────────────────────────────────────
// src/explore/MyLibraryPage.jsx   —   /explore/dashboard
//
// "My Library." Sets you save from Browse are kept here, plus your own
// uploads, who you're following and your own collections.
// Spec: shiksha-backend/docs/EXPLORE_VERIFICATION.md §8.
//
// Note: This REPLACED a six-tab dashboard (Overview, Reading History, My Uploads,
// Saved, Following, Collections) on 2026-11-12, dropping Overview and Reading
// History on purpose (DashboardPage.jsx is still on disk, unchanged, if those
// are ever wanted back). My Uploads, Following and Collections are back as
// tabs here (2026-12-07) — they had been promised ("Your collections are
// under Collections", "your uploads are in Browse") but the only page that
// actually showed them, Browse (`?mine=1`), had no delete control, and there
// was no page at all for Following. Logic below is ported from
// DashboardPage.jsx's proven versions of these tabs (same API calls, same
// delete-confirmation copy), not reinvented.
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import { useExplore } from "./ExploreStore";
import {
  getDocumentsByIds, getMyUploads, deleteDocument,
  getMe, getAuthor, listCollections, createCollection, DEFAULT_COLLECTION_COLOR, deleteCollection,
} from "./exploreApi";
import { DocCard, CollectionCard, AuthorCard, Loading } from "./components/ui";
import { verificationEnabled } from "./verificationApi";
import "./Explore.css";
import "./Verification.css";

const TABS = ["Saved", "My Uploads", "Following", "Collections"];

export default function MyLibraryPage() {
  const nav = useNavigate();
  const { openAuth } = useAuthModal();
  const { isAuthenticated } = useAuth();
  const store = useExplore();
  // Note: `saved`, NOT `lib.saved`. ExploreStore's context value SPREADS lib
  // (`{...lib, isSaved, …}`), so there is no `lib` key to destructure. Reading
  // it gave `undefined`, `lib?.saved || []` swallowed that into `[]`, and
  // `load()` below short-circuited to `setDocs([])` — so this page showed
  // "Nothing saved yet" to everyone, however much they had saved, with no
  // crash and no error to show for it.
  const { saved: savedIds } = store;
  const [tab, setTab] = useState("Saved");
  const [docs, setDocs] = useState(null);
  const [failed, setFailed] = useState(false);
  const [verifyOn, setVerifyOn] = useState(false);

  const key = savedIds.join(",");

  const load = useCallback(() => {
    if (!savedIds.length) { setDocs([]); setFailed(false); return; }
    getDocumentsByIds(savedIds)
      .then((rows) => { setDocs(rows || []); setFailed(false); })
      /* Note: Not `setDocs([])`. An outage and an empty library look identical to
         a reader otherwise, and "Nothing saved yet" is reassuring in a way a
         failed request should not be — the admin.js safe() lesson. */
      .catch(() => { setDocs(null); setFailed(true); });
    // savedIds is rebuilt each render; `key` is its stable identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(load, [load]);
  useEffect(() => {
    let live = true;
    verificationEnabled().then((on) => live && setVerifyOn(on));
    return () => { live = false; };
  }, []);

  // ── My Uploads ──────────────────────────────────────────────────────────
  const [uploads, setUploads] = useState(null);
  const [uploadsFailed, setUploadsFailed] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteNote, setDeleteNote] = useState("");

  const loadUploads = useCallback(() => {
    setUploads(null);
    setUploadsFailed(false);
    getMyUploads()
      .then((rows) => setUploads(rows || []))
      .catch(() => setUploadsFailed(true));
  }, []);

  // Same trap as UploadPage: getMyUploads() is IsAuthenticated and this runs
  // before the signed-out return below, so a ?tab=My Uploads deep link would
  // 401 → refresh → redirectToLogin() and leave the site.
  useEffect(() => {
    if (!isAuthenticated) return;
    if (tab === "My Uploads" && uploads === null && !uploadsFailed) loadUploads();
  }, [isAuthenticated, tab, uploads, uploadsFailed, loadUploads]);

  async function handleDeleteUpload(doc) {
    // Deliberately does NOT promise the file is destroyed. Deleting from Bunny
    // Edge Storage makes the origin 404, but the CDN keeps serving its cached
    // copy until the URL is purged, and purging needs an account API key that
    // is not configured yet. The server reports that as `file_purged: false`;
    // saying "the file is deleted" here would be a promise we can't keep to
    // someone taking down something they regret publishing.
    if (!window.confirm(
      `Delete "${doc.title}"? It will be removed from the library. This can't be undone.`
    )) return;
    setDeletingId(doc.id);
    setDeleteNote("");
    try {
      const res = await deleteDocument(doc.id);
      if (res && res.file_purged === false) {
        setDeleteNote(
          `"${doc.title}" was removed from the library, but the file may stay reachable ` +
          `from its old direct link for a while. Contact an admin if it was sensitive.`
        );
      }
      setUploads((u) => (u || []).filter((d) => d.id !== doc.id));
      // Drop it from the local library lists too, or a deleted document keeps
      // showing up under Saved as an unresolvable id.
      store.forget?.(doc.id);
    } catch {
      setDeleteNote(`Couldn't delete "${doc.title}". Try again.`);
    } finally {
      setDeletingId(null);
    }
  }

  // ── Following ───────────────────────────────────────────────────────────
  const [authors, setAuthors] = useState(null);
  const [authorsFailed, setAuthorsFailed] = useState(false);

  const loadFollowing = useCallback(() => {
    setAuthors(null);
    setAuthorsFailed(false);
    getMe()
      .then((me) => Promise.all((me?.following?.authors || []).map((id) => getAuthor(id))))
      .then((rows) => setAuthors(rows.filter(Boolean).map((r) => r.author)))
      .catch(() => setAuthorsFailed(true));
  }, []);

  useEffect(() => {
    if (tab === "Following" && authors === null && !authorsFailed) loadFollowing();
  }, [tab, authors, authorsFailed, loadFollowing]);

  // ── Collections (mine) ──────────────────────────────────────────────────
  // The server already scopes `?mine=1` to `curator=request.user`
  // (documents/views.py CollectionsView.get) — no client-side re-filtering
  // needed on top of it.
  const [cols, setCols] = useState(null);
  const [colsFailed, setColsFailed] = useState(false);
  const [collForm, setCollForm] = useState({ title: "", description: "", color: DEFAULT_COLLECTION_COLOR, visibility: "public" });
  const [collBusy, setCollBusy] = useState(false);
  const [collError, setCollError] = useState("");

  const loadCollections = useCallback(() => {
    setCols(null);
    setColsFailed(false);
    listCollections({ mine: true })
      .then((rows) => setCols(rows || []))
      .catch(() => setColsFailed(true));
  }, []);

  useEffect(() => {
    if (tab === "Collections" && cols === null && !colsFailed) loadCollections();
  }, [tab, cols, colsFailed, loadCollections]);

  async function handleCreateCollection(e) {
    e.preventDefault();
    if (!collForm.title.trim() || collBusy) return;
    setCollBusy(true);
    setCollError("");
    try {
      const created = await createCollection({
        title: collForm.title.trim(),
        description: collForm.description.trim(),
        color: collForm.color,
        visibility: collForm.visibility,
      });
      setCols((c) => [created, ...(c || [])]);
      setCollForm({ title: "", description: "", color: DEFAULT_COLLECTION_COLOR, visibility: "public" });
    } catch {
      setCollError("Couldn't create the collection. Try again.");
    } finally {
      setCollBusy(false);
    }
  }

  async function handleDeleteCollection(slug) {
    if (!window.confirm("Delete this collection? This can't be undone.")) return;
    try {
      await deleteCollection(slug);
      setCols((c) => (c || []).filter((x) => x.id !== slug));
    } catch { /* leave it in place on failure */ }
  }

  if (!isAuthenticated) {
    return (
      <div className="exp"><div className="exp-wrap exp-in">
        <h1 className="exp-secttitle">My Library</h1>
        <div className="exp-empty">
          <p>Sign in to keep sets you find in Browse, see your uploads, your collections and who you follow.</p>
          <button className="exp-btn exp-btn-primary"
            onClick={() => openAuth({ mode: "login", next: "/explore/dashboard" })}>Log in</button>
        </div>
      </div></div>
    );
  }

  return (
    <div className="exp">
      <div className="exp-wrap exp-in">
        <h1 className="exp-secttitle">My Library</h1>
        <p className="exp-sub" style={{ marginBottom: 22 }}>
          Sets you save from Browse, your own uploads, who you follow and your collections.
        </p>

        <div className="exp-dtabs">
          {TABS.map((t) => (
            <button key={t} className={`exp-dtab${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === "Saved" && (
          <>
            {failed && (
              <div className="exp-empty" role="alert">
                <p>Couldn’t load your library.</p>
                <button className="exp-btn exp-btn-ghost" onClick={load}>Try again</button>
              </div>
            )}

            {!failed && docs === null && <Loading />}

            {!failed && docs !== null && docs.length === 0 && (
              <div className="exp-empty">
                <h3>Nothing saved yet</h3>
                <p>Open a set in Browse and choose Save to My Library.</p>
                <button className="exp-btn exp-btn-primary"
                  onClick={() => nav("/explore/browse")}>Browse the library</button>
              </div>
            )}

            {!failed && docs !== null && docs.length > 0 && (
              <div className="exp-docgrid">
                {docs.map((d) => <DocCard key={d.id} doc={d} />)}
              </div>
            )}
          </>
        )}

        {tab === "My Uploads" && (
          <>
            {deleteNote && <div className="exp-upload-error" style={{ maxWidth: "none" }}>{deleteNote}</div>}
            {uploadsFailed && (
              <div className="exp-empty" role="alert">
                <p>Couldn’t load your uploads.</p>
                <button className="exp-btn exp-btn-ghost" onClick={loadUploads}>Try again</button>
              </div>
            )}
            {!uploadsFailed && uploads === null && <Loading />}
            {!uploadsFailed && uploads !== null && uploads.length === 0 && (
              <div className="exp-card exp-dash-empty">
                You haven't published anything yet.
                <div style={{ marginTop: 14 }}>
                  <button className="exp-btn exp-btn-primary" onClick={() => nav("/explore/upload")}>Upload a document</button>
                </div>
              </div>
            )}
            {!uploadsFailed && uploads !== null && uploads.length > 0 && (
              <div className="exp-docgrid-3">
                {uploads.map((d) => (
                  <div key={d.id} style={{ position: "relative" }}>
                    <DocCard doc={d} />
                    {/* Only reachable on your own uploads, and only here —
                        the server re-checks ownership regardless. */}
                    <button
                      className="exp-updel"
                      title="Delete this upload"
                      onClick={(e) => { e.stopPropagation(); handleDeleteUpload(d); }}
                      disabled={deletingId === d.id}
                    >
                      {deletingId === d.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                ))}
              </div>
            )}
            {verifyOn && (
              <p className="exp-sub" style={{ marginTop: 18 }}>
                Verification status and reviewer notes for these are on the{" "}
                <button type="button" className="exp-inlinelink"
                  onClick={() => nav("/explore/verify?tab=uploads")}>Verify</button> page.
              </p>
            )}
          </>
        )}

        {tab === "Following" && (
          <>
            {authorsFailed && (
              <div className="exp-empty" role="alert">
                <p>Couldn’t load who you're following.</p>
                <button className="exp-btn exp-btn-ghost" onClick={loadFollowing}>Try again</button>
              </div>
            )}
            {!authorsFailed && authors === null && <Loading />}
            {!authorsFailed && authors !== null && authors.length === 0 && (
              <div className="exp-card exp-dash-empty">You're not following anyone yet.</div>
            )}
            {!authorsFailed && authors !== null && authors.length > 0 && (
              <div className="exp-authgrid">{authors.map((a) => <AuthorCard key={a.id} author={a} />)}</div>
            )}
          </>
        )}

        {tab === "Collections" && (
          <>
            <div className="exp-card" style={{ padding: 16, marginBottom: 18 }}>
              <div className="exp-dcard-t" style={{ marginBottom: 10 }}>New collection</div>
              <form onSubmit={handleCreateCollection} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <div className="exp-field" style={{ margin: 0, flex: "1 1 180px" }}>
                  <input
                    type="text" placeholder="Title" aria-label="Collection title" maxLength={180} value={collForm.title} required
                    onChange={(e) => setCollForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className="exp-field" style={{ margin: 0, flex: "2 1 240px" }}>
                  <input
                    type="text" placeholder="Description (optional)" value={collForm.description}
                    onChange={(e) => setCollForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
                <input
                  type="color" value={collForm.color} title="Colour"
                  onChange={(e) => setCollForm((f) => ({ ...f, color: e.target.value }))}
                  style={{ width: 36, height: 36, padding: 0, border: "none", background: "none", cursor: "pointer" }}
                />
                <div className="exp-field" style={{ margin: 0 }}>
                  <select
                    aria-label="Collection visibility"
                    value={collForm.visibility}
                    onChange={(e) => setCollForm((f) => ({ ...f, visibility: e.target.value }))}
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <button type="submit" className="exp-btn exp-btn-primary" disabled={collBusy || !collForm.title.trim()}>
                  {collBusy ? "Creating…" : "+ New Collection"}
                </button>
              </form>
              <p className="exp-sub">Private collections stay in My Library and are visible only to you. Add documents from any document page's "Add to collection".</p>
              {collError && <div style={{ color: "#c0392b", font: "500 12px Poppins,sans-serif", marginTop: 8 }}>{collError}</div>}
            </div>

            {colsFailed && (
              <div className="exp-empty" role="alert">
                <p>Couldn’t load your collections.</p>
                <button className="exp-btn exp-btn-ghost" onClick={loadCollections}>Try again</button>
              </div>
            )}
            {!colsFailed && cols === null && <Loading />}
            {!colsFailed && cols !== null && cols.length === 0 && (
              <div className="exp-card exp-dash-empty">
                You haven't created a collection yet. Make one above, then add documents
                to it from any document page.
              </div>
            )}
            {!colsFailed && cols !== null && cols.length > 0 && (
              <div className="exp-colgrid">
                {cols.map((c) => (
                  <div key={c.id} style={{ position: "relative" }}>
                    <CollectionCard collection={c} />
                    <button
                      className="exp-btn exp-btn-ghost"
                      style={{ position: "absolute", top: 10, right: 10, padding: "4px 10px", font: "600 11px Poppins,sans-serif" }}
                      onClick={(e) => { e.stopPropagation(); handleDeleteCollection(c.id); }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ marginTop: 16, textAlign: "center" }}>
              <button className="exp-btn exp-btn-ghost" onClick={() => nav("/explore/collections")}>
                Browse everyone's collections
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
