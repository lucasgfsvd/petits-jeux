// The cold test's ratchet (same idea as scripts/check-file-sizes.mjs):
// tests/cold-baseline.json records each game's figures; a game may get
// better, never worse, and a game not in the baseline must meet the targets.
// `node tests/cold.mjs --update` rewrites the baseline from the current run
// (do it after an improvement, so the gain is locked in).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../cold-baseline.json', import.meta.url);
export const TARGET = { hits: 11, len: 45 }; // of 12 taps; characters (French)
const TAP_NOISE = 4; // games are random: a few taps either way is not a change

export const figures = (r) => ({ points: !!r.points, quiet: !!r.quiet, canvas: !!r.canvas, hits: r.hits, len: r.first.length, small: r.smallOnes.length });

export function loadBaseline() {
  return existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
}

/** The ways r is worse than its baseline b (or misses the targets when new). */
export function regressions(r, b) {
  const f = figures(r);
  const bad = [];
  const was = b || { points: true, quiet: true, hits: TARGET.hits + TAP_NOISE, len: TARGET.len, small: 0 };
  if (was.points && !f.points) bad.push('nothing points at the first move any more');
  if (was.quiet && !f.quiet) bad.push('sound off: nothing shows what to do');
  if (!f.canvas && f.hits < was.hits - TAP_NOISE) bad.push(`taps reacting ${f.hits}/12 (was ${was.hits})`);
  if (f.len > Math.max(was.len, TARGET.len)) bad.push(`first instruction ${f.len} characters (was ${was.len})`);
  if (f.small > was.small) bad.push(`${f.small} touchable things under 60 px (was ${was.small}): ${r.smallOnes.join(', ')}`);
  return bad;
}

/** Write the current figures (merged over the old baseline when only some games ran). */
export function saveBaseline(results, old) {
  const next = { ...old };
  for (const r of results) {
    if (r.fail) continue;
    const f = figures(r);
    // some games pick a random first task: over the target, the length is a ceiling
    const was = old[r.id];
    if (f.len > TARGET.len && was) f.len = Math.max(f.len, was.len);
    // locking gains in never loosens what a game already did
    if (was) Object.assign(f, { points: f.points || was.points, quiet: f.quiet || was.quiet, small: Math.min(f.small, was.small) });
    next[r.id] = f;
  }
  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(FILE, `${JSON.stringify(sorted, null, 0).replace(/},"/g, '},\n"')}\n`);
}
