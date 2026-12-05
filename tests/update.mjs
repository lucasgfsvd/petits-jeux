// Update test: install version A, publish version B, and check the app
// downloads B by itself, switches to it on the home screen, drops A's cache,
// and still plays offline. Works on a copy of the app in a temp folder.
// Run: node tests/update.mjs
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { cpSync, mkdtempSync, appendFileSync, rmSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const repo = new URL('..', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'pj-update-'));
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'precache.js', 'css', 'js', 'icons', 'scripts']) cpSync(join(repo, f), join(dir, f), { recursive: true });
const build = () => execFileSync('node', [join(dir, 'scripts/build-precache.mjs')]).toString().trim();
const PORT = 8790;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
const fail = (m) => { console.log('✗', m); process.exitCode = 1; };

try {
  for (let i = 0; i < 50; i++) { // wait until the test server answers
    if (await fetch(`http://127.0.0.1:${PORT}/sw.js`).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const b = await chromium.launch({ executablePath: exe });
  const ctx = await b.newContext({ viewport: { width: 1133, height: 744 } });
  const p = await ctx.newPage();
  if (process.env.DEBUG) p.on('console', (m) => console.log('  page:', m.text()));
  const cacheKeys = () => p.evaluate(() => caches.keys());
  await p.goto(`http://127.0.0.1:${PORT}/`);
  await p.waitForFunction(() => navigator.serviceWorker.getRegistration().then((r) => !!r?.active), null, { timeout: 30000 });
  await p.waitForTimeout(1000);
  await p.reload(); // the next opening of the app, now run from the offline copy
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  const before = await cacheKeys();
  console.log('installed:', before.join(', '));

  // Publish a new version while the app is open on the home screen.
  appendFileSync(join(dir, 'css/base.css'), '\n/* update test */\n');
  console.log('published:', build());
  const reloaded = p.waitForEvent('load', { timeout: 15000 }).then(() => true, () => false);
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // = reopening the app
  if (!(await reloaded)) fail('the app did not switch to the new version on the home screen');
  await p.waitForTimeout(800);
  const after = await cacheKeys();
  console.log('now cached:', after.join(', '));
  if (after.length !== 1 || after[0] === before[0]) fail('expected exactly one cache, the new version');
  const css = await p.evaluate(() => fetch('css/base.css').then((r) => r.text()));
  if (!css.includes('update test')) fail('the new file is not what the app serves');

  // A third version arriving mid-game must wait for the home screen.
  appendFileSync(join(dir, 'css/base.css'), '\n/* second update */\n');
  build();
  await p.click('.tile >> nth=2');
  let reloadedInGame = false;
  p.once('load', () => { reloadedInGame = true; });
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await p.waitForTimeout(4000);
  if (reloadedInGame) fail('the app reloaded in the middle of a game');
  const back = p.waitForEvent('load', { timeout: 8000 }).then(() => true, () => false);
  await p.click('.bar .hbtn');
  if (!(await back)) fail('the waiting update was not applied when going home');

  // Still works offline after the updates.
  await p.waitForTimeout(800);
  await ctx.setOffline(true);
  await p.reload();
  await p.click('.tile >> nth=3');
  await p.waitForSelector('.stage > *', { timeout: 4000 }).catch(() => fail('no game offline after update'));
  await b.close();
  console.log(process.exitCode ? 'update test FAILED' : 'update test passed');
} finally {
  server.kill();
  rmSync(dir, { recursive: true, force: true });
}
