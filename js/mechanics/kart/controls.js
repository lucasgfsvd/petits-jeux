// Steering for small fingers: hold anywhere on the left half to turn left,
// on the right half to turn right (several fingers: the last one wins; two
// sides at once cancel out). Two big arrow pads show which side is held.
// Pointer code lives here and only here (the kart's documented exception).
import { h } from '../../core/ui.js';

export function steering(surface, wrap, onPress) {
  const pads = { '-1': h('div', { class: 'kart-pad left' }, '⬅️'), 1: h('div', { class: 'kart-pad right' }, '➡️') };
  wrap.append(pads[-1], pads[1]);
  const held = new Map(); // pointerId → -1 | 1
  let value = 0;
  const update = () => {
    const sides = new Set(held.values());
    const v = sides.size === 1 ? [...sides][0] : 0;
    if (v === value) return;
    value = v;
    pads[-1].classList.toggle('on', v === -1);
    pads[1].classList.toggle('on', v === 1);
    if (v) onPress(v);
  };
  const sideOf = (e) => {
    const r = surface.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? -1 : 1;
  };
  const down = (e) => {
    e.preventDefault();
    surface.setPointerCapture?.(e.pointerId);
    held.set(e.pointerId, sideOf(e));
    update();
  };
  const move = (e) => {
    if (!held.has(e.pointerId)) return;
    held.set(e.pointerId, sideOf(e));
    update();
  };
  const up = (e) => { held.delete(e.pointerId); update(); };
  surface.addEventListener('pointerdown', down);
  surface.addEventListener('pointermove', move);
  surface.addEventListener('pointerup', up);
  surface.addEventListener('pointercancel', up);
  surface.addEventListener('lostpointercapture', up);
  return {
    get value() { return value; },
    clear() { held.clear(); update(); },
  };
}
