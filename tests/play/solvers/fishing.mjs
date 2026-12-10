// Fishing (js/mechanics/fishing.js): press on the water and keep the finger
// on a swimming catch until it bites, then wait while it is reeled up.
// Which catch: 'free' (small) anything; 'order' (big) either "catch N fish"
// (only fish count) or "catch the red fish" (only that one) — told apart the
// way a child hears it, from the spoken instruction.
export const timeout = 60000;

/** In the page: the catches on screen worth aiming at, best first. */
function targets(ctx) {
  const sea = document.querySelector('.game .fish-scene');
  if (!sea || sea.querySelector('.fish-crit.bite')) return null; // reeling in
  return Promise.all([import('./js/data/fun-things.js'), import('./js/core/i18n.js'), import('./js/data/basics.js')]).then(([{ catches }, { word }, { colors }]) => {
    const keyOf = (it) => it.e || colors.find((c) => c.id === it.color)?.hex;
    const said = ctx._prompt ? ctx._prompt() : '';
    const named = catches.filter((it) => said.includes(word(it))).sort((a, b) => word(b).length - word(a).length)[0];
    const order = ctx.opts.mode === 'order' || !!sea.querySelector('.fs-seal');
    const ok = (it) => (!order ? true : named ? it.id === named.id : it.fish);
    const s = sea.getBoundingClientRect();
    const hook = sea.querySelector('.fish-hook').getBoundingClientRect();
    return [...sea.querySelectorAll('.fish-crit')].map((el) => {
      const pic = el.querySelector('.in > span');
      const fill = pic.querySelector('path')?.getAttribute('fill');
      const key = fill || pic.textContent;
      const it = catches.find((c) => keyOf(c)?.toLowerCase() === key?.toLowerCase());
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, ok: it && ok(it), d: Math.hypot(r.left - hook.left, r.top - hook.top) };
    }).filter((t) => t.ok && t.x > s.left + 60 && t.x < s.right - 60).sort((a, b) => a.d - b.d);
  });
}

export async function step(hand) {
  const seal = await hand.one('.fs-seal.ask');
  if (seal) return hand.tap(seal);
  const list = await hand.ctx(targets);
  if (!list) return hand.sleep(200);
  if (!list.length) return hand.sleep(300); // wait for one to swim into view
  const { page } = hand;
  let t = list[0];
  await page.mouse.move(t.x, t.y);
  await page.mouse.down();
  // follow it with the finger until something bites (or 3 s pass)
  for (let i = 0; i < 30; i++) {
    await hand.sleep(100);
    const now = await hand.ctx(targets);
    if (!now) break;
    const same = now.sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0];
    if (!same || Math.hypot(same.x - t.x, same.y - t.y) > 80) break;
    t = same;
    await page.mouse.move(t.x, t.y, { steps: 2 });
  }
  await page.mouse.up();
}
