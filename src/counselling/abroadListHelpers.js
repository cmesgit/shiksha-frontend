import { BOARD_GROUPS } from "./data/abroadBoardGroups";

// Board-parity helpers for the Universities list and the compare tray.
//
// The board labels a rank with a leading "#" ("#1", "#NR", "#1001-1200") and
// keeps the "=" of a tie ("=2") because its data carries QS's own string. Our
// rows store qsRank WITHOUT the "=", but every row's overview sentence quotes
// the QS string verbatim ("QS WUR 2027: =2."), so the tie is read from there
// instead of being guessed from duplicates within the 100 (a tie can be with
// an institution outside the 100: Vienna "=140" has no twin here).
export function qsLabel(r) {
  const m = /QS WUR \d{4}: (=?\d+)\./.exec(r.overview || "");
  const v = m ? m[1] : r.qsRank;
  return String(v).startsWith("=") ? String(v) : `#${v}`;
}

// The board's fee badge is keyed on its own `hasFee` flag plus the evidence
// label (index.html feeKind). Our rows have no hasFee, and it cannot be
// derived from the text (checked: no regex reproduces it across the 100).
// These six are the only rows whose label alone would say "policy" although
// the board flags an amount as present; every other row follows the label.
const POLICY_BUT_HAS_AMOUNT = new Set([
  "Nanyang Technological University, Singapore (NTU)",
  "Peking University",
  "Tsinghua University",
  "The University of New South Wales (UNSW Sydney)",
  "University of Copenhagen",
  "University of Otago",
]);

// -> "published" | "policy" | "none"
export function boardFeeKind(r) {
  const label = r.feeEvidence || "";
  if (label === "Not verified") return "none";
  if (/^Published fee policy; programme-specific$/.test(label)) {
    return POLICY_BUT_HAS_AMOUNT.has(r.name) ? "published" : "policy";
  }
  if (/amount not verified|guidance|route-specific/i.test(label) && /policy|guidance/i.test(label)) return "policy";
  return /not verified|older/i.test(label) ? "policy" : "published";
}

export const FEE_BADGE = {
  published: "Published fee",
  policy: "Fee policy",
  none: "Fee not verified",
};

// A university's subject-area groups, in the board's own order (data copied
// from the board). Falls back to nothing: a row the board does not have has no
// groups rather than an invented set.
export const groupsOf = (r) => BOARD_GROUPS[r.name] || [];
