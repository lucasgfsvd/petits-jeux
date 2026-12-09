// Dinosaurs (js/mechanics/dino.js): tap the bouncing mode tile, then play
// whichever way it opened — scratch the sand off the fossil with a finger
// (dig), tap the eggs until they hatch (eggs), tap the right meal (feed),
// stomp the feet (stomp). Everything but the dig keeps ctx.hintTarget current.
export const timeout = 45000;

/** Zigzag rows across the fossil's box, a finger's width apart. */
async function scratch(hand) {
  const box = await hand.page.evaluate(() => {
    const sand = document.querySelector('.game .dino-sand');
    const f = document.querySelector('.game .dino-fossil');
    if (!sand || !f || sand.style.opacity === '0') return null;
    const r = f.getBoundingClientRect();
    return { l: r.left, t: r.top, w: r.width, h: r.height };
  });
  if (!box) return false;
  const pass = (hand.state.passes = (hand.state.passes || 0) + 1);
  const gap = 44;
  const off = (pass % 2) * (gap / 2); // later passes fill between earlier rows
  const pts = [];
  let row = 0;
  for (let y = box.t + 10 + off; y < box.t + box.h; y += gap, row++) {
    const xs = [box.l + 4, box.l + box.w - 4];
    if (row % 2) xs.reverse();
    pts.push({ x: xs[0], y }, { x: xs[1], y });
  }
  await hand.stroke(pts, { steps: 6 });
  return true;
}

export async function step(hand) {
  if (await scratch(hand)) return;
  await hand.tap(await hand.hint()); // mode tile, egg, meal card or foot
}

