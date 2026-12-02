// Draws the home-screen icon (Apple emoji, so run it on a Mac) at 512/192/180 px.
// Run: node scripts/make-icons.mjs
import { createRequire } from 'node:module';
import { homedir } from 'node:os';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || `${homedir()}/projects/docline/node_modules/playwright-core`);
const exe = process.env.CHROME || `${homedir()}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const out = new URL('../icons/', import.meta.url).pathname;

const html = (s) => `<html><body style="margin:0">
<div style="width:${s}px;height:${s}px;background:radial-gradient(circle at 30% 25%,#fff59d,#ffb300 70%);
position:relative;overflow:hidden;font-family:-apple-system">
<span style="position:absolute;font-size:${s * 0.5}px;left:${s * 0.08}px;top:${s * 0.2}px">🦊</span>
<span style="position:absolute;font-size:${s * 0.36}px;left:${s * 0.52}px;top:${s * 0.04}px">🐥</span>
<span style="position:absolute;font-size:${s * 0.26}px;left:${s * 0.66}px;top:${s * 0.6}px">⭐</span>
</div></body></html>`;

const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage();
for (const s of [512, 192, 180]) {
  await page.setViewportSize({ width: s, height: s });
  await page.setContent(html(s));
  await page.screenshot({ path: `${out}icon-${s}.png`, omitBackground: false });
}
await browser.close();
console.log('icons written');
