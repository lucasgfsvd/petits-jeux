// Les recettes (js/mechanics/recipe.js): every step sets ctx.how, the move the
// showing hand would make (a tap, a carry onto the pot, or a rub over the
// dough / bowl / vegetable). The solver makes that same move with the real
// mouse; the runner repeats it until the round's dot lights up. Steps that
// wait (the pan cooking, the oven's timer) have no move for a while: sleep.

export const timeout = 45000;

export async function step(hand) {
  const m = await hand.page.evaluate(() => {
    const ctx = window.__pj.ctx;
    const how = typeof ctx.how === 'function' ? ctx.how() : ctx.how;
    const pt = (x) => {
      const v = typeof x === 'function' ? x() : x;
      if (!v) return null;
      if (!(v instanceof Element)) return v;
      if (!v.isConnected) return null;
      const r = v.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    if (!how) return null;
    return { move: how.move, from: pt(how.from), to: pt(how.to), points: (how.points || []).map(pt).filter(Boolean) };
  });
  if (!m) { await hand.sleep(300); return; }
  if (m.move === 'tap' && m.from) await hand.tap(m.from);
  else if (m.move === 'drag' && m.from && m.to) await hand.drag(m.from, m.to);
  else if (m.move === 'swipe' && m.points.length > 1) {
    // rub: the given path, then twice back and forth over it again
    const rub = m.points.slice(1);
    await hand.stroke([m.points[0], { x: m.points[0].x + 20, y: m.points[0].y }, ...rub, ...rub, ...rub], { steps: 4 });
  }
  await hand.sleep(250);
}
