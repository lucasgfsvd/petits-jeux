// Cold-open test: every game is opened the way a child who was told nothing
// meets it. Nothing is solved. It measures what the child sees and gets back:
//   - does anything on screen point at the first move while the voice talks?
//   - how many of 12 taps spread over the play area get any reaction?
//   - how long is the first spoken instruction?
// It is a REPORT (exit 0): docs/plans/play-first.md holds the targets and
// turns it into a gate in phase 0.
//
// Run: node tests/cold.mjs [gameIdFilter] [--shots=dir] [--json=file]
// No server needed (files are served from the repo, tests/play/browser.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { BASE, launch, newPage } from './play/browser.mjs';
import { sleep } from './play/hand.mjs';
import { watchScreen } from './play/toys.mjs';

const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) || '';
const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const shots = opt('shots');
if (shots) mkdirSync(shots, { recursive: true });

// Animations that only decorate (everything bobs, balloons float) point at nothing.
const DECOR = /sk-bob|^bb$|balloon|glitter|t-train/;
const LONG = 60; // characters of the first instruction

const pulse = (page) => page.evaluate(() => ({ said: window.__said.length, sounds: window.__sounds, muts: window.__muts || 0 }));
const reacted = (a, b) => b.said > a.said || b.sounds > a.sounds || b.muts > a.muts;

async function meet(page, t) {
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj);
  await page.evaluate((id) => window.__pj.open(id), t.id);
  await sleep(2500);
  if (shots) await page.screenshot({ path: `${shots}/${t.id}.png` });
  const r = { ...t, said: await page.evaluate(() => window.__said.slice(0, 3)) };
  await sleep(4000); // the child waits and watches
  Object.assign(r, await page.evaluate(() => {
    const names = document.getAnimations().filter((a) => a.playState === 'running')
      .map((a) => String(a.effect?.target?.className?.baseVal ?? a.effect?.target?.className ?? ''));
    return { mech: window.__pj.ctx?.game.mech, anims: names, canvas: document.querySelectorAll('.stage canvas').length };
  }));
  r.points = r.anims.some((n) => !n.split(' ').some((c) => DECOR.test(c)));
  await watchScreen(page);
  const box = await page.evaluate(() => { const b = document.querySelector('.stage')?.getBoundingClientRect(); return b && { x: b.x, y: b.y, w: b.width, h: b.height }; });
  r.taps = 0;
  r.hits = 0;
  for (const fy of [0.25, 0.5, 0.78]) {
    for (const fx of [0.15, 0.38, 0.62, 0.85]) {
      if (!box || !(await page.$('.game'))) break;
      const before = await pulse(page);
      await page.mouse.move(box.x + box.w * fx, box.y + box.h * fy);
      await page.mouse.down();
      await page.mouse.up();
      await sleep(350);
      r.taps += 1;
      if (reacted(before, await pulse(page))) r.hits += 1;
    }
  }
  r.errors = page.errors.splice(0);
  return r;
}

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
    try { results.push(await meet(pages[t.world], t)); } catch (e) { results.push({ ...t, fail: e.message.split('\n')[0] }); }
  }
}
await Promise.all(Array.from({ length: 5 }, worker));
await browser.close();

results.sort((a, b) => a.id.localeCompare(b.id));
for (const r of results) {
  if (r.fail) { console.log(`✗ ${r.id} ${r.fail}`); continue; }
  const first = r.said[1] || r.said[0] || '';
  console.log(`${r.id.padEnd(18)} ${String(r.mech).padEnd(11)} ${r.points ? 'points' : 'STILL '}  taps ${String(r.hits).padStart(2)}/${r.taps}${r.canvas ? ' (canvas)' : ''}  ${first.length > LONG ? 'LONG ' : ''}${first.slice(0, 70)}`);
}
const ok = results.filter((r) => !r.fail);
const dom = ok.filter((r) => !r.canvas && r.taps); // canvas drawing is invisible to the counters
const share = dom.map((r) => r.hits / r.taps).sort((a, b) => a - b);
console.log(`\n${ok.length} games met cold`);
console.log(`  something points at the first move: ${ok.filter((r) => r.points).length}/${ok.length}`);
console.log(`  taps that get a reaction (median game): ${Math.round((share[Math.floor(share.length / 2)] || 0) * 100)} %`);
console.log(`  games where at most 1 tap in 3 reacts: ${share.filter((v) => v <= 1 / 3).length}/${dom.length}`);
console.log(`  first instruction longer than ${LONG} characters: ${ok.filter((r) => (r.said[1] || '').length > LONG).length}`);
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(results, null, 1));
