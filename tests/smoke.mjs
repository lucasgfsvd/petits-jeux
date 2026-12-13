// Smoke test: opens every game in both worlds and both languages, taps around,
// and fails on any page error. Run: node tests/smoke.mjs [gameIdFilter]
// Needs a local server: node scripts/serve.mjs (port 8765, the repo root).
import { createRequire } from 'node:module';
import { homedir } from 'node:os';

const require = createRequire(import.meta.url);
const pwPath = process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`;
const { chromium } = require(pwPath);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
const filter = process.argv[2] || '';

const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1133, height: 744 }, hasTouch: true });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
// python's http.server drops a few connections under load; a load that really
// failed still shows up as a page error or a game screen that never opened.
let resets = 0;
page.on('console', (m) => {
  if (m.type() !== 'error') return;
  if (/^Failed to load resource: net::ERR_(CONNECTION_RESET|SOCKET_NOT_CONNECTED|EMPTY_RESPONSE)/.test(m.text())) resets++;
  else errors.push(m.text());
});

async function tapAround(times) {
  for (let i = 0; i < times; i++) {
    const els = await page.$$('.stage button, .stage .card, .stage .draggable, .stage canvas, .stage [data-tap]');
    if (!els.length) { await page.mouse.click(560, 450); continue; }
    const el = els[Math.floor(Math.random() * els.length)];
    const box = await el.boundingBox().catch(() => null);
    if (box) {
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 40, y - 60, { steps: 4 });
      await page.mouse.up();
    }
    await page.waitForTimeout(150);
  }
}

let opened = 0;
for (const langCode of ['fr', 'ja']) {
  for (const world of ['small', 'big']) {
    await page.goto(BASE);
    await page.evaluate(([l, w]) => {
      localStorage.setItem('petits-jeux-v1', JSON.stringify({ lang: l, world: w, stars: {} }));
    }, [langCode, world]);
    await page.reload();
    const ids = await page.evaluate((w) => window.__pj.ids(w), world);
    // every game of the layout has its own card on the home (no folders)
    const cards = await page.$$eval('.shelves .tiles.row:not([data-shelf="continue"]) > .tile', (els) => els.length);
    const listed = await page.evaluate(async (w) => Object.values((await import('./js/games/layout.js')).LAYOUT[w]).flat().length, world);
    if (cards !== listed) errors.push(`${world} home shows ${cards} cards for ${listed} games`);
    // and fewer than a quarter of them are "listen, pick the right one" quizzes
    const quiz = await page.evaluate(async (w) => {
      const { QUIZ_MECHS } = await import('./js/games/layout.js');
      const cat = await import(`./js/games/catalog-${w}.js`);
      const games = cat.smallGames || cat.bigGames;
      return [...document.querySelectorAll('.shelves .tiles.row > .tile[data-id]')]
        .filter((el) => QUIZ_MECHS.has(games.find((g) => g.id === el.dataset.id)?.mech)).length;
    }, world);
    if (quiz / cards >= 0.25) errors.push(`${world} home: ${quiz} of ${cards} cards are quizzes (must be under 25 %)`);
    else console.log(`${world} home: ${cards} cards, ${quiz} quiz cards (${Math.round((100 * quiz) / cards)} %)`);
    for (const id of ids) {
      if (filter && !id.includes(filter)) continue;
      const before = errors.length;
      await page.evaluate((x) => window.__pj.open(x), id);
      await page.waitForTimeout(400);
      await tapAround(12);
      const inGame = await page.$('.game');
      if (!inGame) errors.push(`${id}: game screen missing (crashed back home?)`);
      await page.click('.bar .hbtn').catch(() => {});
      await page.waitForSelector('.shelves');
      opened++;
      if (errors.length > before) console.log(`✗ ${langCode} ${id}:`, errors.slice(before).join(' | '));
    }
  }
}
// The parent page (hold a world button 2 s) lists what was just played.
const world = await page.$('.home .world');
const wb = world && await world.boundingBox();
if (wb) {
  await page.mouse.move(wb.x + wb.width / 2, wb.y + wb.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(2300);
  await page.mouse.up();
}
const logged = await page.$$eval('.parent .prow', (rows) => rows.length).catch(() => 0);
if (!filter && logged < 10) errors.push(`parent page lists ${logged} played games`);
else console.log(`parent page lists ${logged} played game rows`);
await browser.close();
console.log(`${opened} game openings, ${errors.length} errors`);
if (resets) console.log(`(${resets} connections dropped by the local server, not counted)`);
for (const e of errors) console.log(`  · ${String(e).slice(0, 300)}`);
process.exit(errors.length ? 1 : 0);
