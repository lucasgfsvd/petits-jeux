// Album test (play-first phase 5): a star won with real taps gives a sticker
// out of the gift, and a trip stop; both survive a reload (storage is NOT
// reset between loads here); the album opens from the home button with a real
// tap and shows the sticker. The album is seeded with 5 stickers, so this
// star fills page 1: its prize (the orange kart) must be shown and kept.
//
// Run: node tests/album.mjs [--shots=<dir>]   (no server needed)
import { BASE, launch, newPage } from './play/browser.mjs';
import { makeHand, sleep } from './play/hand.mjs';
import { solverFor } from './play/registry.mjs';

const shots = process.argv.find((a) => a.startsWith('--shots='))?.split('=')[1];
const GAME = 's-memory';
const fails = [];
const check = (ok, what) => { console.log(`${ok ? '✓' : '✗'} ${what}`); if (!ok) fails.push(what); };
const shot = async (page, name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png` }); };

async function until(fn, ms, every = 100) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(every)) { const v = await fn(); if (v) return v; }
  return null;
}

const browser = await launch();
// the first five stickers of the album's order, and the trip at stop 3
const ORDER = await (async () => {
  const p = await newPage(browser, 'fr', 'small');
  await p.goto(BASE);
  await p.waitForFunction(() => window.__pj);
  const ids = await p.evaluate(() => import('./js/album/store.js').then((m) => m.ORDER.slice(0, 7).map((s) => s.id)));
  await p.context().close();
  return ids;
})();
const page = await newPage(browser, 'fr', 'small', { keep: true, seed: { album: { got: ORDER.slice(0, 5) }, trip: { stop: 3, kinds: [] } } });
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('petits-jeux-v1')));

try {
  // 1. win a star in a game with real taps
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj, null, { timeout: 20000 });
  await page.evaluate(() => import('./js/core/sfx.js').then((m) => m.unlockAudio()));
  await page.evaluate((id) => window.__pj.open(id), GAME);
  await page.waitForFunction(() => document.querySelector('.game .stage'));
  const hand = makeHand(page);
  const solver = await solverFor(await page.evaluate(() => window.__pj.game.mech));
  for (let r = 0; r < 5; r++) {
    const start = await hand.dots();
    hand.state = {};
    const solved = await until(async () => {
      if ((await hand.dots()) !== start || (await page.$('.gift, .big-star'))) return true;
      await solver.step(hand);
      return false;
    }, 30000, 150);
    if (!solved) throw new Error(`round ${r + 1} not solved`);
  }
  // 2. the gift: a box, then the sticker rising, then a full page and its prize
  check(!!(await until(() => page.$('.gift'), 4000)), 'the star opens a gift');
  await sleep(1100);
  await shot(page, 'gift-mid');
  check(await page.evaluate(() => !!document.querySelector('.gift-out img')?.src), 'a sticker comes out of the gift');
  const prize = await until(() => page.$('.gift-prize'), 4000);
  check(!!prize, 'the full page shows its prize');
  await sleep(500);
  await shot(page, 'gift-prize');
  await hand.tap({ x: 300, y: 400 }); // a tap skips ahead
  check(!!(await until(async () => !(await page.$('.gift')), 2500)), 'the gift ends (a tap skips ahead)');
  check(!!(await until(async () => (await hand.dots()) === 0, 3000)), 'the game goes on after the star');
  const s1 = await state();
  check(s1.album.got.length === 6 && s1.album.got[5] === ORDER[5], `the gift gave the next sticker (${s1.album.got.at(-1)})`);
  check((s1.prizes || []).includes('kart-orange'), 'the prize is kept (kart-orange)');
  check(s1.trip?.stop === 4, `the trip moved one stop (3 → ${s1.trip?.stop})`);

  // 3. reload the app (storage kept): open the album with a real tap on the home button
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj && document.querySelector('.album-btn'));
  const s2 = await state();
  check(s2.album.got.length === 6 && s2.trip.stop === 4, 'sticker and trip stop survive the reload');
  check((await page.$eval('.album-btn .n', (n) => n.textContent)) === '6', 'the album button shows 6 stickers');
  await hand.tap(await page.$('.album-btn'));
  check(!!(await until(() => page.$('.album-book'), 3000)), 'the album button opens the album');
  await sleep(600);
  await shot(page, 'album-page1');
  const newest = await page.$('.ab-place.new');
  const src = newest && await newest.evaluate((el) => el.querySelector('img').getAttribute('src'));
  check(!!src && src.includes(ORDER[5].replace(/^pk-([a-z]+)-/, '$1/')), `the new sticker is in the album (${src})`);
  check((await page.$$('.ab-place.got')).length === 6, 'page 1 holds six stickers');
  check(!!(await page.$('.ab-prize:not(.wait)')), 'page 1 shows its prize');
  const said = await page.evaluate(() => window.__said.length);
  await hand.tap(newest);
  check(!!(await until(() => page.evaluate((n) => window.__said.length > n, said), 1500)), 'touching the sticker says its word');
  await hand.tap(await page.$('.album-turn.next'));
  await sleep(500);
  check((await page.$$('.ab-place.empty')).length === 6, '▶ turns to the next page (six places to fill)');
  await shot(page, 'album-page2');
  await hand.tap(await page.$('.album-back'));
  check(!!(await until(() => page.$('.home'), 2000)), '⬅️ goes back home');
  const errs = page.errors.filter((e) => !/favicon/.test(e));
  check(!errs.length, `no page errors${errs.length ? `: ${errs[0]}` : ''}`);
} catch (e) {
  check(false, e.message.split('\n')[0]);
}
await browser.close();
console.log(fails.length ? `\n${fails.length} album check(s) failed` : '\nalbum ok');
process.exit(fails.length ? 1 : 0);
