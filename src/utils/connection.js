/**
 * Is this visitor on a connection where every byte costs them something?
 *
 * True when the browser reports Data Saver ("Save-Data") or a 2G-class
 * effective type. Chrome/Android expose this through `navigator.connection`;
 * Safari and Firefox do not, so there this returns false and the page behaves
 * exactly as it always has. Use it to skip purely decorative downloads (the
 * hero's rotating backdrop), never to hide content.
 */
export function isLiteConnection() {
  if (typeof navigator === "undefined") return false;
  const c = navigator.connection;
  if (!c) return false;
  if (c.saveData) return true;
  return c.effectiveType === "slow-2g" || c.effectiveType === "2g";
}
