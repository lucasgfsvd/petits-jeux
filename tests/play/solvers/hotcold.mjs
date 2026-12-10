// Chaud ou froid (js/mechanics/hotcold.js), played like a child: it only
// LOOKS at the page — where the hiding places stand, which are still closed,
// and how high the thermometer's line is — never at where the thing is hidden.
//   puppy (small world): tap a place, watch the line; warm → try the closest
//     place next, cold → the farthest one.
//   magnifying glass (big world): carry the searcher over every closed place,
//     watching the line, and let go on the one where it rose highest.
export const timeout = 40000;

// In the page: what a child sees.
function look() {
  const field = document.querySelector('.hc-field');
  const tube = document.querySelector('.hc-tube');
  const seek = document.querySelector('.hc-seek');
  if (!field || !tube || !seek) return null;
  const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  return {
    heat: document.querySelector('.hc-merc').getBoundingClientRect().height / tube.getBoundingClientRect().height,
    seeker: mid(seek),
    puppy: seek.textContent.includes('🐶'),
    closed: [...document.querySelectorAll('.hc-place:not(.open)')].map(mid),
    all: [...document.querySelectorAll('.hc-place')].map(mid),
    field: (({ left, top, width, height }) => ({ left, top, width, height }))(field.getBoundingClientRect()),
  };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const heatNow = async (hand) => (await hand.page.evaluate(look))?.heat ?? 0;

export async function step(hand) {
  const s = await hand.page.evaluate(look);
  if (!s || !s.closed.length) { await hand.sleep(300); return; }
  if (s.puppy) {
    const last = hand.state.last;
    const order = [...s.closed].sort((a, b) => dist(a, last || s.seeker) - dist(b, last || s.seeker));
    const next = !last ? order[Math.floor(order.length / 2)] : hand.state.warm ? order[0] : order[order.length - 1];
    await hand.tap(next);
    await hand.sleep(900); // the puppy trots there, then feels
    hand.state.last = next;
    hand.state.warm = (await heatNow(hand)) > 0.3;
    return;
  }
  // carry the glass over each closed place, reading the line at each
  const { page } = hand;
  await page.mouse.move(s.seeker.x, s.seeker.y);
  await page.mouse.down();
  await page.mouse.move(s.seeker.x + 15, s.seeker.y + 15, { steps: 2 });
  let best = null;
  for (const p of s.closed) {
    await page.mouse.move(p.x, p.y, { steps: 6 });
    await hand.sleep(320);
    const heat = await heatNow(hand);
    if (!best || heat > best.heat) best = { ...p, heat };
  }
  await page.mouse.move(best.x, best.y, { steps: 6 });
  await page.mouse.up();
  await hand.sleep(600);
}

/** Tap bare ground, away from every place: the searcher goes there, nothing opens. */
export async function wrong(hand) {
  const s = await hand.page.evaluate(look);
  if (!s) return false;
  let far = null;
  for (let fx = 0.08; fx < 0.95; fx += 0.07) {
    for (let fy = 0.1; fy < 0.95; fy += 0.07) {
      const p = { x: s.field.left + s.field.width * fx, y: s.field.top + s.field.height * fy };
      const d = Math.min(...s.all.map((q) => dist(p, q) - Math.max(q.w, q.h) / 2));
      if (!far || d > far.d) far = { ...p, d };
    }
  }
  await hand.tap(far);
  return true;
}
