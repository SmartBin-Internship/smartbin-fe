/**
 * HashRouter bookmarks → path routes.
 * Example: /#/owner/alerts → /owner/alerts
 * Example: /?utm=1#/owner/bins?q=west → /owner/bins?q=west&utm=1
 */
export function migrateLegacyHashRoute(): void {
  if (typeof window === "undefined") return;

  const { hash, pathname, search } = window.location;
  if (!hash || hash === "#" || hash === "#/") return;

  // Old entry was usually site.com/#/... or site.com/?utm#/...
  if (pathname !== "/" && pathname !== "") return;

  let raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw.startsWith("/")) raw = `/${raw}`;
  if (raw.startsWith("//")) return;

  // Split hash path vs hash query: /owner/bins?q=west
  const qIndex = raw.indexOf("?");
  const pathOnly = qIndex >= 0 ? raw.slice(0, qIndex) : raw;
  const hashQuery = qIndex >= 0 ? raw.slice(qIndex + 1) : "";

  // Outer query: ?utm_source=email (before the #)
  const outerQuery = search.startsWith("?") ? search.slice(1) : search;

  const params = new URLSearchParams();
  // Hash query first (route filters like q=west)
  if (hashQuery) {
    new URLSearchParams(hashQuery).forEach((value, key) => {
      params.append(key, value);
    });
  }
  // Then outer query (utm, etc.) — no double "?"
  if (outerQuery) {
    new URLSearchParams(outerQuery).forEach((value, key) => {
      if (!params.has(key)) params.append(key, value);
    });
  }

  const qs = params.toString();
  const next = qs ? `${pathOnly}?${qs}` : pathOnly;

  window.history.replaceState(null, "", next);
}
