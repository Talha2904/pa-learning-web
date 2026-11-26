/**
 * After a new deploy, a tab opened earlier still runs the old build and asks for page
 * files that no longer exist. The fix is to load the new build: reload the page once.
 * A short guard stops a reload loop if the file is genuinely missing.
 */

const KEY = 'lumen:stale-build-reload';
const GUARD_MS = 30_000;

/** Reloads the page unless we already did so in the last 30 s. Returns whether it reloaded. */
export function reloadForNewBuild(now = Date.now()): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (now - last < GUARD_MS) return false;
    sessionStorage.setItem(KEY, String(now));
  } catch {
    return false; // storage blocked: don't risk a loop
  }
  window.location.reload();
  return true;
}

/** Wraps a lazy page import: on a failed load, reload once to pick up the new build. */
export async function loadPage<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch (err) {
    if (reloadForNewBuild()) return new Promise<T>(() => undefined); // page is reloading
    throw err;
  }
}

/** Vite reports a failed preload of a page's shared files with this event. */
export function installStaleBuildReload(): void {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForNewBuild()) event.preventDefault();
  });
}
