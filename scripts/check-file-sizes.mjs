// Modularity gate: no source file may grow past its limit.
// Run: node scripts/check-file-sizes.mjs   (exit 1 on a violation)
// A file that needs more lines needs a split along a real seam, not a higher number.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const LIMITS = [
  [/^js\/data\//, 300], // word lists are long but flat
  [/^js\/games\//, 250],
  [/^js\//, 220], // core + mechanics: one concern each
  [/^css\//, 250],
  [/^(tests|scripts)\//, 200],
];

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

let bad = 0;
for (const dir of ['js', 'css', 'tests', 'scripts']) {
  for (const file of walk(join(root, dir))) {
    const rel = relative(root, file);
    if (!/\.(m?js|css)$/.test(rel)) continue;
    const limit = LIMITS.find(([re]) => re.test(rel))?.[1];
    const lines = readFileSync(file, 'utf8').split('\n').length;
    if (limit && lines > limit) {
      console.log(`✗ ${rel}: ${lines} lines (limit ${limit}) — split it`);
      bad++;
    }
  }
}
console.log(bad ? `${bad} file(s) over limit` : 'file sizes ok');
process.exit(bad ? 1 : 0);
