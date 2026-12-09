// Play test: proves every game can actually be PLAYED, in both worlds and both
// languages. Games are solved the way a child would (real taps and drags,
// tests/play/solvers/<mech>.mjs, else the generic hint solver): each game must
// say an instruction, refuse a wrong answer, and advance its progress dots
// round after round. Toys must show something to touch that reacts.
//
// Run: node tests/play.mjs [gameIdFilter] [--star] [--workers=N]
//   --star       play a full star (5 rounds) in every game (default: 2, and 5 in STAR_GAMES)
// No server needed: the page's files are served from the repo (tests/play/browser.mjs).
import { BASE, launch, newPage } from './play/browser.mjs';
import { playGame } from './play/game.mjs';

const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) || '';
const allStars = args.includes('--star');
const workers = Number(args.find((a) => a.startsWith('--workers='))?.split('=')[1] || 6);
const STAR_GAMES = new Set(['s-animals', 's-memory', 's-puzzle', 'b-plus', 'b-order', 'b-count']);

const t0 = Date.now();
const browser = await launch();
const combos = ['fr', 'ja'].flatMap((lang) => ['small', 'big'].map((world) => ({ lang, world })));
const tasks = [];
for (const c of combos) {
  const page = await newPage(browser, c.lang, c.world);
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj, null, { polling: 100, timeout: 20000 })
    .catch((e) => { throw new Error(`the app did not start: ${page.errors.join(' | ') || e.message}`); });
  const ids = await page.evaluate((w) => window.__pj.ids(w), c.world);
  for (const id of ids) if (!filter || id.includes(filter)) tasks.push({ ...c, id });
  await page.context().close();
}

const results = [];
async function worker() {
  const pages = new Map();
  for (let t = tasks.shift(); t; t = tasks.shift()) {
    const key = `${t.lang}-${t.world}`;
    if (!pages.has(key)) pages.set(key, await newPage(browser, t.lang, t.world));
    const rounds = allStars || STAR_GAMES.has(t.id) ? 5 : 2;
    const s = Date.now();
    let r;
    try {
      r = await playGame(pages.get(key), t.id, rounds);
    } catch (e) {
      if (process.env.DEBUG) console.log(e.stack);
      r = { mech: '?', status: 'fail', why: e.message.split('\n')[0] };
      await pages.get(key).context().close().catch(() => {});
      pages.delete(key); // a broken page is replaced
    }
    const mark = { ok: '✓', fail: '✗', none: '–' }[r.status];
    const what = r.status === 'ok' ? (r.rounds ? `${r.rounds} rounds` : 'toy reacts') : r.why;
    console.log(`${mark} ${t.lang} ${t.id.padEnd(18)} ${String(r.mech).padEnd(11)} ${what} (${((Date.now() - s) / 1000).toFixed(1)}s)`);
    results.push({ ...t, ...r });
  }
  for (const p of pages.values()) await p.context().close();
}
await Promise.all(Array.from({ length: workers }, worker));
await browser.close();

const count = (st) => results.filter((r) => r.status === st).length;
console.log(`\n${results.length} game runs: ${count('ok')} passed, ${count('fail')} failed, ${count('none')} without a solver yet — ${((Date.now() - t0) / 1000).toFixed(0)}s`);
process.exit(count('fail') ? 1 : 0);
