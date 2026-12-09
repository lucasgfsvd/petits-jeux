// The test's "hand": what a solver can do on the page, the way a child does —
// real pointer taps and drags at on-screen points. Solvers may LOOK at the
// page (DOM, ctx.hintTarget) to decide where to touch, never resolve a round
// by calling game code.
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// In the page: a point inside el where el (or its child) is the topmost thing.
function visiblePoint(el) {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1) return null;
  const spots = [[0.5, 0.5], [0.35, 0.35], [0.65, 0.35], [0.35, 0.65], [0.65, 0.65], [0.5, 0.25], [0.5, 0.8], [0.2, 0.5], [0.8, 0.5]];
  for (const [fx, fy] of spots) {
    const x = r.left + r.width * fx;
    const y = r.top + r.height * fy;
    const hit = document.elementFromPoint(x, y);
    if (hit && (hit === el || el.contains(hit))) return { x, y };
  }
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, covered: true };
}

export function makeHand(page) {
  const hand = {
    page,
    state: {}, // per-round scratch for solvers (reset by the runner each round)
    sleep,

    /** Run fn(ctx, arg) in the page with the current game context. */
    ctx: (fn, arg) => page.evaluate(([src, a]) => (0, eval)(`(${src})`)(window.__pj.ctx, a), [fn.toString(), arg]),

    dots: () => page.evaluate(() => document.querySelectorAll('.bar .dots .dot.on').length),

    /** The element the game would make glow as the answer (or null). */
    async hint() {
      const hnd = await page.evaluateHandle(() => window.__pj.ctx?.hintTarget || null);
      const el = hnd.asElement();
      if (!el) await hnd.dispose();
      return el;
    },

    /** Elements matching a selector (inside the game screen). */
    all: (sel) => page.$$(`.game ${sel}`),
    one: (sel) => page.$(`.game ${sel}`),

    /** A touchable point on an element handle, or null when it is gone. */
    point: (el) => (el ? el.evaluate(visiblePoint).catch(() => null) : null),

    async tap(target) {
      const p = target && 'x' in target ? target : await hand.point(target);
      if (!p) return false;
      await page.mouse.move(p.x, p.y);
      await page.mouse.down();
      await page.mouse.up();
      return true;
    },

    /** Press, carry through a few steps, let go. from/to: handles or points. */
    async drag(from, to, { steps = 8, hold = 0 } = {}) {
      const a = from && 'x' in from ? from : await hand.point(from);
      const b = to && 'x' in to ? to : await hand.point(to);
      if (!a || !b) return false;
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(a.x + 15, a.y + 15, { steps: 2 });
      await page.mouse.move(b.x, b.y, { steps });
      if (hold) await sleep(hold);
      await page.mouse.up();
      return true;
    },

    /** Follow a path of points with the finger down. */
    async stroke(points, { steps = 3 } = {}) {
      if (!points.length) return;
      await page.mouse.move(points[0].x, points[0].y);
      await page.mouse.down();
      for (const p of points.slice(1)) await page.mouse.move(p.x, p.y, { steps });
      await page.mouse.up();
    },
  };
  return hand;
}
