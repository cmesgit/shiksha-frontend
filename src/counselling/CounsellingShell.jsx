// PLACEMENT: src/counselling/CounsellingShell.jsx   (NEW FILE — landing/frontend app)
//
// Section chrome: green sub-bar with breadcrumb + the funnel step
// indicator (Profile → My Path → Counsellors → Book) from the approved
// workflow. Rendered INSIDE the site's <Page> wrapper — Navbar/Footer
// stay untouched, exactly like the forum shell.

import React from "react";
import { Link } from "react-router-dom";
import "./counselling.css";
import "./ccBoard.css";
import useCounsellorsLive from "./useCounsellorsLive";
import PageBack from "../components/PageBack";

export const STEPS = [
  ["profile", "1 · Profile", "/counselling/profile"],
  ["path", "2 · My Path", "/counselling/path"],
  ["matches", "3 · Counsellors", "/counselling/counsellors"],
  ["book", "4 · Book", null],
];

// With zero counsellors approved, steps 3-4 lead nowhere useful — the
// rail truncates to Profile/Path until useCounsellorsLive reports a real
// directory. Read here rather than threaded through every call site
// (ProfileWizard, MatchesPage, CounsellorPage, ...) as a `step` prop
// concern instead of a page concern.
// `nav` replaces the crumb/step rail in the sub-bar rather than stacking
// below it: Admission Abroad's own product nav (AbroadNav) occupies this
// row on the board, and rendering both gave /admission/abroad/countries two
// chrome bars reading "Career Counselling" and "Admission Abroad / Country
// guides" one above the other.
// `bare` drops the sub-bar entirely. The Career Counselling v3 board draws
// the landing with the site header and NOTHING between it and the hero —
// no "Career Counselling" crumb. Every other counselling screen is a page
// INSIDE that section and still wants the crumb, so this is opt-in per page
// rather than a change to the shell's default.
// `plain` drops the section's pale-green tint for a white page, which is how
// the v3 board draws Study in India. Separate from `bare`: `bare` also removes
// the sub-bar and swaps in the landing's cream gradient, whereas `plain` keeps
// the breadcrumb and only changes the backdrop.
// `board` opts a page into the v3 board's own stylesheet (ccBoard.css, scoped
// under .ccb) and the board's page backdrop. Opt-in per page while screens
// are moved onto the board's markup one at a time; pages still on the older
// hand-copied styles leave it off.
export default function CounsellingShell({ crumb = "", step = null, nav = null, bare = false, plain = false, board = false, children }) {
  const { live: counsellorsLive } = useCounsellorsLive();
  const steps = counsellorsLive ? STEPS : STEPS.slice(0, 2);
  const stepIndex = steps.findIndex(([k]) => k === step);
  const page = (
    <div className={`sc-page${bare ? " sc-page--bare" : ""}${plain ? " sc-page--plain" : ""}`}>
      {!bare && <div className="sc-subbar">
        <div className="sc-subbar-in">
          <PageBack inline />
          {nav || (
            <>
              <div className="sc-crumb">
                <Link to="/counselling">Career Counselling</Link>
                {Array.isArray(crumb)
                  // [label, to?] parts: the board links every part but the
                  // last ("Guides" → the library), see its crumbParts.
                  ? crumb.map(([label, to], i) => (
                    <React.Fragment key={label}>
                      <span className="sc-crumb-sep" aria-hidden="true">/</span>
                      {to && i < crumb.length - 1
                        ? <Link className="sc-crumb-mid" to={to}>{label}</Link>
                        : <span className="sc-crumb-cur" aria-current="page">{label}</span>}
                    </React.Fragment>
                  ))
                  : crumb && <span>{crumb}</span>}
              </div>
              {/* The v3 board draws no visible rail: `showSteps` is true only
                  on its profile wizard, and even there the rail's <sc-for>
                  has no body, so it renders an empty box. Its stylesheet's
                  later `.sc-steps` rule (the guides' numbered timeline) also
                  restyles this rail into a squashed column, which is what
                  dev showed. Board pages show the crumb alone. */}
              {!board && step && stepIndex !== -1 && (
                <div className="sc-steps">
                  {steps.map(([k, label, to], i) => {
                    const cls = `sc-step${k === step ? " on" : i < stepIndex ? " done" : ""}`;
                    return to && i < stepIndex ? (
                      <Link key={k} to={to} className={cls} style={{ textDecoration: "none" }}>{label}</Link>
                    ) : (
                      <span key={k} className={cls}>{label}</span>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>}
      <div className="sc-wrap" style={board ? { position: "relative" } : undefined}>{children}</div>
    </div>
    );
  // The board's rules are scoped as `.ccb .sc-page …`, so .ccb must sit
  // OUTSIDE .sc-page — on the same element, `.sc-page` rules would not match.
  return board ? <div className="ccb ccb-root">{page}</div> : page;
}

// ── tiny shared helpers ──
export const initialsOf = (s = "") =>
  String(s).trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

const GRADS = [
  "linear-gradient(135deg,#1b9c85,#125027)",
  "linear-gradient(135deg,#ff8f01,#d97600)",
  "linear-gradient(135deg,#125027,#1b9c85)",
];
export const gradOf = (s = "") =>
  GRADS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADS.length];

// Match % for the workflow's "Match Percentage": honest relative scale —
// the top-scoring counsellor anchors ~95%, others scale down with score;
// zero-signal profiles show "New match" instead of a fake number.
export const matchPercent = (score, maxScore) => {
  if (!maxScore || score <= 0) return null;
  return Math.max(35, Math.round(95 * (score / maxScore)));
};

export const EXPERIENCE_LABELS = {
  lt1: "<1 yr experience", "1_3": "1–3 yrs experience", "3_5": "3–5 yrs experience",
  "5_10": "5–10 yrs experience", "10plus": "10+ yrs experience",
};
