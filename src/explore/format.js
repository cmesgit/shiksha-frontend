// ─────────────────────────────────────────────────────────────────────────────
// src/explore/format.js — display formatting shared across the Explore screens.
// ─────────────────────────────────────────────────────────────────────────────

/* "1 document" / "3 documents", never "1 documents".
 *
 * Note: This exists because the count and its noun were being concatenated by hand
 * at six separate sites, and every one of them read "1 docs" / "1 views" /
 * "1 likes" on a library this young — the singular case is the COMMON case
 * here, not an edge case. Keeping the number and the noun in one function is
 * what stops the seventh site from getting it wrong too.
 *
 * `toLocaleString` is applied to every count, not just the landing page's:
 * a view counter reaching four figures should read "1,204 views" wherever it
 * appears, and the sites disagreed about that as well.
 */
export function countLabel(n, singular, plural = `${singular}s`) {
  const value = Number(n) || 0;
  return `${value.toLocaleString()} ${value === 1 ? singular : plural}`;
}
