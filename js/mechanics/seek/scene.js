// A find-it scene: a themed backdrop with faint decorations, and touchable
// objects scattered on a grid (one per cell, so nothing overlaps), each
// gently bobbing. Positions are in %, sizes follow the scene's real size.
// Objects can be picked up and carried around with a finger (core/grab.js).
import { h, shuffle } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { shapeSvg } from '../../core/render.js';
import { SCENES } from '../../data/scenes.js';
import { sfx } from '../../core/sfx.js';
import { makeDraggable } from '../../core/grab.js';

useStyle('seek-scene', `
.sk-scene { position: relative; flex: 1; align-self: stretch; border-radius: 28px; overflow: hidden; box-shadow: var(--shadow); min-height: 0; --cell: 100px; }
.sk-deco { position: absolute; transform: translate(-50%, -50%); font-size: clamp(30px, 6vmin, 56px); opacity: .55; pointer-events: none; }
.sk-obj { position: absolute; transform: translate(-50%, -50%); font-size: calc(var(--cell) * var(--s, 1)); line-height: 1; padding: 4px; touch-action: none; }
.sk-bob { display: block; animation: sk-bob var(--d, 3s) ease-in-out var(--dl, 0s) infinite alternate; }
.sk-hop { display: block; border-radius: 50%; }
.sk-hop.hop { animation: sk-hop .55s; }
.sk-hop.found { animation: sk-dance 1s ease-in-out; }
.sk-obj.done .sk-hop { filter: drop-shadow(0 0 10px #ffd54f); }
@keyframes sk-bob { from { transform: translate(0, 0) rotate(-3deg); } to { transform: translate(var(--wx, 4px), -8%) rotate(3deg); } }
@keyframes sk-hop { 40% { transform: translateY(-30%) scale(1.1); } }
@keyframes sk-dance { 20% { transform: rotate(-15deg) scale(1.3); } 40% { transform: rotate(15deg) scale(1.3); } 60% { transform: rotate(-10deg) scale(1.2); } 80% { transform: rotate(10deg) scale(1.1); } }
.sk-emo { display: block; }
.sk-bubble { display: grid; place-items: center; width: 1.25em; height: 1.25em; border-radius: 50%; font-size: .8em; font-weight: 800; color: #01579b;
  background: radial-gradient(circle at 30% 30%, #fff, #b3e5fc 60%, #4fc3f7); box-shadow: inset 0 -4px 0 rgba(0,0,0,.1); }
.sk-magnet { display: grid; place-items: center; width: 1.15em; height: 1.15em; border-radius: 22%; font-size: .8em; font-weight: 800; color: #fff;
  box-shadow: 0 4px 0 rgba(0,0,0,.25); text-shadow: 0 2px 0 rgba(0,0,0,.2); }
.sk-shape { display: block; width: 1.1em; }
.sk-shape svg { width: 100%; height: auto; display: block; }
.sk-counter { position: absolute; top: 10px; right: 14px; font-size: 34px; background: rgba(255,255,255,.85); border-radius: 20px; padding: 2px 12px; z-index: 5; pointer-events: none; }
`);

const MAGNETS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00897b', '#d81b60'];

/** The inside of an object: emoji, number bubble, letter magnet, or shape cut-out. */
export function objectFace(item, kind, i = 0) {
  if (kind === 'number') return h('span', { class: 'sk-bubble' }, String(item.n));
  if (kind === 'letter') return h('span', { class: 'sk-magnet', style: { background: MAGNETS[i % MAGNETS.length] } }, item.ch);
  if (kind === 'shape') return h('span', { class: 'sk-shape' }, shapeSvg(item, MAGNETS[i % MAGNETS.length], '#ffffff'));
  return h('span', { class: 'sk-emo' }, item.e);
}

/** Build the scene element (append it to the stage before calling place()). */
export function makeScene(sceneId) {
  const sc = SCENES[sceneId] || SCENES.meadow;
  const el = h('div', { class: 'sk-scene', style: { background: sc.bg } },
    ...sc.decor.map(([e, x, y]) => h('span', { class: 'sk-deco', style: { left: `${x}%`, top: `${y}%` } }, e)));
  let grid = { cols: 1, rows: 1 };
  const fit = () => {
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const cw = (r.width * 0.78) / grid.cols;
    const ch = (r.height * (grid.h ?? 0.74)) / grid.rows;
    el.style.setProperty('--cell', `${Math.max(28, Math.min(cw, ch) * 0.62)}px`);
  };
  new ResizeObserver(fit).observe(el);

  /**
   * Scatter objects: [{ face: Node, scale, onTouch(obj), onTap(obj)?, onDrop(point, obj)? }] between heights
   * y0…y1 (%). Returns their elements ({ el, hop }) in the same order.
   * Replaces any earlier objects.
   */
  function place(objs, { y0 = 14, y1 = 88 } = {}) {
    el.querySelectorAll('.sk-obj').forEach((o) => o.remove());
    const r = el.getBoundingClientRect();
    const aspect = r.width && r.height ? r.width / r.height : 1.5;
    const cols = Math.max(1, Math.ceil(Math.sqrt(objs.length * aspect)));
    const rows = Math.max(1, Math.ceil(objs.length / cols));
    grid = { cols, rows, h: (y1 - y0) / 100 };
    const cells = shuffle(Array.from({ length: cols * rows }, (_, k) => k));
    const out = objs.map((o, k) => {
      const c = cells[k];
      const cx = 11 + ((c % cols) + 0.5) * (78 / cols) + (Math.random() - 0.5) * (78 / cols) * 0.3;
      const span = y1 - y0;
      const cy = y0 + (Math.floor(c / cols) + 0.5) * (span / rows) + (Math.random() - 0.5) * (span / rows) * 0.3;
      const hop = h('span', { class: 'sk-hop' }, o.face);
      const node = h('button', {
        class: 'sk-obj',
        'data-tap': '',
        style: { left: `${cx}%`, top: `${cy}%`, '--s': o.scale || 1, '--d': `${2.2 + Math.random() * 2}s`, '--dl': `${-Math.random() * 3}s`, '--wx': `${Math.round(Math.random() * 12 - 6)}px` },
      }, h('span', { class: 'sk-bob' }, hop));
      const obj = { el: node, hop, data: o };
      // Tap it, or pick it up and carry it: either way it is "touched"
      // (it says its name; the asked one is found). It stays where dropped.
      makeDraggable(node, {
        area: el,
        onTap: () => (o.onTap || o.onTouch)?.(obj),
        onPick: () => o.onTouch?.(obj),
        onDrop: (pt) => (o.onDrop ? o.onDrop(pt, obj) : (sfx.drop(), true)),
      });
      el.append(node);
      return obj;
    });
    fit();
    return out;
  }

  const counter = h('div', { class: 'sk-counter' });
  el.append(counter);
  const setCount = (done, total) => { counter.textContent = '⭐'.repeat(done) + '☆'.repeat(Math.max(0, total - done)); };

  return { el, place, setCount, counter };
}
