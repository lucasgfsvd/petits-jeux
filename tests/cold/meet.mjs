// Meeting one game cold: what an untold child sees and gets back.
//   points  something on screen (not mere decoration) moves while the voice talks
//   hits    how many of 12 taps spread over the play area got any reaction
//   first   the first instruction said (after the game's name)
//   small   touchable things smaller than 60 px (a child's fingertip is ~10 mm)
//   quiet   with the voice switched off, the screen still shows what to do
//           (the showing hand or the picture bubble is visible)
import { BASE } from '../play/browser.mjs';
import { sleep } from '../play/hand.mjs';
import { watchScreen } from '../play/toys.mjs';

// Animations that only decorate (everything bobs, balloons float) point at nothing.
const DECOR = /sk-bob|^bb$|balloon|glitter|t-train/;
export const SMALL_PX = 60;

const pulse = (page) => page.evaluate(() => ({ said: window.__said.length, sounds: window.__sounds, muts: window.__muts || 0 }));
const reacted = (a, b) => b.said > a.said || b.sounds > a.sounds || b.muts > a.muts;

async function openGame(page, id) {
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj);
  await page.evaluate((x) => window.__pj.open(x), id);
}

/** Touchable things in the play area under SMALL_PX (class names). */
const smallOnes = (page, px) => page.evaluate((min) => [...document.querySelectorAll('.stage button, .stage [data-tap], .stage .draggable, .stage .card')]
  .filter((el) => {
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.pointerEvents !== 'none' && Math.min(r.width, r.height) < min;
  }).map((el) => String(el.className || el.tagName).split(' ')[0]), px);

/** Is the showing hand or the picture bubble on screen? */
const shows = (page) => page.evaluate(() => [...document.querySelectorAll('.guide-hand, .ask-pic.show')].some((el) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && getComputedStyle(el).visibility !== 'hidden' && Number(getComputedStyle(el).opacity) > 0.2;
}));

export async function meet(page, t, shots) {
  await openGame(page, t.id);
  await sleep(2500);
  if (shots) await page.screenshot({ path: `${shots}/${t.id}.png` });
  const r = { ...t, said: await page.evaluate(() => window.__said.slice(0, 3)) };
  // the child waits and watches (looked at three times: a hand between two showings is not gone)
  r.points = false;
  for (const ms of [3000, 500, 500]) {
    await sleep(ms);
    Object.assign(r, await page.evaluate(() => {
      const names = document.getAnimations().filter((a) => a.playState === 'running')
        .map((a) => String(a.effect?.target?.className?.baseVal ?? a.effect?.target?.className ?? ''));
      return { mech: window.__pj.ctx?.game.mech, anims: names, canvas: document.querySelectorAll('.stage canvas').length };
    }));
    r.points ||= r.anims.some((n) => !n.split(' ').some((c) => DECOR.test(c)));
  }
  r.first = r.said[1] || r.said[0] || '';
  r.smallOnes = await smallOnes(page, SMALL_PX);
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
  // Sound off: the same game again, with the voice switched off.
  await page.evaluate(() => import('./js/core/store.js').then((m) => m.set('voice', false)));
  await page.evaluate((x) => window.__pj.open(x), t.id);
  r.quiet = false;
  for (let i = 0; i < 12 && !r.quiet; i++) { await sleep(300); r.quiet = await shows(page); }
  await page.evaluate(() => import('./js/core/store.js').then((m) => m.set('voice', true)));
  r.errors = page.errors.splice(0);
  return r;
}
