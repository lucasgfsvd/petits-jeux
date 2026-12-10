// Screenshot helper: node tests/shot.mjs <out.png> [gameId] [lang] [world] [waitMs] [--quiet]
// No server needed (files come straight from the repo, tests/play/browser.mjs).
// --quiet: the voice switched off (parent page), as on a silent plane.
import { BASE, launch, newPage } from './play/browser.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [out, id, lang = 'fr', world = 'small', wait = '1500'] = args;
const b = await launch();
const p = await newPage(b, lang, world);
p.on('pageerror', (e) => console.log('pageerror', e.message));
await p.goto(BASE);
await p.waitForFunction(() => window.__pj);
if (process.argv.includes('--quiet')) await p.evaluate(() => import('./js/core/store.js').then((m) => m.set('voice', false)));
if (id) await p.evaluate((x) => window.__pj.open(x), id);
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
await b.close();
