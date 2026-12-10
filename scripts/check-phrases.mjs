// Language check over js/data (and the games' names): every French text has
// its Japanese, and no Japanese uses the particle は (the iOS voice may read
// it "ha"). A static scan, so it is a net, not a proof: a `fr:` text must have
// a `ja` within the next three lines, and は must not stand as a particle.
// Run: node scripts/check-phrases.mjs   (exit 1 on a problem)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = [...walk(join(root, 'js/data')), ...walk(join(root, 'js/games'))].filter((f) => f.endsWith('.js'));

// Words where は is read as written (greetings, laughter, は alone = "tooth")
const READ_AS_WRITTEN = /こんにちは|こんばんは|あ?はは+|^は$/g;
// は after a word and before a space or punctuation (or alone between spaces); not inside words like はな, はし
const PARTICLE = /(?:^|[\s、（「])は(?=[\s、。！？!?」]|$)|[ぁ-んァ-ン一-龯ー]は(?=[\s、。！？!?」]|$)/;

/** The object holding the fr: text at lines[i] also has a ja (same line up to its closing brace, else the next three lines). */
function hasJa(lines, i) {
  // string contents blanked, so a } inside a text or a \${…} is not the object's end
  if (/\bja\b/.test(lines[i].slice(lines[i].indexOf('fr:')))) return true;
  const rest = lines[i].slice(lines[i].indexOf('fr:')).replace(/(['`])(?:\\.|(?!\1).)*\1/g, "''");
  const close = rest.search(/}/);
  if (close >= 0) return /\bja\b/.test(rest.slice(0, close));
  return lines.slice(i + 1, i + 4).some((l) => /\bja\b/.test(l));
}

let bad = 0;
for (const file of files) {
  const rel = relative(root, file);
  const src = readFileSync(file, 'utf8');
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    // a French text given as a value: its Japanese must follow within three lines
    if (/\bfr:\s*['`[(]/.test(line) && !hasJa(lines, i)) {
      console.log(`✗ ${rel}:${i + 1}: French text without its Japanese`);
      bad++;
    }
  });
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*)/.test(line)) return; // comments may name the particle
    for (const m of line.matchAll(/(['`])((?:\\.|(?!\1).)*)\1/g)) {
      if (/[ぁ-んァ-ン]/.test(m[2]) && PARTICLE.test(m[2].replace(READ_AS_WRITTEN, ''))) { console.log(`✗ ${rel}:${i + 1}: は in "${m[2]}"`); bad++; }
    }
  });
}
console.log(bad ? `${bad} language problem(s)` : `languages ok (${files.length} files)`);
process.exit(bad ? 1 : 0);
