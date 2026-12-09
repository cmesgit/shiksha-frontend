// PLACEMENT: src/counselling/CounsellorPage.jsx   (landing/frontend app)
//
// Counsellor profile → book → confirmation. The markup is the v3 board's
// COUNSELLOR PROFILE + BOOKING block, converted element for element and
// styled by ccBoard.css; the data is real:
//   • slots come from GET /counselors/<id>/slots/ (already minus booked
//     times). The backend re-validates on POST, so a raced slot returns 409
//     and we refresh the picker instead of double-booking.
//   • the confirmation copy follows the server: with booking approval on the
//     appointment is a REQUEST ("Session requested!"); otherwise it is booked.
//   • "Similar counsellors" are real listed counsellors sharing a
//     specialisation, with the same real "Available" rule as the list page.
// Not on the board but kept because real profiles have them: student reviews.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import {
  bookAppointment, getCounsellor, getCounsellorReviews, getCounsellors, getSlots,
} from "../api/counselling";
import { APP_URL } from "../config/urls";
import CounsellingShell, { initialsOf, gradOf, EXPERIENCE_LABELS } from "./CounsellingShell";
import useHeaderOffset from "./useHeaderOffset";

const dayKey = (iso) => iso.slice(0, 10);
const fmtDay = (iso) => {
  const d = new Date(iso);
  return { num: d.getDate(), label: d.toLocaleDateString("en-IN", { weekday: "short" }), month: d.toLocaleDateString("en-IN", { month: "short" }) };
};
// "6:00 PM", as the board writes it (en-IN alone gives "6:00 pm").
const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
const icsStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

// Keyed on the id, so moving to a similar counsellor starts from a clean
// picker instead of carrying the last one's slot and topic across.
export default function CounsellorPage() {
  const { id } = useParams();
  return <CounsellorProfile key={id} id={id} />;
}

function CounsellorProfile({ id }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const shellRef = useRef(null);
  useHeaderOffset(shellRef);

  const [c, setC] = useState(null);
  const [slots, setSlots] = useState(null);
  const [pickedDay, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState(null); // appointment after success
  const [reviews, setReviews] = useState([]);
  const [others, setOthers] = useState([]);
  const [relFree, setRelFree] = useState({});

  useEffect(() => {
    let live = true;
    getCounsellor(id).then((d) => live && setC(d)).catch(() => live && setError("Counsellor not found."));
    getSlots(id, 14).then((d) => live && setSlots(d.slots || [])).catch(() => live && setSlots([]));
    getCounsellorReviews(id).then((d) => live && setReviews(d.results || [])).catch(() => live && setReviews([]));
    getCounsellors().then((d) => live && setOthers(d.results || [])).catch(() => {});
    window.scrollTo(0, 0);
    return () => { live = false; };
  }, [id]);

  const related = useMemo(() => {
    if (!c) return [];
    const mine = new Set((c.specializations || []).map((s) => s.id));
    const rest = others.filter((o) => String(o.id) !== String(c.id));
    const near = rest.filter((o) => (o.specializations || []).some((s) => mine.has(s.id)));
    return (near.length ? near : rest).slice(0, 3);
  }, [c, others]);

  useEffect(() => {
    let live = true;
    related.forEach((r) => getSlots(r.id, 7)
      .then((d) => live && setRelFree((m) => ({ ...m, [r.id]: (d.slots || [])[0] || false })))
      .catch(() => {}));
    return () => { live = false; };
  }, [related]);

  const days = useMemo(() => {
    if (!slots) return [];
    const map = new Map();
    for (const s of slots) {
      const k = dayKey(s);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(s);
    }
    return [...map.entries()];
  }, [slots]);

  // The picked day, or the first day with an open slot.
  const day = days.some(([k]) => k === pickedDay) ? pickedDay : (days[0]?.[0] ?? null);

  // The board requires a topic before booking ("Add a session topic to continue").
  const topicOk = note.trim().length > 0;

  const confirm = async () => {
    if (!slot || !topicOk) return;
    if (!isAuthenticated) {
      openAuth({ reason: "counselling", next: `/counselling/counsellors/${id}` });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const appt = await bookAppointment({
        counselor_id: Number(id),
        scheduled_at: slot,
        student_note: note.trim(),
      });
      setBooked(appt);
      window.scrollTo?.(0, 0);
    } catch (e) {
      if (e?.response?.status === 409) {
        setError("That slot was just taken — here are the updated times.");
        setSlot(null);
        getSlots(id, 14).then((d) => setSlots(d.slots || []));
      } else {
        setError(e?.response?.data?.detail || "Couldn't book — please try again.");
      }
    }
    setBusy(false);
  };

  const goBack = () => (location.key !== "default" ? navigate(-1) : navigate("/counselling/counsellors"));

  if (!c) {
    return (
      <CounsellingShell crumb=" / Counsellors" step="book" board>
        {error ? <div className="sc-error">{error}</div> : <div className="sc-skel" style={{ height: 260 }} />}
      </CounsellingShell>
    );
  }

  const title = EXPERIENCE_LABELS[c.years_experience] || "Career counsellor";
  const firstName = (c.display_name || "").replace(/^(Dr\.?\s+)?/, "").split(" ")[0];
  const rated = Number(c.avg_rating) > 0;
  const ratingText = rated ? Number(c.avg_rating).toFixed(1) : "New";
  const reviewsText = rated ? `${c.rating_count} review${c.rating_count === 1 ? "" : "s"}` : "No reviews yet";
  const langs = (c.languages || []).join(", ");

  const summaryDay = slot ? fmtDay(slot) : null;
  const bookSummaryTitle = slot ? `${summaryDay.label}, ${summaryDay.num} ${summaryDay.month} · ${fmtTime(slot)}` : "No slot selected yet";
  const bookSummarySub = slot ? `${c.session_duration_minutes} minute online session` : "Pick a date and time below";
  const confirmLabel = busy ? "Booking…"
    : !slot ? "Pick a time to continue"
      : !topicOk ? "Add a session topic to continue"
        : `Confirm — ${fmtTime(slot)}`;

  if (booked) {
    const pending = booked.status === "pending";
    const at = new Date(booked.scheduled_at);
    const bd = fmtDay(booked.scheduled_at);
    const bookedDate = `${bd.label}, ${bd.num} ${bd.month}`;
    const bookedTime = fmtTime(booked.scheduled_at);
    const addToCalendar = () => {
      const mins = booked.duration_minutes || c.session_duration_minutes || 60;
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ShikshaCom//Counselling//EN", "BEGIN:VEVENT",
        `UID:appointment-${booked.id}@shikshacom`,
        `DTSTAMP:${icsStamp(new Date())}`,
        `DTSTART:${icsStamp(at)}`,
        `DTEND:${icsStamp(new Date(at.getTime() + mins * 60000))}`,
        `SUMMARY:Career session with ${c.display_name}`,
        `DESCRIPTION:Topic: ${(booked.student_note || note).replace(/\r?\n/g, " ")}`,
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      const a = document.createElement("a");
      a.href = url; a.download = "career-session.ics"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    return (
      <CounsellingShell crumb={pending ? " / Session requested" : " / Session booked"} step="book" board>
        <div className="stu-shell-content">
          <div className="sc-confirm">
            <div className="tick">
              ✓
            </div>
            <h1 className="sc-h1" style={{ fontSize: "26px", marginBottom: "6px" }}>
              {pending ? "Session requested!" : "Session booked!"}
            </h1>
            <p className="sc-sub" style={{ margin: "0 auto 24px", maxWidth: "420px" }}>
              {pending ? "Your request has been sent to " : "Your session with "}
              <b style={{ color: "#125027" }}>
                <span className="sc-interp">{c.display_name}</span>
              </b>
              {pending ? ". You'll get a confirmation email once they accept." : " is confirmed. The details are in your email and notifications."}
            </p>
            <div style={{ background: "#fff", border: "1px solid #d8e6c8", borderRadius: "14px", padding: "18px 20px", textAlign: "left", maxWidth: "420px", margin: "0 auto 22px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", paddingBottom: "14px", borderBottom: "1px solid #eef3e8", marginBottom: "14px" }}>
                <span style={{ background: gradOf(c.display_name), color: "#fff", width: "42px", height: "42px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", font: "800 15px 'Montserrat',sans-serif", flex: "none" }}>
                  <span className="sc-interp">{initialsOf(c.display_name)}</span>
                </span>
                <div>
                  <div style={{ font: "700 14px 'Poppins',sans-serif", color: "#18261a" }}>
                    <span className="sc-interp">{c.display_name}</span>
                  </div>
                  <div style={{ font: "400 12px 'Poppins',sans-serif", color: "#8a9e82", marginTop: "1px" }}>
                    <span className="sc-interp">{title}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ width: "28px", height: "28px", background: "rgba(18,80,39,.08)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", flex: "none", color: "#125027" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2">
                      </rect>
                      <path d="M16 2v4M8 2v4M3 10h18">
                      </path>
                    </svg>
                  </span>
                  <span style={{ font: "500 13px 'Poppins',sans-serif", color: "#18261a" }}>
                    <span className="sc-interp">{bookedDate}</span>{" · "}<span className="sc-interp">{bookedTime}</span>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ width: "28px", height: "28px", background: "rgba(18,80,39,.08)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", flex: "none", color: "#125027" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="9">
                      </circle>
                      <path d="M12 8v4l3 2">
                      </path>
                    </svg>
                  </span>
                  <span style={{ font: "500 13px 'Poppins',sans-serif", color: "#18261a" }}>
                    <span className="sc-interp">{`${booked.duration_minutes || c.session_duration_minutes} minute online session`}</span>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                  <span style={{ width: "28px", height: "28px", background: "rgba(18,80,39,.08)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", flex: "none", color: "#125027", marginTop: "1px" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">
                      </path>
                    </svg>
                  </span>
                  <span style={{ font: "500 13px 'Poppins',sans-serif", color: "#18261a" }}>
                    <span className="sc-interp">{booked.student_note || note.trim()}</span>
                  </span>
                </div>
              </div>
            </div>
            <div style={{ background: "rgba(15,143,126,.07)", border: "1px solid rgba(15,143,126,.22)", borderRadius: "12px", padding: "16px 20px", textAlign: "left", maxWidth: "420px", margin: "0 auto 22px" }}>
              <div style={{ font: "700 13px 'Montserrat',sans-serif", color: "#0d7a67", marginBottom: "5px" }}>
                Make your session more impactful
              </div>
              <div style={{ font: "400 12.5px/1.6 'Poppins',sans-serif", color: "rgba(14,28,15,.65)" }}>
                Fill the pre-session assessment — six short sections your counsellor reads before the call. It turns a get-to-know-you session into a working one.
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link className="sc-btn" to={`/counselling/appointments/${booked.id}/assessment`}>
                Take the assessment
              </Link>
              <a className="sc-btn ghost" href={`${APP_URL}/counseling/appointments`}>
                Go to my activity
              </a>
            </div>
            <button style={{ background: "none", border: "none", marginTop: "16px", font: "600 12.5px 'Poppins',sans-serif", color: "#1b9c85", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }} onClick={addToCalendar}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2">
                </rect>
                <path d="M16 2v4M8 2v4M3 10h18">
                </path>
              </svg>
              Add to calendar
            </button>
          </div>
        </div>
      </CounsellingShell>
    );
  }

  return (
    <CounsellingShell crumb={` / ${c.display_name}`} step="book" board>
      <div className="stu-shell-content" ref={shellRef}>
        {error && <div className="sc-error">{error}</div>}
          <button className="cx-back" onClick={goBack}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6">
              </path>
            </svg>
            {" "}Back
          </button>
          <div className="cx-head">
            <span className="sc-avatar" style={{ background: gradOf(c.display_name) }}>
              {c.photo_url ? <img src={c.photo_url} alt="" /> : <span className="sc-interp">{initialsOf(c.display_name)}</span>}
            </span>
            <div style={{ flex: "1", minWidth: "0" }}>
              <div className="nm">
                <span className="sc-interp">{c.display_name}</span>
              </div>
              <div className="ti">
                <span className="sc-interp">{title}</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", background: "rgba(18,80,39,.06)", borderRadius: "8px", padding: "6px 12px" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#f5a623" stroke="none">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z">
                    </path>
                  </svg>
                  <span style={{ font: "700 13px 'Poppins',sans-serif", color: "#14201a" }}>
                    <span className="sc-interp">{ratingText}</span>
                  </span>
                  <span style={{ font: "400 11.5px 'Poppins',sans-serif", color: "#8a9e82" }}>
                    <span className="sc-interp">{reviewsText}</span>
                  </span>
                </div>
                {langs && <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", background: "rgba(18,80,39,.06)", borderRadius: "8px", padding: "6px 12px" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0d7a67" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2">
                    </path>
                    <circle cx="9" cy="7" r="4">
                    </circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75">
                    </path>
                  </svg>
                  <span style={{ font: "600 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                    {"Speaks "}<span className="sc-interp">{langs}</span>
                  </span>
                </div>}
              </div>
            </div>
          </div>
          <div className="cx-wrap">
            <div>
              <div className="sc-card">
                <div className="cx-sec" style={{ marginTop: "0" }}>
                  <div className="lb" style={{ color: "#0D7A67" }}>
                    {"Why book with "}<span className="sc-interp">{firstName}</span>?
                  </div>
                  {c.bio && <p>
                    <span className="sc-interp">{c.bio}</span>
                  </p>}
                  {c.qualifications && <div className="cx-info-i" style={{ marginTop: "12px" }}>
                    <div>
                      <em style={{ color: "#0D7A67", fontSize: "10.5px" }}>
                        Qualifications
                      </em>
                      <b style={{ color: "#14201AC7", fontWeight: "400", fontSize: "14px" }}>
                        <span className="sc-interp">{c.qualifications}</span>
                      </b>
                    </div>
                  </div>}
                </div>
                <div className="cx-div">
                </div>
                <div className="cx-info-i">
                  <span className="ico">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2 3 7v6c0 5 3.8 8 9 9 5.2-1 9-4 9-9V7z">
                      </path>
                    </svg>
                  </span>
                  <div>
                    <em>
                      Areas of expertise
                    </em>
                    <div className="sc-tags" style={{ marginTop: "6px" }}>
                      {(c.specializations || []).map((t) => (
                        <span key={t.id} className="sc-badge teal">
                          <span className="sc-interp">{t.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                {reviews.length > 0 && (
                  // Real reviews; the board's demo profile has none to show.
                  <>
                    <div className="cx-div" />
                    <div className="cx-sec">
                      <div className="lb" style={{ color: "#0D7A67" }}>What students say</div>
                      {reviews.slice(0, 5).map((r) => (
                        <p key={r.id}>
                          <b style={{ color: "#f5a623" }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</b>{" "}
                          <b>{r.student_name}</b>{r.comment ? ` — ${r.comment}` : ""}
                        </p>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="sc-card" style={{ position: "sticky", top: "calc(var(--cf-header-h, 78px) + 14px)", padding: "28px" }}>
              <div style={{ marginBottom: "20px" }}>
                <div className="cx-book-title">
                  Book a session
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <span style={{ font: "500 12px 'Poppins',sans-serif", color: "#8a9e82" }}>
                    <span className="sc-interp">{`Online · ${c.session_duration_minutes} min · No charge`}</span>
                  </span>
                </div>
              </div>
              <div className="cx-book-sum" style={{ background: "rgba(18,80,39,.06)", borderColor: "rgba(18,80,39,.18)" }}>
                <span className="ic">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2">
                    </rect>
                    <path d="M16 2v4M8 2v4M3 10h18">
                    </path>
                  </svg>
                </span>
                <div>
                  <b>
                    <span className="sc-interp">{bookSummaryTitle}</span>
                  </b>
                  <em>
                    <span className="sc-interp">{bookSummarySub}</span>
                  </em>
                </div>
              </div>
              <div style={{ height: "1px", background: "rgba(18,45,30,.07)", margin: "20px 0" }}>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <label className="sc-label" style={{ margin: "0" }}>
                  Select a date
                </label>
                {days.length > 0 && <span style={{ font: "500 11.5px 'Poppins',sans-serif", color: "#0d7a67", background: "rgba(13,122,103,.08)", borderRadius: "100px", padding: "3px 10px" }}>
                  {`Next available: ${fmtDay(days[0][1][0]).label}`}
                </span>}
              </div>
              {slots === null && <div className="sc-skel" style={{ height: 120 }} />}
              {slots !== null && days.length === 0 && (
                <div className="sc-empty">No open slots in the next two weeks — check back soon.</div>
              )}
              {days.length > 0 && <>
              <div className="sc-days" style={{ marginTop: "8px" }}>
                {days.map(([k, list]) => { const d = fmtDay(list[0]); return (<React.Fragment key={k}>
                  <button className={`sc-day${day === k ? " on" : ""}`} onClick={() => { setDay(k); setSlot(null); }}>
                    <span>
                      <span className="sc-interp">{d.label}</span>
                    </span>
                    <b>
                      <span className="sc-interp">{d.num}</span>
                    </b>
                    <span>
                      <span className="sc-interp">{d.month}</span>
                    </span>
                  </button>
                </React.Fragment>); })}
              </div>
              <label className="sc-label" style={{ marginTop: "20px" }}>
                Select a time
              </label>
              <div className="sc-times" style={{ marginTop: "8px" }}>
                {(days.find(([k]) => k === day)?.[1] || []).map((s) => (
                  <button key={s} className={`sc-time${slot === s ? " on" : ""}`} onClick={() => setSlot(s)}>
                    <span className="sc-interp">{fmtTime(s)}</span>
                  </button>
                ))}
              </div>
              </>}
              <div style={{ height: "1px", background: "rgba(18,45,30,.07)", margin: "20px 0" }}>
              </div>
              <div className="sc-field">
                <label className="sc-label">
                  Session topic
                </label>
                <textarea className="sc-textarea" style={{ minHeight: "72px", marginTop: "8px" }} placeholder="e.g. Torn between engineering and design — which suits me better?" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}>
                </textarea>
              </div>
              <button className="sc-btn" style={{ width: "100%", justifyContent: "center", marginTop: "16px" }} disabled={!slot || !topicOk || busy} onClick={confirm}>
                <span className="sc-interp">{confirmLabel}</span>
              </button>
              <div className="cx-book-foot" style={{ marginTop: "12px" }}>
                You'll get a confirmation and meeting link by email.
              </div>
            </div>
          </div>
          {related.length > 0 && <div style={{ marginTop: "32px" }}>
            <div className="lms-sechead-row" style={{ marginBottom: "16px" }}>
              <div className="lms-sechead" style={{ margin: "0" }}>
                <h2 style={{ font: "700 18px 'Montserrat',sans-serif", color: "#14201a", margin: "0", letterSpacing: "-.3px" }}>
                  Similar counsellors
                </h2>
              </div>
              <Link className="sc-viewall" to="/counselling/counsellors">
                View all →
              </Link>
            </div>
            <div className="sc-grid3">
              {related.map((r) => { const free = relFree[r.id]; const open = () => navigate(`/counselling/counsellors/${r.id}`); return (<React.Fragment key={r.id}>
                <div className="lms-cslr" onClick={open} style={{ cursor: "pointer" }}>
                  <div className="lms-cslr-b">
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
                      <div className="sc-cslr-head">
                        <span className="sc-avatar" style={{ background: gradOf(r.display_name) }}>
                          {r.photo_url ? <img src={r.photo_url} alt="" /> : <span className="sc-interp">{initialsOf(r.display_name)}</span>}
                        </span>
                        <div>
                          <div className="nm">
                            <span className="sc-interp">{r.display_name}</span>
                          </div>
                          <div className="mt">
                            <span className="sc-interp">{r.qualifications || EXPERIENCE_LABELS[r.years_experience] || "Counsellor"}</span>
                          </div>
                        </div>
                      </div>
                      {free !== undefined && <span style={{ font: "600 10.5px 'Poppins',sans-serif", color: free ? "#0d7a67" : "#8a9e82", background: free ? "rgba(13,122,103,.09)" : "rgba(18,45,30,.05)", borderRadius: "100px", padding: "3px 9px", whiteSpace: "nowrap", flex: "none" }}>
                        {free ? "Available" : "Booked up this week"}
                      </span>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "10px 0", borderTop: "1px solid rgba(18,45,30,.07)", borderBottom: "1px solid rgba(18,45,30,.07)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#f5a623" stroke="none">
                          <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z">
                          </path>
                        </svg>
                        <span style={{ font: "700 12.5px 'Poppins',sans-serif", color: "#14201a" }}>
                          <span className="sc-interp">{Number(r.avg_rating) > 0 ? Number(r.avg_rating).toFixed(1) : "New"}</span>
                        </span>
                      </div>
                      <span style={{ font: "400 11.5px 'Poppins',sans-serif", color: "#8a9e82" }}>
                        <span className="sc-interp">{r.session_count || 0}</span>+ sessions
                      </span>
                    </div>
                    <div className="sc-tags">
                      {(r.specializations || []).slice(0, 3).map((t) => (
                        <span key={t.id} className="sc-badge teal">
                          <span className="sc-interp">{t.name}</span>
                        </span>
                      ))}
                    </div>
                    <button type="button" className="sc-btn green sm" onClick={(e) => { e.stopPropagation(); open(); }} style={{ justifyContent: "center", borderRadius: "12px" }}>
                      View profile &amp; book
                    </button>
                  </div>
                </div>
              </React.Fragment>); })}
            </div>
          </div>}
      </div>
    </CounsellingShell>
  );
}
