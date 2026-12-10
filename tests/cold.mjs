// Cold-open test: every game is opened the way a child who was told nothing
// meets it (tests/cold/meet.mjs). Nothing is solved. It prints what each game
// gives back, the summary against the targets of docs/plans/play-first.md,
// and fails when a game got worse than tests/cold-baseline.json (the ratchet,
// tests/cold/ratchet.mjs).
//
// Run: node tests/cold.mjs [gameIdFilter] [--update] [--shots=dir] [--json=file]
// --update also writes the baseline, when no game got worse.
// No server needed (files are served from the repo, tests/play/browser.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { BASE, launch, newPage } from './play/browser.mjs';
import { meet, SMALL_PX } from './cold/meet.mjs';
import { loadBaseline, regressions, saveBaseline, TARGET } from './cold/ratchet.mjs';

const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) || '';
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const shots = opt('shots');
if (shots) mkdirSync(shots, { recursive: true });

const browser = await launch();
const tasks = [];
for (const world of ['small', 'big']) {
  const page = await newPage(browser, 'fr', world);
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj);
  for (const id of await page.evaluate((w) => window.__pj.ids(w), world)) if (!filter || id.includes(filter)) tasks.push({ world, id });
  await page.context().close();
}
const results = [];
async function worker() {
  const pages = {};
  for (let t = tasks.shift(); t; t = tasks.shift()) {
    pages[t.world] ||= await newPage(browser, 'fr', t.world);
    try { results.push(await meet(pages[t.world], t, shots)); } catch (e) { results.push({ ...t, fail: e.message.split('\n')[0] }); }
  }
}
await Promise.all(Array.from({ length: 5 }, worker));
await browser.close();

results.sort((a, b) => a.id.localeCompare(b.id));
for (const r of results) {
  if (r.fail) { console.log(`✗ ${r.id} ${r.fail}`); continue; }
  const flags = `${r.points ? 'points' : 'STILL '} ${r.quiet ? 'shows' : 'MUTE '}`;
  const small = r.smallOnes.length ? `  small:${r.smallOnes.length}` : '';
  console.log(`${r.id.padEnd(18)} ${String(r.mech).padEnd(11)} ${flags}  taps ${String(r.hits).padStart(2)}/${r.taps}${r.canvas ? ' (canvas)' : ''}${small}  ${r.first.length > TARGET.len ? 'LONG ' : ''}${r.first.slice(0, 70)}`);
}
const ok = results.filter((r) => !r.fail);
const dom = ok.filter((r) => !r.canvas && r.taps); // canvas drawing is invisible to the counters
const share = dom.map((r) => r.hits / r.taps).sort((a, b) => a - b);
console.log(`\n${ok.length} games met cold`);
console.log(`  something points at the first move: ${ok.filter((r) => r.points).length}/${ok.length}`);
console.log(`  sound off, the screen still shows what to do: ${ok.filter((r) => r.quiet).length}/${ok.length}`);
console.log(`  taps that get a reaction (median game): ${Math.round((share[Math.floor(share.length / 2)] || 0) * 100)} %`);
console.log(`  games where at most 1 tap in 3 reacts: ${share.filter((v) => v <= 1 / 3).length}/${dom.length}`);
console.log(`  first instruction longer than 60 characters: ${ok.filter((r) => r.first.length > 60).length}`);
console.log(`  first instruction longer than ${TARGET.len} characters: ${ok.filter((r) => r.first.length > TARGET.len).length}`);
console.log(`  games with touchable things under ${SMALL_PX} px: ${ok.filter((r) => r.smallOnes.length).length}`);
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(results, null, 1));

const base = loadBaseline();
// Games are random (targets, balloons, first tasks): a game that looks worse
// is met up to twice more, and only counts as worse when every meeting says so.
let worse = ok.map((r) => [r, regressions(r, base[r.id])]).filter(([, b]) => b.length);
if (worse.length) {
  const again = await launch();
  const pages = {};
  const recheck = [];
  for (const [r] of worse) {
    pages[r.world] ||= await newPage(again, 'fr', r.world);
    let best = r;
    for (let k = 0; k < 2 && regressions(best, base[r.id]).length; k++) {
      const r2 = await meet(pages[r.world], { world: r.world, id: r.id }).catch(() => null);
      if (r2) best = { ...best, points: best.points || r2.points, quiet: best.quiet || r2.quiet, hits: Math.max(best.hits, r2.hits),
        first: r2.first.length < best.first.length ? r2.first : best.first, smallOnes: r2.smallOnes.length < best.smallOnes.length ? r2.smallOnes : best.smallOnes };
    }
    recheck.push([best, regressions(best, base[r.id])]);
    results[results.indexOf(r)] = best; // the baseline keeps what the game can do
  }
  await again.close();
  worse = recheck.filter(([, b]) => b.length);
}
for (const [r, b] of worse) console.log(`✗ ${r.id}: ${b.join('; ')}`);
const failed = results.filter((r) => r.fail).length;
console.log(worse.length || failed ? `\ncold ratchet: ${worse.length} game(s) got worse, ${failed} failed to open` : '\ncold ratchet ok');
// --update: lock the gains in, only when nothing got worse
if (args.includes('--update') && !worse.length && !failed) {
  saveBaseline(results, base);
  console.log('baseline updated: tests/cold-baseline.json');
}
process.exit(worse.length || failed ? 1 : 0);
