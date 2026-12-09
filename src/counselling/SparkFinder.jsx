// PLACEMENT: src/counselling/SparkFinder.jsx   (landing/frontend app)
//
// Workflow §5 — "Spark Finder", the 12-question career alignment quiz for
// students who don't know where to start. Rebuilt to the v3 design.
//
// What changed from the first version, and why it matters:
//   • 12 statements rated on a 3-point scale (Not me / A little / That's me,
//     weighted 0/1/2), not 7 either-or taps. Weighting is what lets a
//     lukewarm "a little" register without outvoting a real "that's me".
//   • Scores land on EIGHT NAMED PERSONAS (SPARK_PERSONAS in careerVocab.js)
//     rather than straight onto specialization names, so the result can be
//     explained to the student instead of just silently applied.
//   • There is a RESULT SCREEN. The old version saved and redirected without
//     ever showing what it found — the student answered seven questions and
//     landed on a different page with no idea why. Now the result is shown,
//     and "Use these interests" is an explicit choice.
//   • Back genuinely undoes: it pops the answer AND subtracts that answer's
//     weight from its category. Decrementing without storing the per-answer
//     weight would corrupt the score on any non-zero answer.
//
// Still no new backend surface: the result is written through the existing
// intake endpoint as career_interest_ids, same as before.

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getSpecializations, saveIntake } from "../api/counselling";
import CounsellingShell from "./CounsellingShell";
import { SPARK_PERSONAS, assertPersonaSpecsExist } from "./careerVocab";

// Statement → the persona it scores for. Order is the v3 order: categories
// are interleaved so no one persona's questions arrive in a block.
const QUESTIONS = [
  ["I love figuring out how machines, apps or gadgets work.", "tech"],
  ["I lose track of time when I'm drawing, designing or making things.", "creative"],
  ["Helping someone finally understand something makes my day.", "people"],
  ["I'm curious about the body, plants, space or why nature works.", "science"],
  ["I like being in charge — organising people or running events.", "business"],
  ["Coding or cracking a tricky logic puzzle sounds fun to me.", "tech"],
  ["I enjoy performing, making music, videos or telling stories.", "media"],
  ["I notice when something is unfair and want to fix it.", "justice"],
  ["Sports, fitness or being outdoors is where I feel alive.", "action"],
  ["I'd love to start my own business or side-hustle one day.", "business"],
  ["I like experiments and asking 'but why does that happen?'", "science"],
  ["I'd love to create art or content that lots of people enjoy.", "creative"],
];

const OPTIONS = [
  ["Not me", "Doesn't describe me", "✕", "no", 0],
  ["A little", "Somewhat like me", "–", "mid", 1],
  ["That's me", "Describes me well", "✓", "yes", 2],
];

export default function SparkFinder() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [answers, setAnswers] = useState([]);   // one weight per answered question
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login", { state: { from: "/counselling/spark" } });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const step = answers.length;
  const done = step >= QUESTIONS.length;

  // Derive scores from the answer list rather than keeping a running tally.
  // One source of truth means Back can't drift out of sync with the scores.
  const ranked = useMemo(() => {
    const scores = {};
    answers.forEach((w, i) => {
      const cat = QUESTIONS[i][1];
      scores[cat] = (scores[cat] || 0) + w;
    });
    return Object.entries(SPARK_PERSONAS)
      .map(([k, p]) => ({ key: k, persona: p, score: scores[k] || 0 }))
      .sort((a, b) => b.score - a.score);
  }, [answers]);

  const primary = ranked[0];
  const secondary = ranked[1]?.score > 0 ? ranked[1] : null;

  // Shown to the student. Careers, not specializations — see careerVocab.js.
  const careers = useMemo(() => {
    if (!done) return [];
    const list = primary.persona.careers.slice(0, 3);
    if (secondary) list.push(secondary.persona.careers[0]);
    return [...new Set(list)];
  }, [done, primary, secondary]);

  const useResult = async () => {
    setBusy(true);
    setError("");
    try {
      const specs = await getSpecializations();
      assertPersonaSpecsExist(specs.map((s) => s.name));
      const byName = new Map(specs.map((s) => [s.name, s.id]));

      const wanted = [...primary.persona.specs, ...(secondary?.persona.specs || [])];
      const ids = [...new Set(wanted.map((n) => byName.get(n)).filter(Boolean))].slice(0, 5);

      // Every name missing from the live directory means we'd save an empty
      // interest list and send the student to a path page built on nothing.
      // Say so instead of silently "succeeding".
      if (ids.length === 0) {
        setError("We couldn't match your result to the current interest list. "
          + "Your answers are safe — try the full career profile instead.");
        setBusy(false);
        return;
      }

      await saveIntake({ career_interest_ids: ids });
      // As on the board: the result pre-picks the interests and opens the
      // profile wizard, rather than jumping straight to a report.
      navigate("/counselling/profile");
    } catch {
      setError("Couldn't save your answers — check your connection and try again.");
      setBusy(false);
    }
  };

  const answer = (weight) => { setAnswers([...answers, weight]); window.scrollTo(0, 0); };
  const back = () => { setAnswers(answers.slice(0, -1)); window.scrollTo(0, 0); };
  const restart = () => { setAnswers([]); setError(""); window.scrollTo(0, 0); };

  const total = QUESTIONS.length;
  const progress = `${Math.round((Math.min(step, total) / total) * 100)}%`;
  const anyStream = /any/i.test(primary.persona.stream || "");

  // Markup is the v3 board's SPARK FINDER block, element for element
  // (inline styles as the board has them), styled by ccBoard.css.
  return (
    <CounsellingShell crumb=" / Spark Finder" board>
      <div className="sc-spark">
        {error && <div className="sc-error">{error}</div>}

        {!done && (
          <>
            <div className="sc-spark-head">
              <span className="sc-spark-badge">✦ Spark Finder</span>
              <h1 className="sc-h1" style={{ margin: "12px 0 5px" }}>What kind of thinker are you?</h1>
              <p className="sc-sub" style={{ margin: "0 auto", maxWidth: "480px" }}>12 honest taps. No right answers — just pick what feels most like you.</p>
            </div>
            <div className="sc-spark-card">
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "24px" }}>
                <div style={{ flex: "1", height: "4px", background: "rgba(18,45,30,.08)", borderRadius: "100px", overflow: "hidden" }}>
                  <div style={{ height: "100%", background: "linear-gradient(90deg,#1b9c85,#125027)", borderRadius: "100px", width: progress, transition: "width .35s cubic-bezier(.4,0,.2,1)" }} />
                </div>
                <div style={{ font: "600 12px 'Poppins',sans-serif", color: "#8a9e82", whiteSpace: "nowrap", flex: "none" }}>
                  <span className="sc-interp">{`Question ${Math.min(step + 1, total)} of ${total}`}</span>
                </div>
              </div>
              <div className="sc-spark-q" style={{ minHeight: "0" }}><span className="sc-interp">{QUESTIONS[step][0]}</span></div>
              <div className="sc-spark-opts">
                {OPTIONS.map(([label, sub, icon, cls, weight]) => (
                  <button key={label} className={`sc-spark-opt ${cls}`} onClick={() => answer(weight)}>
                    <span className="spark-ic"><span className="sc-interp">{icon}</span></span>
                    <b><span className="sc-interp">{label}</span></b>
                    <span className="spark-sub"><span className="sc-interp">{sub}</span></span>
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "22px" }}>
                {step > 0 && (
                  <button className="sc-spark-backlink" style={{ marginTop: "0" }} onClick={back}>← Back</button>
                )}
                <div style={{ flex: "1" }} />
                <div style={{ font: "400 12px 'Poppins',sans-serif", color: "#b0c0a8" }}>Tap any option to advance</div>
              </div>
            </div>
          </>
        )}

        {done && (
          <>
            <div className="sc-spark-head">
              <span className="sc-spark-badge">✦ Spark Finder</span>
            </div>
            <div className="sc-spark-result">
              <div style={{ width: "72px", height: "72px", borderRadius: "18px", background: "linear-gradient(135deg,#0e3f22,#1b9c85)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: "32px", lineHeight: "1" }}>
                <span className="sc-interp">{primary.persona.emoji}</span>
              </div>
              <div style={{ font: "700 11px 'Poppins',sans-serif", color: "#0d7a67", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: "8px" }}>Your spark type</div>
              <div className="sc-spark-reslabel"><span className="sc-interp">{primary.persona.label}</span></div>
              <p className="sc-spark-resblurb"><span className="sc-interp">{primary.persona.blurb}</span></p>
              {secondary && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(13,122,103,.07)", border: "1px solid rgba(13,122,103,.18)", borderRadius: "100px", padding: "7px 16px", marginBottom: "22px" }}>
                  <span style={{ font: "500 12.5px 'Poppins',sans-serif", color: "#0d7a67" }}>Also a streak of</span>
                  <span style={{ font: "700 12.5px 'Poppins',sans-serif", color: "#0d7a67" }}>
                    <span className="sc-interp">{`${secondary.persona.emoji} ${secondary.persona.label}`}</span>
                  </span>
                </div>
              )}
              <div style={{ height: "1px", background: "rgba(18,45,30,.07)", margin: "0 0 22px" }} />
              <div className="sc-spark-reslead">Careers worth exploring</div>
              <div className="sc-spark-chips">
                {careers.map((c) => <span key={c} className="sc-spark-chip"><span className="sc-interp">{c}</span></span>)}
              </div>
              <div className="sc-spark-streamnote">
                <span className="sc-interp">{anyStream ? "Open to students from " : "Commonly studied in the "}</span>
                <b><span className="sc-interp">{anyStream ? "any stream" : primary.persona.stream}</span></b>
                <span className="sc-interp">{anyStream ? "" : " stream"}</span>
              </div>
              <div className="sc-spark-actions">
                <button className="sc-btn" onClick={useResult} disabled={busy}>
                  {busy ? "Saving…" : "Use this to build my profile"}
                </button>
                <button className="sc-btn ghost" onClick={() => navigate("/counselling/india")}>Explore related guides</button>
              </div>
              <button className="sc-spark-backlink" onClick={restart}>↻ Retake the quiz</button>
            </div>
          </>
        )}
      </div>
    </CounsellingShell>
  );
}
