// Offline cache + automatic updates.
// Every time the app is opened or comes back online, it asks for a newer
// version. A new version downloads in the background (all games, for the
// plane), and the app switches to it the next time the home screen shows,
// never in the middle of a game.
let pending = false;
let isHome = () => true;

function reload() {
  pending = false;
  location.reload();
}

/** Call when the home screen is shown: switches to a downloaded update. */
export function onHomeShown() {
  if (pending) reload();
}

export function startUpdates(homeCheck) {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  isHome = homeCheck;
  let running = navigator.serviceWorker.controller; // the version serving this page

  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    window.addEventListener('online', check);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    setInterval(check, 30 * 60 * 1000);
  }).catch((err) => console.warn('offline cache', err));

  // A version took over (it activates as soon as it has every file).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const before = running;
    running = navigator.serviceWorker.controller;
    if (!before) return; // the very first install: same files, nothing to switch
    if (isHome()) reload(); else pending = true;
  });
}
