// Offline (airplane mode) test: load once online, let the service worker
// cache everything, cut the network, reload, and open every game of both worlds:
// each must draw its first round. Exit 1 when one does not.
// Run: node tests/offline.mjs   (needs python3 -m http.server 8765, or BASE)
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const b = await chromium.launch({ executablePath: exe });
const ctx = await b.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true });
const p = await ctx.newPage();
await p.goto(process.env.BASE || 'http://127.0.0.1:8765/');
// the service worker installs all-or-nothing; a dropped fetch means a retry on the next load, as on a real iPad
for (let tries = 1; ; tries++) {
  const ok = await p.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready, null, { timeout: 30000 }).catch(() => null);
  if (ok) break;
  if (tries === 3) { console.log('the service worker never installed'); process.exit(1); }
  await p.reload();
}
// wait until the whole precache list is in the cache (sw.js installs it)
const cached = () => Promise.race([new Promise((r) => setTimeout(() => r(false), 5000)), p.evaluate(async () => {
  const want = (await (await fetch('precache.js')).text()).match(/"[^"]+"/g)?.length || 0;
  let have = 0;
  for (const k of await caches.keys()) have += (await (await caches.open(k)).keys()).length;
  return want > 0 && have >= want;
}).catch(() => false)]);
for (let i = 0; i < 120 && !(await cached()); i++) await p.waitForTimeout(500);
console.log('cached; going offline');
await ctx.setOffline(true);
await p.reload();
let ok = 0;
const empty = [];
for (const w of ['small', 'big']) {
  await p.evaluate((ww) => localStorage.setItem('petits-jeux-v1', JSON.stringify({ lang: 'ja', world: ww, stars: {} })), w);
  await p.reload();
  const ids = await p.evaluate((ww) => window.__pj.ids(ww), w);
  for (const id of ids) {
    await p.evaluate((x) => window.__pj.open(x), id);
    await p.waitForSelector('.game .stage', { timeout: 3000 });
    if (await p.waitForFunction(() => document.querySelector('.stage')?.children.length, null, { timeout: 3000 }).catch(() => null)) ok++;
    else { empty.push(id); console.log('empty stage offline:', id); }
    await p.click('.bar .hbtn');
    await p.waitForSelector('.shelves');
  }
}
console.log(`offline: ${ok} games drew their first round, ${empty.length} did not`);
await b.close();
process.exit(empty.length || !ok ? 1 : 0);
