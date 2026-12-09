// Toys never finish a round: check they show something to touch and that
// touching it reacts (speech, a sound, or the screen changing).
const TOUCHABLE = '.stage button, .stage canvas, .stage [data-tap], .stage [data-say], .stage .draggable';

const pulse = (page) => page.evaluate(() => ({ said: window.__said.length, sounds: window.__sounds, muts: window.__muts || 0 }));

/** Count DOM changes in the game screen from now on (window.__muts). */
export function watchScreen(page) {
  return page.evaluate(() => {
    window.__muts = 0;
    const screen = document.querySelector('.game');
    if (screen) new MutationObserver((l) => { window.__muts += l.length; }).observe(screen, { subtree: true, childList: true, attributes: true, characterData: true });
  });
}

/** null when fine, else what is wrong. */
export async function checkToy(hand, solver) {
  const els = (await hand.page.$$(TOUCHABLE)).filter(Boolean);
  if (!els.length) return 'no touchable element';
  if (solver.toy) return (await solver.toy(hand)) ? null : 'touching it did not react';
  const before = await pulse(hand.page);
  // a spread of up to 6 touches, then a drag across the first canvas (drawing toys)
  const stride = Math.max(1, Math.floor(els.length / 6));
  for (let i = 0; i < els.length && i < stride * 6; i += stride) {
    await hand.tap(els[i]);
    await hand.sleep(120);
  }
  const canvas = await hand.page.$('.stage canvas');
  const box = canvas && await canvas.boundingBox();
  if (box) await hand.stroke([0.3, 0.5, 0.7].map((f) => ({ x: box.x + box.width * f, y: box.y + box.height * f })));
  await hand.sleep(300);
  const after = await pulse(hand.page);
  const reacted = after.said > before.said || after.sounds > before.sounds || after.muts > before.muts;
  return reacted ? null : 'touching it did not react';
}
