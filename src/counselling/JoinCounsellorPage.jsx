// /counselling/join — the public way in for a career counsellor
// (COUNSELLING_FLOW_PLAN.md decision D6).
//
// Before this there was none. The application form lives in the counsellor
// console (teacher app, /teacher/counsellor), and that console's gate only
// admitted teachers and people who were ALREADY counsellors — so an outside
// counsellor could not reach the form at all, and prod had 0 counsellors.
//
// This page explains the role, makes sure the visitor is signed in (the
// auth modal returns here via `next`, which only accepts same-site paths —
// hence a page on this site rather than a link straight to the console),
// then hands over to the console, where the form and the review status live.

import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { useAuthModal } from "../contexts/AuthModalContext";
import { TEACHER_URL } from "../config/urls";
import CounsellingShell from "./CounsellingShell";

const APPLY_URL = `${TEACHER_URL}/teacher/counsellor`;

const STEPS = [
  ["Apply", "Tell us about your qualifications, experience, languages and the areas you guide students in."],
  ["We review it", "The ShikshaCom team checks your profile. You'll get a notification either way, with a note if we need more."],
  ["Set your hours", "Once approved, choose the weekly times you're available. Students can only book inside them."],
  ["Meet students", "Sessions happen in a private video room on ShikshaCom. You'll see each student's profile and assessment before you start, and write them a report after."],
];

export default function JoinCounsellorPage() {
  const { isAuthenticated } = useAuth();
  const { openAuth } = useAuthModal();
  const next = "/counselling/join";

  return (
    <CounsellingShell crumb=" / Become a counsellor">
      <h1 className="sc-h1">Become a ShikshaCom counsellor</h1>
      <p className="sc-lede" style={{ maxWidth: 640 }}>
        Guide students from Class 6 to UG through stream, exam, college and
        career choices — one-to-one, on your own schedule. Sessions are free
        for students.
      </p>

      <div className="sc-grid2" style={{ marginTop: 18 }}>
        {STEPS.map(([title, body], i) => (
          <div key={title} className="sc-card">
            <div className="sc-cslr-name">{i + 1}. {title}</div>
            <p className="sc-lede" style={{ margin: "6px 0 0" }}>{body}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
        {isAuthenticated ? (
          <a className="sc-btn" href={APPLY_URL}>Continue to the application →</a>
        ) : (
          <>
            <button className="sc-btn" onClick={() => openAuth({ mode: "signup", reason: "counselling", next })}>
              Create an account to apply
            </button>
            <button className="sc-btn ghost" onClick={() => openAuth({ mode: "login", reason: "counselling", next })}>
              I already have an account
            </button>
          </>
        )}
      </div>
    </CounsellingShell>
  );
}
