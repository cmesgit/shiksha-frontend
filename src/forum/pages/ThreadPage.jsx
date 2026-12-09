import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getThread, postComment, acceptAnswer, deleteThread, updateComment, deleteComment } from "../../api/forum";
import { useAuth } from "../../contexts/AuthContext";
import { useForum } from "../ForumContext";
import PostAttachments from "../components/PostAttachments";
import AnswerCard from "../components/AnswerCard";
import CommentThread from "../components/CommentThread";
import EditQuestionModal from "../components/EditQuestionModal";
import { normAuthor, timeAgo } from "../utils";
import ScribbleIcon from "../../components/icons/ScribbleIcon";

/* Thread page — matches ShikshaCom Forum.html thread screen: back link, the
   question card (tags/title/body/asker row + report·share + Write an Answer),
   an answers header with sort tabs + answer cards, and a comments card. */
export default function ThreadPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openReport, showToast, requireAuth, isFollowingQuestion, toggleFollowQuestion } = useForum();

  const [q, setQ] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("top");
  const [answerOpen, setAnswerOpen] = useState(false);
  const [answerDraft, setAnswerDraft] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getThread(id)
      .then((d) => setQ(d))
      .catch(() => setQ(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="fm2-empty-card">Loading…</div>;
  if (!q) return <div className="fm2-card" style={{ padding: "40px 24px", textAlign: "center" }}><div style={{ font: "800 15px Poppins, sans-serif", color: "var(--sk-green-dark)", marginBottom: 6 }}>Question not found</div><div style={{ font: "400 13px Poppins,sans-serif", color: "var(--sk-faint)" }}>It may have been removed.</div></div>;

  const asker = normAuthor(q.author, q.author_username);
  const isOwner = user?.username && user.username === q.author_username;
  const following = isFollowingQuestion(q.id);
  const answers = [...(q.answers || [])];
  if (sort === "recent") answers.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const submitAnswer = async () => {
    if (requireAuth()) return;
    const v = answerDraft.trim();
    if (!v) { showToast("Write your answer first"); return; }
    try { await postComment(q.id, { content: v, kind: "answer" }); setAnswerDraft(""); setAnswerOpen(false); showToast("Answer posted"); load(); }
    catch (e) { showToast(e?.response?.data?.reason || e?.response?.data?.detail || "Could not post answer"); }
  };
  const submitComment = async () => {
    if (requireAuth()) return;
    const v = commentDraft.trim();
    if (!v) return;
    try { await postComment(q.id, { content: v, kind: "comment" }); setCommentDraft(""); showToast("Comment added"); load(); }
    catch (e) { showToast(e?.response?.data?.reason || "Could not add comment"); }
  };
  const onReply = async (parentId, content) => {
    if (requireAuth()) return;
    try { await postComment(q.id, { content, kind: "comment", reply_to_comment_id: parentId }); showToast("Reply added"); load(); }
    catch { showToast("Could not add reply"); }
  };
  const onAccept = async (replyId) => { try { await acceptAnswer(q.id, replyId); load(); } catch { showToast("Could not update"); } };
  const onDelete = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this question?")) return;
    try { await deleteThread(q.id); showToast("Deleted"); navigate("/forum"); } catch { showToast("Could not delete"); }
  };
  const onEditReply = async (replyId, content) => {
    try { await updateComment(replyId, content); showToast("Changes saved"); load(); }
    catch (e) { showToast(e?.response?.data?.detail || "Couldn't save your edit. Try again."); throw e; }
  };
  const onDeleteReply = async (replyId) => {
    if (!window.confirm("Delete this? This can't be undone.")) return;
    try { await deleteComment(replyId); showToast("Deleted"); load(); }
    catch { showToast("Could not delete"); }
  };
  const share = () => { try { navigator.clipboard?.writeText(window.location.href); } catch { /* */ } showToast("Link copied to clipboard"); };

  const sortTab = (id2, label) => (
    <button key={id2} onClick={() => setSort(id2)} style={{ background: sort === id2 ? "var(--sk-green-dark)" : "none", color: sort === id2 ? "#fff" : "var(--sk-body)", border: "none", borderRadius: 50, padding: "6px 16px", font: "700 12px Poppins,sans-serif", cursor: "pointer" }}>{label}</button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
      <button onClick={() => navigate(-1)} className="fm2-btn-ghost" style={{ alignSelf: "flex-start", padding: "6px 10px" }}>
        <ScribbleIcon name="arrow-left" size={15} />
        Back
      </button>

      {/* Question card */}
      <div className="fm2-card" style={{ padding: "22px 24px" }}>
        {q.tags?.length ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {q.tags.map((t) => <button key={t} className="fm2-tag" onClick={() => navigate(`/forum?topic=${encodeURIComponent(t)}`)}>#{t}</button>)}
          </div>
        ) : null}
        <h1 style={{ font: "800 22px/1.35 Poppins, sans-serif", color: "var(--sk-ink)", margin: "0 0 14px" }}>
          {q.title}
          {q.is_solved && <span className="fm2-solved-tag" style={{ fontSize: 11 }}>✓ Solved</span>}
        </h1>
        {q.body ? <p style={{ font: "400 14px/1.8 Poppins,sans-serif", color: "var(--sk-body)", margin: "0 0 14px", whiteSpace: "pre-line" }}>{q.body}</p> : null}

        <PostAttachments attachments={q.attachments} />

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0", borderTop: "1px solid var(--sk-line-2)", borderBottom: "1px solid var(--sk-line-2)", marginBottom: 14, flexWrap: "wrap" }}>
          <div onClick={() => navigate(`/forum/u/${asker.username}`)} className="fm2-avatar-sm" style={{ width: 34, height: 34, background: asker.color, cursor: "pointer" }}>{asker.initials}</div>
          <div>
            <div onClick={() => navigate(`/forum/u/${asker.username}`)} style={{ font: "700 13px Poppins,sans-serif", color: "var(--sk-green-dark)", cursor: "pointer" }}>{asker.name}</div>
            <div style={{ font: "400 11.5px Poppins,sans-serif", color: "var(--sk-faint)" }}>{q.kind === "post" ? "posted" : "asked"} {timeAgo(q.created_at)}{q.space ? ` · in ${q.space.name}` : ""}</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button onClick={() => toggleFollowQuestion(q.id)} className={following ? "fm2-btn-green" : "fm2-btn-outline"} style={{ padding: "7px 14px" }}>{following ? "✓ Following" : "Follow"}</button>
            {!isOwner && (
            <button onClick={() => openReport("question", q.id)} style={{ display: "flex", alignItems: "center", gap: 7, background: "none", border: "1.5px solid #f0c8c0", borderRadius: 8, padding: "7px 14px", font: "700 13px Poppins,sans-serif", color: "var(--sk-red)", cursor: "pointer" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>
              Report
            </button>
            )}
            <button onClick={share} className="fm2-btn-outline" style={{ padding: "7px 14px" }}>
              <ScribbleIcon name="share" size={13} />
              Share
            </button>
            {isOwner && <button onClick={() => setEditOpen(true)} className="fm2-btn-ghost" style={{ padding: "7px 12px", color: "var(--sk-green-dark)" }}>Edit</button>}
            {isOwner && <button onClick={onDelete} className="fm2-btn-ghost" style={{ padding: "7px 12px", color: "var(--sk-red)" }}>Delete</button>}
          </div>
        </div>

        <button onClick={() => { if (!requireAuth()) setAnswerOpen((o) => !o); }} className="fm2-btn-green">
          <ScribbleIcon name="edit" size={14} />
          Write an Answer
        </button>
        {answerOpen && (
          <div style={{ marginTop: 14, padding: 16, background: "var(--sk-paper)", borderRadius: 10, border: "1px solid var(--sk-line-2)" }}>
            <textarea value={answerDraft} onChange={(e) => setAnswerDraft(e.target.value)} placeholder="Share what you know. Be specific and helpful…" style={{ width: "100%", boxSizing: "border-box", minHeight: 110, border: "1.5px solid var(--sk-line-2)", borderRadius: 8, padding: "12px 14px", resize: "vertical", font: "400 13.5px/1.65 Poppins,sans-serif", color: "var(--sk-ink)", outline: "none", background: "#fff" }} />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 10 }}>
              <button onClick={() => setAnswerOpen(false)} className="fm2-btn-ghost">Cancel</button>
              <button onClick={submitAnswer} className="fm2-btn-green">Post Answer</button>
            </div>
          </div>
        )}
      </div>

      {/* Answers header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 2px" }}>
        <span style={{ font: "800 14px Poppins, sans-serif", color: "var(--sk-green-dark)" }}>{answers.length} {answers.length === 1 ? "Answer" : "Answers"}</span>
        <div style={{ display: "flex", gap: 3, background: "#fff", border: "1px solid var(--sk-line-2)", borderRadius: 50, padding: 3 }}>
          {sortTab("top", "Top")}
          {sortTab("recent", "Recent")}
        </div>
      </div>

      {answers.length === 0 ? (
        <div className="fm2-empty-card">No answers yet. Be the first to answer.</div>
      ) : (
        answers.map((a) => {
          const ownsAnswer = user?.username && user.username === a.author_username;
          return (
            <AnswerCard
              key={a.id}
              answer={a}
              canAccept={isOwner}
              onAccept={onAccept}
              onEdit={ownsAnswer ? onEditReply : undefined}
              onDelete={ownsAnswer ? onDeleteReply : undefined}
            />
          );
        })
      )}

      {/* Comments */}
      <div className="fm2-card" style={{ padding: "16px 18px" }}>
        <div className="fm2-section-hd">Comments ({(q.comments || []).length})</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input className="fm2-input" placeholder="Add a comment…" value={commentDraft} onChange={(e) => setCommentDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submitComment(); } }} />
          <button className="fm2-btn-green" style={{ padding: "9px 16px" }} onClick={submitComment}>Comment</button>
        </div>
        <CommentThread comments={q.comments || []} onReply={onReply} onEdit={onEditReply} onDelete={onDeleteReply} />
      </div>

      {editOpen && (
        <EditQuestionModal
          thread={q}
          onClose={() => setEditOpen(false)}
          onSaved={() => { setEditOpen(false); showToast("Changes saved"); load(); }}
        />
      )}
    </div>
  );
}
