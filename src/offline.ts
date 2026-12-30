/** Keeps a copy of the whole game in the browser, so it also opens without a connection. */
export function keepOffline(): void {
  // Not while developing, where an old copy would only get in the way
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register(`${process.env.PUBLIC_URL}/service-worker.js`);
      const { active } = await navigator.serviceWorker.ready;
      // The build writes this list of all its files; see "postbuild" in package.json
      const list = await (await fetch(`${process.env.PUBLIC_URL}/files.txt`)).text();
      active?.postMessage(['.', 'play/', ...list.trim().split('\n')]);
      // The pixel font comes from Google, so it is sent apart: the game must not depend on it
      await document.fonts.ready;
      const loaded = performance.getEntriesByType('resource').map(entry => entry.name);
      active?.postMessage(Array.from(new Set(loaded.filter(url => url.includes('//fonts.')))));
    } catch {
      // The game works just as well without it, only not offline
    }
  });
}
