// The Career Counselling v3 board's inline SVGs, verbatim (sizes and stroke
// widths are part of the design, so each is its own component rather than
// one icon with props). The board's ICONS path table is ccIconPaths.js.
import React from "react";

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export const CheckIc = () => <svg width="14" height="14" {...base} strokeWidth="3"><path d="M20 6 9 17l-5-5" /></svg>;
export const ArrowIc = ({ size = 16 }) => <svg width={size} height={size} {...base} strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const ChevIc = () => <svg width="16" height="16" {...base} strokeWidth="2.4"><path d="M9 6l6 6-6 6" /></svg>;
export const SearchIc = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
  </svg>
);
export const StarIc = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="#f5a623" stroke="none" aria-hidden="true">
    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);
export const PathIc = ({ d, size = 24, sw = 1.9 }) => <svg width={size} height={size} {...base} strokeWidth={sw}><path d={d} /></svg>;
