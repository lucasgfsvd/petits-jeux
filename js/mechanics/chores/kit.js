// Building blocks shared by every chore: things placed in the room at (x%, y%),
// carrying a thing onto a target, tools rubbed over spots, falling drops.
import { h } from '../../core/ui.js';
import { makeDraggable } from '../../core/grab.js';
import { hitTarget } from '../../core/drag.js';
import { useStyle } from '../../core/style.js';

useStyle('chores-kit', `
.ch-it { position: absolute; transform: translate(-50%, -50%); display: grid; place-items: center; line-height: 1; min-width: 88px; min-height: 88px;
  font-size: var(--s, 10vmin); user-select: none; -webkit-user-select: none; }
.ch-it.gone { opacity: 0; pointer-events: none; transition: opacity .35s; }
.ch-it.ghost { border: 5px dashed rgba(0,0,0,.25); border-radius: 22px; }
.ch-bit { position: absolute; transform: translate(-50%, -50%); pointer-events: none; line-height: 1; z-index: 30; }
`);

/** Put something at (x%, y%) of the room. size: font size in vmin. */
export function put(room, content, x, y, { size, cls = '' } = {}) {
  const el = h('div', { class: `ch-it ${cls}`, style: { left: `${x}%`, top: `${y}%`, ...(size ? { '--s': `${size}vmin` } : {}) } }, content);
  room.append(el);
  return el;
}

/**
 * The child carries el onto one of `targets`; drop(target, point) returns
 * true to keep it there (otherwise it slides home). A tap says `say` and
 * lifts it: the next tap is where it goes (core/lift.js).
 * With no targets el is a tool: onMove follows the finger, onEnd on release.
 */
export function carry(ctx, el, room, { targets = [], drop, say, onPick, onMove, onEnd, pad = 34 } = {}) {
  makeDraggable(el, {
    area: room,
    mode: 'float',
    enabled: () => ctx.alive && !el.dataset.done,
    onTap: () => {
      const text = typeof say === 'function' ? say() : say;
      if (text) ctx.say(text);
    },
    onPick: () => onPick?.(),
    onMove: (_, pt) => onMove?.(pt),
    onDrop: async (pt) => {
      onEnd?.(pt);
      const t = hitTarget(pt, typeof targets === 'function' ? targets() : targets, pad);
      return t && drop ? !!(await drop(t, pt)) : false;
    },
    lift: true, // a tap lifts it (and says its word); the next tap is where it goes
    places: targets,
  });
  return el;
}

/** Move el so it rests on target's centre (+ dx/dy in % of the room), with a short glide. */
export function settle(el, room, target, dx = 0, dy = 0) {
  const r = room.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const a = el.getBoundingClientRect();
  el.style.translate = '';
  el.style.left = `${((b.left + b.width / 2 - r.left) / r.width) * 100 + dx}%`;
  el.style.top = `${((b.top + b.height / 2 - r.top) / r.height) * 100 + dy}%`;
  const a2 = el.getBoundingClientRect();
  el.animate([{ translate: `${a.left - a2.left}px ${a.top - a2.top}px` }, { translate: '0 0' }], { duration: 240, easing: 'ease-out' });
}

/** A little thing (drop, bubble, flake) that appears at a room point and drifts away. */
export function bit(room, content, pt, { dx = 0, dy = 60, ms = 700, size = 4 } = {}) {
  const r = room.getBoundingClientRect();
  const el = h('span', { class: 'ch-bit', style: { left: `${pt.x - r.left}px`, top: `${pt.y - r.top}px`, fontSize: `${size}vmin` } }, content);
  room.append(el);
  el.animate([{ translate: '0 0', opacity: 1 }, { translate: `${dx}px ${dy}px`, opacity: 0 }], { duration: ms, easing: 'ease-in' })
    .onfinish = () => el.remove();
}

/** Centre of an element on screen. */
export function centre(el) {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
}

/** A promise with its resolve function, for "the chore is finished". */
export function finished() {
  let resolve;
  const p = new Promise((r) => { resolve = r; });
  return { p, resolve };
}
