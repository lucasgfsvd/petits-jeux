// Le petit renard / こぎつね ジャンプ (js/mechanics/jump.js): one level per
// round. Big world: one finger (the mouse) holds ▶ while another finger
// (a touch) taps the jump button; small world: the fox runs by itself and a
// tap on the jump button jumps. The level and the fox are read from
// window.__pjJump (exposed for tests) to decide WHEN to jump: before a hole,
// a step up, a wall or a creature walking towards the fox.
export const timeout = 60000;

const LOOP_MS = 2500;

/** In the page: should the fox jump now? null when no level is running. */
function wantJump() {
  const J = window.__pjJump;
  if (!J) return null;
  const { L, hero: hr } = J;
  if (hr.state !== 'play') return false;
  if (hr.blocked) return true;
  if (hr.on !== 'g') return false;
  const front = hr.x + hr.w;
  const ahead = (d) => L.ground[Math.floor(front + d)];
  const hole = ahead(0.35) === 0;
  const wall = [0.15, 0.5].some((d) => ahead(d) > hr.y + 0.01);
  const foe = L.foes.some((f) => f.state === 'walk' && f.x - front > -0.3 && f.x - front < 1.6 && Math.abs(f.y - hr.y) < 0.5);
  return hole || wall || foe;
}

async function centre(hand, sel) {
  const el = await hand.one(sel);
  return el ? hand.point(el) : null;
}

export async function step(hand) {
  const { page } = hand;
  const jumpAt = await centre(hand, '.jr-btn.jump');
  if (!jumpAt) { await hand.sleep(200); return; }
  const rightAt = await centre(hand, '.jr-btn.right'); // big world only
  if (rightAt) {
    await page.mouse.move(rightAt.x, rightAt.y);
    await page.mouse.down();
  }
  try {
    const end = Date.now() + LOOP_MS;
    let lastJump = 0;
    while (Date.now() < end) {
      const want = await page.evaluate(wantJump);
      if (want === null) break; // the level ended
      if (want && Date.now() - lastJump > 250) {
        lastJump = Date.now();
        if (rightAt) await page.touchscreen.tap(jumpAt.x, jumpAt.y);
        else await hand.tap(jumpAt);
      }
      await hand.sleep(30);
    }
  } finally {
    if (rightAt) await page.mouse.up();
  }
}
