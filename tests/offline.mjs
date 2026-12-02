// Offline test: load once online, cut the network, reload, open games from both worlds.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const b = await chromium.launch({ executablePath: exe });
const ctx = await b.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true });
const p = await ctx.newPage();
await p.goto(process.env.BASE || 'http://127.0.0.1:8765/');
await p.evaluate(() => navigator.serviceWorker.ready);
await p.waitForTimeout(1500);
await ctx.setOffline(true);
await p.reload();
let ok = 0;
for (const w of ['small', 'big']) {
  await p.evaluate((ww) => localStorage.setItem('petits-jeux-v1', JSON.stringify({ lang: 'ja', world: ww, stars: {} })), w);
  await p.reload();
  const ids = await p.$$eval('.tile', (ts) => ts.map((t) => t.dataset.id));
  for (const id of ids) {
    await p.click(`.tile[data-id="${id}"]`);
    await p.waitForSelector('.game .stage', { timeout: 3000 });
    await p.waitForTimeout(300);
    if (await p.$('.stage > *')) ok++; else console.log('empty stage offline:', id);
    await p.click('.bar .hbtn');
    await p.waitForSelector('.tiles');
  }
}
console.log(`offline: ${ok} games drew their first round`);
await b.close();
