// PLACEMENT: src/counselling/ProfileWizard.jsx   (landing/frontend app)
//
// Workflow §6 — the adaptive profile wizard. Step 0 (everyone) followed by
// the two or three steps that belong to the chosen level.
//
// Replaces the four fixed steps (interests → skills → goals → preferences)
// that every student saw regardless of whether they were in Class 6 or three
// years into a job. The question sets live in wizardSteps.js; this file is
// the renderer plus the save mapping.
//
// Personal/education data still lives on the LearnerProfile and is NOT asked
// again here — the backend returns it read-only in the intake's `learner`
// block, which is the anti-duplication rule this app was built around.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getIntake, getSpecializations, saveIntake } from "../api/counselling";
import CounsellingShell from "./CounsellingShell";
import {
  AUDIENCES, HELP_OPTIONS, LEVELS, LOCATIONS, stepsFor,
} from "./wizardSteps";

// Columns that take a comma-joined string rather than an array.
const CSV_COLS = new Set(["skills"]);

function Chips({ options, selected, onToggle, single }) {
  return (
    <div className="sc-chips">
      {options.map((opt) => {
        const [val, label] = Array.isArray(opt) ? opt : [opt, opt];
        const on = single ? selected === val : (selected || []).includes(val);
        return (
          <button key={val} type="button" className={`sc-chip${on ? " on" : ""}`}
            onClick={() => onToggle(val)}>
            {label}
          </button>
        );
      })}
    </div>
  );
}

const labelOf = (list, v) => (list.find(([k]) => k === v) || [v, v])[1];

export default function ProfileWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();

  // ?audience=self|child|sibling|other, set by the landing page's
  // "Who is this for?" chips. Validated against AUDIENCES rather than
  // trusted: this is a public URL anyone can hand-edit, and an unknown
  // value would light up no chip while still counting as "answered".
  // Held in a ref, not read straight in the effects below: as a plain
  // value it becomes a dependency of the intake fetch, and a URL change
  // would then re-run that fetch and overwrite whatever the user has
  // already typed into the wizard. It only ever needs to be read once.
  const audienceParamRef = useRef(
    AUDIENCES.some(([v]) => v === searchParams.get("audience"))
      ? searchParams.get("audience")
      : ""
  );

  // ?location=india|abroad, set by the hub pages' "Get my … career report"
  // buttons — the board opens the wizard with that region ticked. Applied
  // only when the saved intake has no location yet, so it never overwrites
  // an answer the learner already gave.
  const locationParamRef = useRef(
    ["india", "abroad"].includes(searchParams.get("location")) ? searchParams.get("location") : ""
  );

  const [step, setStep] = useState(0);       // 0 = Step 0, then 1..N
  const [specs, setSpecs] = useState([]);
  const [learner, setLearner] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Step 0
  const [locations, setLocations] = useState([]);
  const [help, setHelp] = useState([]);
  const [audience, setAudience] = useState("");
  const [level, setLevel] = useState("");
  const [childClass, setChildClass] = useState("");
  const [childAge, setChildAge] = useState("");

  // Level-specific answers, keyed by field key
  const [answers, setAnswers] = useState({});
  const [interests, setInterests] = useState([]);   // Specialization ids

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login", { state: { from: "/counselling/profile" + (audienceParamRef.current ? `?audience=${audienceParamRef.current}` : "") } });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let live = true;
    Promise.all([getSpecializations(), getIntake()]).then(([sp, intake]) => {
      if (!live) return;
      setSpecs(sp);
      setLearner(intake.learner);
      setInterests((intake.career_interests || []).map((x) => x.id));
      setLocations(
        (intake.location_preference || []).length
          ? intake.location_preference
          : locationParamRef.current ? [locationParamRef.current] : []
      );
      setHelp(intake.help_needed || []);
      setAudience(intake.audience || audienceParamRef.current);
      // effective_level backfills from the learner's class for intakes that
      // predate the level column — see CounselingIntake.effective_level.
      setLevel(intake.level || intake.effective_level || "");
      setAnswers({
        ...(intake.level_answers || {}),
        // Pull the real columns back into the answer bag so a re-visit shows
        // what was saved, whichever field key maps to them.
        favourite_subjects: intake.favorite_subjects || "",
        skills: (intake.skills || "").split(",").map((s) => s.trim()).filter(Boolean),
        languages: intake.languages || "",
        industry: intake.preferred_industry || "",
      });
      setReady(true);
    }).catch(() => live && setError("Couldn't load your profile — please refresh."));
    return () => { live = false; };
  }, [isAuthenticated]);

  const steps = useMemo(() => stepsFor(level), [level]);
  // The v3 board treats abroad as a REGION of the same report, not a
  // separate product: everyone answers the same questions, and the report
  // gets an Abroad view (MyPathPage). "Not sure yet" is exclusive of the
  // other two, as on the board.
  const showsAbroadNotice = locations.includes("abroad");
  const toggleLocation = (v) => {
    if (v === "unsure") { setLocations(locations.includes("unsure") ? [] : ["unsure"]); return; }
    const rest = locations.filter((x) => x !== "unsure");
    setLocations(rest.includes(v) ? rest.filter((x) => x !== v) : [...rest, v]);
  };
  const totalDots = 1 + steps.length;

  const setAnswer = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));

  const toggleIn = (list, value) =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

  // Step 0 is complete once location, audience and level are chosen.
  const step0Valid = locations.length > 0 && !!audience && !!level;

  const finish = async () => {
    if (interests.length === 0) {
      setError("Pick at least one career interest — it's what matching runs on.");
      return;
    }
    setBusy(true);
    setError("");

    // Split the answer bag: fields that declare a `col` go to real columns,
    // everything else into level_answers.
    const payload = {
      audience, level,
      location_preference: locations,
      help_needed: help,
      career_interest_ids: interests,
    };
    const blob = {};
    const mappedKeys = new Set();
    steps.forEach((s) => s.fields.forEach((f) => {
      const v = answers[f.key];
      if (f.col === "career_interest_ids") { mappedKeys.add(f.key); return; }
      if (f.col) {
        mappedKeys.add(f.key);
        payload[f.col] = CSV_COLS.has(f.col) && Array.isArray(v) ? v.join(", ") : (v ?? "");
      }
    }));
    steps.forEach((s) => s.fields.forEach((f) => {
      if (!mappedKeys.has(f.key) && answers[f.key] !== undefined) {
        blob[f.key] = answers[f.key];
      }
    }));
    if (audience === "child") {
      if (childClass) blob.child_class = childClass;
      if (childAge) blob.child_age = childAge;
    }
    payload.level_answers = blob;

    try {
      await saveIntake(payload);
      navigate("/counselling/path");
    } catch {
      setError("Couldn't save — check your connection and try again.");
      setBusy(false);
    }
  };

  if (error && !ready) {
    return <CounsellingShell crumb=" / Career Profile" step="profile" board>
      <div className="sc-error">{error}</div>
    </CounsellingShell>;
  }
  if (!ready) {
    return (
      <CounsellingShell crumb=" / Career Profile" step="profile" board>
        <div className="sc-skel" style={{ height: 46, maxWidth: 480, marginBottom: 16 }} />
        <div className="sc-skel" style={{ height: 240 }} />
      </CounsellingShell>
    );
  }

  const current = step === 0 ? null : steps[step - 1];

  return (
    <CounsellingShell crumb=" / Career Profile" step="profile" board>
      <div className="sc-wizard">
        <h1 className="sc-h1">Your career profile</h1>
        <p className="sc-sub">
          A few quick steps. This powers your personalised path and your counsellor matches — you can change it anytime.
        </p>

        {/* The board's chips: who it's for, the level, and (for a child)
            their class and age — each one string in one span. */}
        {learner && (
          <div className="sc-known">
            <span>{"For: " + (audience && audience !== "self" ? labelOf(AUDIENCES, audience) : learner.display_name)}</span>
            {level && <span>{labelOf(LEVELS, level)}</span>}
            {audience === "child" && childClass && <span>{childClass + (childAge ? ` · ${childAge} yrs` : "")}</span>}
          </div>
        )}

        <div className="sc-wizbar">
          {Array.from({ length: totalDots }).map((_, i) => (
            <i key={i} className={i <= step ? "on" : ""} />
          ))}
        </div>
        {error && <div className="sc-error">{error}</div>}

        <div className="sc-card">
          {step === 0 ? (
            <>
              <div className="sc-field">
                <label className="sc-label">Are you exploring options in India, abroad, or both? (select all that apply)</label>
                <Chips options={LOCATIONS} selected={locations} onToggle={toggleLocation} />
              </div>

              <>
                  <div className="sc-field">
                    <label className="sc-label">What do you need help with?</label>
                    <Chips options={HELP_OPTIONS} selected={help}
                      onToggle={(v) => setHelp(toggleIn(help, v))} />
                  </div>

                  {showsAbroadNotice && (
                    <div style={{ margin: "6px 0 18px", padding: "16px 18px", border: "1px solid rgba(124,92,214,.28)", background: "rgba(124,92,214,.06)", borderRadius: "12px" }}>
                      <div style={{ font: "700 14px 'Montserrat',sans-serif", color: "#4b2fa3", marginBottom: "4px" }}>Study abroad is included</div>
                      <p style={{ font: "400 13px/1.6 'Poppins',sans-serif", color: "#4c5a51", margin: 0 }}>Answer the same questions below. Your report will show study-abroad routes for each career that fits you, plus short guides on countries, tests, costs and visas.</p>
                    </div>
                  )}

                  <label className="sc-label">Who is this assessment for?</label>
                  <Chips options={AUDIENCES} selected={audience} single
                    onToggle={(v) => setAudience(audience === v ? "" : v)} />

                  {audience === "child" && (
                    <>
                      <div className="sc-field" style={{ marginTop: "18px" }}>
                        <label className="sc-label">Your child&apos;s class</label>
                        <input className="sc-input" value={childClass} placeholder="e.g. Class 8"
                          onChange={(e) => setChildClass(e.target.value)} />
                      </div>
                      <div className="sc-field">
                        <label className="sc-label">Your child&apos;s age</label>
                        <input className="sc-input" value={childAge} placeholder="e.g. 13"
                          onChange={(e) => setChildAge(e.target.value)} />
                      </div>
                    </>
                  )}

                  <div className="sc-field" style={{ marginTop: "18px" }}>
                    <label className="sc-label">Current level</label>
                    <Chips options={LEVELS} selected={level} single
                      onToggle={(v) => setLevel(level === v ? "" : v)} />
                  </div>
              </>
            </>
          ) : (
            <>
              {current.fields.map((f) => (
                <div key={f.key} className="sc-field">
                  <label className="sc-label">{audience === "child" && f.parentLabel ? f.parentLabel : f.label}</label>

                  {f.type === "text" && (
                    <input className="sc-input" placeholder={f.placeholder || ""}
                      value={answers[f.key] || ""}
                      onChange={(e) => setAnswer(f.key, e.target.value)} />
                  )}

                  {f.type === "textarea" && (
                    <textarea className="sc-textarea" placeholder={f.placeholder || ""}
                      value={answers[f.key] || ""}
                      onChange={(e) => setAnswer(f.key, e.target.value)} />
                  )}

                  {f.type === "one" && (
                    <Chips options={f.options} selected={answers[f.key]} single
                      onToggle={(v) => setAnswer(f.key, answers[f.key] === v ? "" : v)} />
                  )}

                  {f.type === "chips" && (
                    <Chips options={f.options} selected={answers[f.key] || []}
                      onToggle={(v) => setAnswer(f.key, toggleIn(answers[f.key] || [], v))} />
                  )}

                  {f.type === "specs" && (
                    <>
                      <div className="sc-chips">
                        {specs.map((s) => {
                          const on = interests.includes(s.id);
                          const atMax = !on && f.max && interests.length >= f.max;
                          return (
                            <button key={s.id} type="button"
                              className={`sc-chip${on ? " on" : ""}`}
                              disabled={atMax}
                              onClick={() => setInterests(
                                on ? interests.filter((x) => x !== s.id) : [...interests, s.id]
                              )}>
                              {s.name}
                            </button>
                          );
                        })}
                        {specs.length === 0 && <span className="sc-note">Loading interests…</span>}
                      </div>
                      {f.max && (
                        <p className="sc-note pw-count">
                          {interests.length} of {f.max} selected
                          {interests.length >= f.max ? " — deselect one to change your picks" : ""}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </div>

        <div className="sc-wiznav">
            <button className="sc-btn ghost" disabled={step === 0}
              onClick={() => { setError(""); setStep(step - 1); }}>← Back</button>

            {/* As on the board: with no level picked there are no further
                steps yet, so step 0 offers the finish button, which explains
                what is missing (the board's own messages) instead of being
                disabled. */}
            {step === 0 ? (
              <button className={level ? "sc-btn green" : "sc-btn"}
                onClick={() => {
                  if (!locations.length) { setError("Let us know if this is for India or abroad first."); window.scrollTo(0, 0); return; }
                  if (!step0Valid) { setError("Tell us who this is for and the current level first."); window.scrollTo(0, 0); return; }
                  setError("");
                  setStep(1);
                }}>
                {level ? `Next: ${steps[0]?.title || "Continue"} →` : "See my career path →"}
              </button>
            ) : step < steps.length ? (
              <button className="sc-btn green"
                onClick={() => { setError(""); setStep(step + 1); }}>
                Next: {steps[step].title} →
              </button>
            ) : (
              <button className="sc-btn" disabled={busy} onClick={finish}>
                {busy ? "Saving…" : "See my career path →"}
              </button>
            )}
          </div>
      </div>
    </CounsellingShell>
  );
}
