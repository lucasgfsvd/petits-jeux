// Screenshot helper: node tests/shot.mjs <out.png> [gameId] [lang] [world] [waitMs]
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const [out, id, lang = 'fr', world = 'small', wait = '1500'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: exe });
const p = await b.newPage({ viewport: { width: 1133, height: 744 }, hasTouch: true });
p.on('pageerror', (e) => console.log('pageerror', e.message));
await p.goto(process.env.BASE || 'http://127.0.0.1:8765/');
await p.evaluate(([l, w]) => localStorage.setItem('petits-jeux-v1', JSON.stringify({ lang: l, world: w, stars: {} })), [lang, world]);
await p.reload();
if (id) { await p.evaluate((x) => window.__pj.open(x), id); }
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
await b.close();
