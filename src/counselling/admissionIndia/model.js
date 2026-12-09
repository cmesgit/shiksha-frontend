// Admission in India — the board's data model, ported verbatim.
//
// Source of truth: the "Admission in India v2" board
// (claude.ai/artifact/4nxDHtLVf2…#artboard-0ddbb1c5e887), file
// `Admission in India v2.dc.html`, version 1796822512-dd4e. Every constant,
// label and ordering rule below is copied from that file's script, not
// re-derived — `admissionIndia.json` is the board's own `admission-data.json`
// (sha256 64c77b62…, DATA_VERSION 4, 980 rows) byte for byte.
//
// Why the board's dataset and not nirf980.js: nirf980.js was scraped from a
// PDF and carries flat course lists and raw fee strings, which is what made
// these pages read as "raw data". The board's dataset has UG/PG exams,
// admission routes, course groups (UG / PG / doctoral) with a verification
// status, and parsed fee rows. `pos` equals nirf980's `listRank` for all 980
// rows (checked), so /admission/india/all/:rank URLs and the stored compare
// tray keep working unchanged.

import { useEffect, useState } from "react";

export const PAGE = {
  eyebrow: "Admissions 2026–27 · NIRF 2025",
  titleA: "Admission in",
  titleB: "India.",
  subtitle: "Profiles, courses, fees, entrance exams and official websites for all 980 NIRF 2025-ranked universities, colleges and institutes.",
  notices: [
    "Shortlist 8–10 institutions — a mix of ambitious, moderate and safe choices — and check each one’s eligibility (subjects, minimum marks, age) before filling exam forms.",
    "Register early for every entrance exam you need. JEE Main, NEET-UG, CUET, CLAT and CAT forms usually close months before the exam.",
    "An exam rank alone doesn’t give you a seat — register separately for counselling (JoSAA, MCC, CSAS or your state portal) and fill choices carefully.",
    "Keep documents ready: Class 10 & 12 mark sheets, category / EWS / PwD and domicile certificates, photo ID and passport-size photos.",
    "Check the official fee notice, hostel charges and scholarships before you pay the seat-acceptance fee.",
  ],
};

export const LIST_LABEL = { StatePublicUniversity: "State Public University", OpenUniversity: "Open University", SkillUniversity: "Skill University" };

export const NIRF_LISTS = [["Overall", "Overall"], ["Engineering", "Engineering"], ["Management", "Management"], ["Medical", "Medical"], ["Dental", "Dental"], ["Pharmacy", "Pharmacy"], ["Law", "Law"], ["Architecture", "Architecture & Planning"], ["Agriculture", "Agriculture"], ["College", "Colleges"], ["University", "Universities"], ["Research", "Research"], ["StatePublicUniversity", "State Public Universities"], ["OpenUniversity", "Open Universities"], ["SkillUniversity", "Skill Universities"]];

export const STREAM_CAT = { Engineering: "Engineering", Management: "Management", Medical: "Medical", Dental: "Dental", Pharmacy: "Pharmacy", Law: "Law", Architecture: "Architecture", Agriculture: "Agriculture", "Arts, Science & Commerce": "College" };

export const TYPE_COLOR = { IIT: "#125027", NIT: "#1f5f6b", IIIT: "#2d6a8f", IIM: "#5b4a8a", IISER: "#1f5f6b", AIIMS: "#8a2d3b", "Medical institute (INI / government)": "#8a2d3b", "Medical college": "#8a2d3b", "Dental college": "#8a2d3b", "National Law University": "#7a4b12", "Law college": "#7a4b12", "Management institute (PGDM)": "#5b4a8a", "Central university": "#0d6b5a", "State public university": "#0d6b5a", "Private / deemed university": "#3d5a40", "Arts, science & commerce college": "#3d5a40" };

export const PLURAL = { IIT: "IITs", NIT: "NITs", IIIT: "IIITs", IIM: "IIMs", IISER: "IISERs", AIIMS: "AIIMS institutes", "National Law University": "National Law Universities", "Central university": "Central universities", "State public university": "State public universities", "Private / deemed university": "Private & deemed universities", "Medical college": "Medical colleges", "Dental college": "Dental colleges", "Pharmacy college": "Pharmacy colleges", "Engineering college": "Engineering colleges", "Architecture college": "Architecture colleges", "Law college": "Law colleges", "Management institute (PGDM)": "PGDM institutes", "Arts, science & commerce college": "Arts, science & commerce colleges", "Public research / specialised institute": "Research & specialised institutes", "Medical institute (INI / government)": "Government medical institutes" };

export const ICONS = {
  Engineering: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  Medical: "M12 5v14M5 12h14M4 4h16v16H4z",
  Dental: "M12 5v14M5 12h14M4 4h16v16H4z",
  Nursing: "M12 5v14M5 12h14M4 4h16v16H4z",
  Management: "M3 7h18v13H3zM8 7V4h8v3M3 13h18",
  Law: "M12 3v18M5 21h14M6 8l-3 6a3 3 0 0 0 6 0L6 8zm12 0-3 6a3 3 0 0 0 6 0l-3-6zM4 8h16",
  Pharmacy: "M10.5 20.5 3.5 13.5a5 5 0 0 1 7-7l7 7a5 5 0 0 1-7 7zM8.5 8.5l7 7",
  Agriculture: "M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16zM4 20c3-3 6-6 10-9",
  Science: "M9 3h6M10 3v6L4 19a1 1 0 0 0 .9 1.5h14.2A1 1 0 0 0 20 19l-6-10V3",
  "Arts & Humanities": "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM20 17v4H6.5",
  Commerce: "M3 3v18h18M7 15l4-4 3 3 5-6",
  "Arts, Science & Commerce": "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM20 17v4H6.5",
  Architecture: "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6",
  Design: "M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18zM2 2l7.6 7.6",
  Education: "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5",
  _default: "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5",
  _exam: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  _state: "M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  _type: "M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z",
};

export const DATA_NOTES = [
  "Order: NIRF 2025 Overall ranks 1–200 first, then institutions ranked only in course lists (Engineering, College, Management, Pharmacy…) by their best rank. Pick a NIRF list in the results to see it in rank order.",
  "Fees are shown only where verified from official fee documents. IITs and NITs show the nationally set tuition; hostel and other charges vary.",
  "Courses marked ✓ come from the official programme list. Other university course lists are indicative and may be incomplete — confirm on the official website.",
  "Ranks: NIRF India Rankings 2025. Directory last updated 10 November 2026.",
];

export const STEPS = [
  { n: 1, t: "Choose a course", d: "Pick a stream — engineering, medical, management, law, arts or science." },
  { n: 2, t: "Check the exam", d: "Find the entrance exam: JEE, NEET, CUET, CLAT, CAT and more." },
  { n: 3, t: "Apply & appear", d: "Register before the deadline and take the exam." },
  { n: 4, t: "Counselling", d: "Fill choices in JoSAA, MCC, CSAS or state counselling." },
  { n: 5, t: "Confirm your seat", d: "Verify documents and pay fees to secure admission." },
];

export const POPULAR = [["IITs", { type: "IIT" }], ["NITs", { type: "NIT" }], ["IIMs", { type: "IIM" }], ["AIIMS", { type: "AIIMS" }], ["NLUs", { type: "National Law University" }], ["Central universities", { type: "Central university" }]];

export const QUICK_PILLS = [["All", null], ["Engineering", "Engineering"], ["Management", "Management"], ["Medical", "Medical"], ["Law", "Law"], ["Pharmacy", "Pharmacy"], ["Agriculture", "Agriculture"], ["Arts & Science", "Arts, Science & Commerce"]];

export const PAGE_SIZE = 10;

// ── helpers, verbatim from the board ──
export const mono = (n) => n.replace(/\(.*?\)/g, "").split(/[\s,\-&.]+/).filter((w) => /^[A-Z]/.test(w) && !/^(Of|And|The|For)$/.test(w)).map((w) => w[0]).join("").slice(0, 4) || n.slice(0, 2).toUpperCase();
export const tally = (arr, fn) => { const m = {}; arr.forEach((r) => [].concat(fn(r) || []).forEach((k) => { if (k) m[k] = (m[k] || 0) + 1; })); return Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
export const rnum = (v) => { const m = String(v || "").match(/\d+/); return m ? +m[0] : 9999; };
export const typeColor = (t) => TYPE_COLOR[t] || "#125027";
export const listLabel = (k) => LIST_LABEL[k] || k;
export const locOf = (r) => [r.city, r.state].filter(Boolean).join(", ");

export function bestOf(r) {
  const e = (r.nirfOrder && r.nirfOrder[0]) || Object.entries(r.nirf || {}).sort((a, b) => rnum(a[1]) - rnum(b[1]))[0];
  return e ? { list: listLabel(e[0]), rank: e[1] } : null;
}

export function feeLine(r) {
  return r.feeKind === "verified" ? "Verified fees available" : r.feeKind === "standard" ? `Standard ${r.type} tuition` : "Not verified — check official site";
}

export function rankLabel(r, fl = "") {
  const b = fl && r.nirf && r.nirf[fl] ? { list: listLabel(fl), rank: r.nirf[fl] } : bestOf(r);
  return (r.pos ? `#${r.pos} · ` : "") + (b ? `NIRF ${b.list} ${b.rank}` : "Not NIRF-ranked");
}

export const detailPath = (r) => `/admission/india/all/${r.pos}`;

// ── data loading: one lazy chunk, fetched once per session ──
let cache = null;
let pending = null;
function load() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = import("./admissionIndia.json").then((m) => {
      const rows = (m.default || m).filter((r) => r.published !== false)
        .sort((a, b) => (a.pos || 9999) - (b.pos || 9999) || a.name.localeCompare(b.name));
      const streams = tally(rows, (r) => r.streams);
      const states = tally(rows, (r) => r.state);
      const types = tally(rows, (r) => r.type);
      const exams = tally(rows, (r) => r.examKeys);
      cache = { all: rows, byPos: new Map(rows.map((r) => [r.pos, r])), streams, states, types, exams };
      return cache;
    }).catch((e) => { pending = null; throw e; });
  }
  return pending;
}

export function useAdmissionIndia() {
  const [state, setState] = useState(() => ({ data: cache, error: false }));
  useEffect(() => {
    if (cache) return undefined;
    let live = true;
    load().then((d) => live && setState({ data: d, error: false }))
      .catch(() => live && setState({ data: null, error: true }));
    return () => { live = false; };
  }, []);
  return state;
}
