// The "touch" way of Mon corps: a big child stands there; a part is named
// (its picture: the small child with that part circled) and touching it makes
// it move (eyes blink, hands wave, the rest jumps) and says its name. Another
// part touched says its own name ("ça, c'est le coude !"). The touch box of
// the asked part is grown by PAD px, so small parts stay easy to hit.
import { h, sleep, shuffle } from '../../core/ui.js';
import { makeDraggable } from '../../core/grab.js';
import { sparkle } from '../../core/celebrate.js';
import { sfx } from '../../core/sfx.js';
import { PARTS, bpSay } from '../../data/body-parts.js';
import { figureSvg } from './figure.js';

const PAD = 36;
const SPOT = 88;

/** The part at a point (figure units): the asked one first (grown by pad), else the smallest one under it. */
function partAt(p, asked, pad, pool) {
  const near = (part, extra) => part.at.some(([x, y]) => Math.hypot(p.x - x, p.y - y) <= part.r + extra);
  if (asked && near(asked, pad)) return asked;
  return pool.filter((q) => near(q, 0)).sort((a, b) => a.r - b.r)[0] || null;
}

/** Make a part move for a moment. */
export function wiggle(svg, id) {
  for (const el of svg.querySelectorAll(`.p-${id}`)) {
    el.classList.remove('do');
    void el.getBoundingClientRect();
    el.classList.add('do');
    setTimeout(() => el.classList.remove('do'), 900);
  }
}

export async function playTouch(ctx, look, { n, big }) {
  const pool = PARTS.filter((p) => big || !p.big);
  const asks = shuffle(pool).slice(0, n);
  const fig = h('div', { class: 'bp-fig' });
  fig.innerHTML = figureSvg(look);
  const spot = h('div', { class: 'bp-spot' });
  fig.append(spot);
  ctx.stage.append(h('div', { class: 'bp-wrap' }, fig));
  await new Promise((r) => requestAnimationFrame(r));
  const svg = fig.querySelector('svg');
  const scale = () => fig.getBoundingClientRect().height / 420;

  let asked = null;
  let solved = null;
  const place = (part) => {
    const [x, y] = part.at[part.at.length - 1];
    const d = Math.max(SPOT, part.r * 2 * scale());
    Object.assign(spot.style, { width: `${d}px`, height: `${d}px`, left: `${x * scale() - d / 2}px`, top: `${y * scale() - d / 2}px` });
  };
  const local = (pt) => {
    const r = fig.getBoundingClientRect();
    return { x: (pt.x - r.left) / scale(), y: (pt.y - r.top) / scale() };
  };
  let busy = false;
  makeDraggable(fig, {
    mode: 'none',
    enabled: () => ctx.alive,
    onTap: async (_, pt) => {
      if (busy || !asked) return;
      const part = partAt(local(pt), asked, PAD / scale(), pool);
      if (!part) return;
      wiggle(svg, part.id);
      if (part !== asked) {
        ctx.wrong(null);
        ctx.say(bpSay('other', part));
        return;
      }
      busy = true;
      sfx.good();
      sparkle(spot);
      await ctx.say(bpSay('named', part));
      busy = false;
      solved?.();
    },
  });

  for (const part of asks) {
    if (!ctx.alive) return;
    asked = part;
    place(part);
    ctx.hintTarget = spot;
    const mini = h('span', { class: 'bp-mini' });
    mini.innerHTML = figureSvg(look, { rings: part.at.map(([x, y]) => [x, y, part.r]) });
    await new Promise((resolve) => {
      solved = resolve;
      ctx.ask(() => bpSay('touch', part), { picture: mini });
    });
    asked = null;
    ctx.hintTarget = null;
    await sleep(250);
  }
  if (!ctx.alive) return;
  wiggle(svg, 'arms');
  await ctx.say(bpSay('done'));
}
