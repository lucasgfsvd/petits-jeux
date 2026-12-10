// Browser for the play test: the same Playwright + Chromium as tests/smoke.mjs,
// with a fast fake speechSynthesis (every sentence "ends" after ~30 ms and is
// recorded in window.__said) and a counter of sounds started (window.__sounds).
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pwPath = process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`;
const { chromium } = require(pwPath);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
export const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

// Runs in the page before any app code.
function fakeVoice() {
  const said = [];
  const live = new Set();
  window.__said = said;
  window.__sounds = 0;
  class Utterance { constructor(text) { this.text = text; live.add(this); } }
  const end = (u) => { if (live.delete(u)) u.onend?.({}); };
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [],
    addEventListener() {},
    speak(u) {
      said.push(u.text);
      setTimeout(() => { u.onstart?.({}); setTimeout(() => end(u), 30); }, 0);
    },
    // a cancelled sentence ends at once (also one that was never spoken)
    cancel() { [...live].forEach(end); },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = Utterance;
  const start = window.AudioScheduledSourceNode?.prototype.start;
  if (start) {
    window.AudioScheduledSourceNode.prototype.start = function (...a) { window.__sounds++; return start.apply(this, a); };
  }
}

export async function launch() {
  return chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required'] });
}

/**
 * A fresh context + page for one language and world. The stored state is reset
 * on every load, unless keep: then `seed` (extra state) is written once and
 * the app's own storage survives reloads (tests/album.mjs).
 */
export async function newPage(browser, lang, world, { keep = false, seed = {} } = {}) {
  const context = await browser.newContext({ viewport: { width: 1133, height: 744 }, hasTouch: true, serviceWorkers: 'block' });
  await context.addInitScript(fakeVoice);
  await context.addInitScript(([l, w, k, sd]) => {
    try { if (k && localStorage.getItem('petits-jeux-v1')) return; } catch { return; }
    // wayStart: games with several ways to play start on a different one per language/world (core/modes.js)
    const wayStart = l === 'ja' ? (w === 'big' ? 2 : 1) : 0;
    // music: false — the background loop (core/music.js) would count as a reaction to every touch
    try { localStorage.setItem('petits-jeux-v1', JSON.stringify({ lang: l, world: w, stars: {}, wayStart, music: false, ...sd })); } catch { /* ignore */ }
  }, [lang, world, keep, seed]);
  // Files come straight from the repo: python's http.server resets connections
  // when several pages load their ~100 modules at once. Set SERVE=http to use BASE.
  if (process.env.SERVE !== 'http') {
    await context.route(`${BASE}**`, (route) => {
      const path = decodeURIComponent(new URL(route.request().url()).pathname.slice(new URL(BASE).pathname.length));
      route.fulfill({ path: join(ROOT, path || 'index.html') }).catch(() => route.fulfill({ status: 404 }));
    });
  }
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  return page;
}
