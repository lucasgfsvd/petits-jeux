// Helpers shared by the ball-game solvers (football, basketball): the screens
// around the play itself, and a quick finger flick.

/** Tap the "how to play" tile that bounces, the gift box or the locker's ▶️. True if it acted. */
export async function menus(hand) {
  for (const sel of ['.modes .mode-tile.next', '.lk-gift button', '.lk-go']) {
    const el = await hand.one(sel);
    if (el) return hand.tap(el);
  }
  return false;
}

/** Press at `from`, sweep quickly to `to` and let go (client px). */
export async function flick(hand, from, to, steps = 6) {
  const m = hand.page.mouse;
  await m.move(from.x, from.y);
  await m.down();
  await m.move(to.x, to.y, { steps });
  await m.up();
}

/** The box (client px) of the first element matching sel in the game, or null. */
export const box = (hand, sel) => hand.page.evaluate((s) => {
  const el = document.querySelector(`.game ${s}`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
}, sel);

/** Boxes of every element matching sel, with their class names. */
export const boxes = (hand, sel) => hand.page.evaluate((s) => [...document.querySelectorAll(`.game ${s}`)].map((el) => {
  const r = el.getBoundingClientRect();
  return { cls: el.className, left: r.left, top: r.top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
}), sel);
