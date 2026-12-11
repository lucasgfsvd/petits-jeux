// How the dish looks between steps: the ball of dough, the pizza base (sauce
// and toppings), the stack of pancakes, the salad bowl, the baking tray, the
// loaf — before and after the oven. It is drawn again from the recipe's state
// (rc.dish) at each step, so every step starts from what the last one made.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { word } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { rw } from '../../data/recipes.js';
import { vessel } from './vessels.js';

useStyle('recipe-looks', `
.rc-dough { width: 30vmin; height: 22vmin; border-radius: 48% 52% 45% 55% / 55% 50% 50% 45%; position: relative;
  background: radial-gradient(circle at 35% 30%, #fff8e7, #f3dcae 60%, #e6c58c); box-shadow: 0 8px 0 rgba(0,0,0,.12);
  transition: border-radius .3s, width .4s, height .4s, scale .15s; }
.rc-dough.lumpy { border-radius: 38% 62% 30% 70% / 60% 35% 65% 40%; }
.rc-dough.squash { scale: 1.18 .78; }
.rc-dough.baked { background: radial-gradient(circle at 35% 30%, #f6c66b, #d18a3a 60%, #a8642a); }
.rc-base { width: 44vmin; aspect-ratio: 1; border-radius: 50%; position: relative;
  background: radial-gradient(#f6e2b8 0 80%, #e6c58c 81%); box-shadow: 0 8px 0 rgba(0,0,0,.12); }
.rc-base.baked { background: radial-gradient(#f6d28c 0 80%, #c9803c 81%); }
.rc-sauce { position: absolute; inset: 9%; border-radius: 50%; background: #e53935; opacity: 0; transition: opacity .2s; }
.rc-base.baked .rc-sauce { background: radial-gradient(#ffe082 0 30%, #ef6c00 70%, #d84315); }
.rc-stack { width: 40vmin; height: 26vmin; position: relative; }
.rc-stack i { position: absolute; left: 6%; right: 6%; height: 7vmin; border-radius: 50%; background: radial-gradient(#f9d98a, #d9973f);
  box-shadow: 0 3px 0 #b97a30; }
.rc-tray { width: 52vmin; height: 30vmin; border-radius: 14px; position: relative; background: linear-gradient(#cfd8dc, #90a4ae);
  border: 6px solid #78909c; box-shadow: var(--shadow); }
.rc-top { position: absolute; transform: translate(-50%, -50%); font-size: 7vmin; line-height: 1; pointer-events: none; }
.rc-top.land { animation: rc-land .35s ease-out; }
@keyframes rc-land { from { transform: translate(-50%, -160%) scale(1.4); opacity: .4; } }
.rc-loaf { font-size: 30vmin; line-height: 1; }
`);

/** The dough; lumpy until kneaded. */
export function dough(lumpy = false) {
  return speakable(h('div', { class: `rc-dough${lumpy ? ' lumpy' : ''}` }), word(rw.dough));
}

/** A topping drawn on the surface at (x, y)% — the surface speaks for itself, so the piece does not. */
export function placeTop(surface, t, land = false) {
  const el = h('span', { class: `rc-top${land ? ' land' : ''}`, style: { left: `${t.x}%`, top: `${t.y}%` } }, t.e);
  surface.append(el);
  return el;
}

/**
 * The dish to put things on (or into the oven): { el, surface }. on: 'pizza',
 * 'pancakes', 'salad', 'tray', 'loaf'. Toppings already placed are drawn on it.
 */
export function dishLook(on, dish, { baked = false } = {}) {
  let el;
  let surface;
  if (on === 'pizza') {
    const sauce = h('div', { class: 'rc-sauce', style: { opacity: String(dish.sauce || 0) } });
    el = surface = h('div', { class: `rc-base${baked ? ' baked' : ''}` }, sauce);
    el.sauce = sauce;
  } else if (on === 'pancakes') {
    const n = Math.max(2, dish.pancakes || 2);
    el = h('div', { class: 'rc-stack' }, ...Array.from({ length: n }, (_, i) => h('i', { style: { bottom: `${i * 4}vmin` } })));
    surface = el;
  } else if (on === 'salad') {
    const v = vessel('bowl', { level: 0.5, mix: '#c5e1a5', bits: dish.bits || [] });
    el = surface = v.el;
  } else if (on === 'tray') {
    el = surface = h('div', { class: 'rc-tray' });
  } else {
    el = surface = baked ? h('div', { class: 'rc-loaf' }, '🍞') : dough();
    if (baked) speakable(el, word(rw.bread));
  }
  if (on !== 'salad' && on !== 'loaf') speakable(el, word(rw.dough));
  for (const t of dish.toppings || []) placeTop(surface, { ...t, e: baked && t.baked ? t.baked : t.e });
  return { el, surface };
}

/** Where the next topping lands: spread over the surface, never twice on the same spot. */
export function topSpot(on, k) {
  const ring = [[50, 50], [30, 35], [70, 35], [30, 65], [70, 65], [50, 25], [50, 75], [22, 50], [78, 50], [40, 50], [60, 50]];
  const tray = [[18, 30], [50, 30], [82, 30], [18, 72], [50, 72], [82, 72], [34, 50], [66, 50]];
  const [x, y] = (on === 'tray' ? tray : ring)[k % (on === 'tray' ? tray.length : ring.length)];
  if (on === 'pancakes') return { x, y: 10 + y * 0.25 };
  if (on === 'salad') return { x, y: 15 + y * 0.4 };
  return { x: x + (Math.random() * 6 - 3), y: y + (Math.random() * 6 - 3) };
}
