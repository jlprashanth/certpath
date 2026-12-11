// Service worker registration and the "New version available" flow.
//
// Update model: sw.js holds APP_VERSION. When it changes, the browser installs
// the new worker, which waits. We then show a banner; tapping it tells the
// waiting worker to take over, and the page reloads once it has.

let userAskedToUpdate = false;

export function initServiceWorker({ onUpdateReady }) {
  if (!('serviceWorker' in navigator)) return;

  // Dev escape hatch: open the app with ?nosw to remove the worker and caches.
  if (new URLSearchParams(location.search).has('nosw')) {
    navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
    caches?.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
    return;
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (userAskedToUpdate) location.reload();
  });

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    const announce = () => {
      // Only when an older worker controls this page; the very first install needs no prompt.
      if (reg.waiting && navigator.serviceWorker.controller) {
        onUpdateReady(() => {
          userAskedToUpdate = true;
          reg.waiting?.postMessage({ type: 'SKIP_WAITING' });
        });
      }
    };
    announce();
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed') announce();
      });
    });

    // Home-screen apps can stay open for days: check again whenever the app comes back.
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check();
    });
    setInterval(check, 60 * 60 * 1000);
  }).catch((e) => console.warn('Service worker registration failed', e));
}

/** Ask the active service worker for APP_VERSION (null if there is none yet). */
export async function getAppVersion() {
  const sw = navigator.serviceWorker?.controller;
  if (!sw) return null;
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 1500);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data?.version ?? null);
    };
    sw.postMessage({ type: 'GET_VERSION' }, [channel.port2]);
  });
}
