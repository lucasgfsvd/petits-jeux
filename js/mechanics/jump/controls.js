// Controls for small fingers. Big world: hold ◀ / ▶ to walk, the big round
// button (or a tap anywhere on the picture) to jump. Small world: the fox
// runs by itself and any tap jumps. These are hold-buttons, not drags, so
// they keep their own pointer handling (like the kart's steering).
import { h } from '../../core/ui.js';

export function makeControls(wrap, canvas, auto) {
  const inp = { left: 0, right: 0, jump: false, auto };
  const offs = [];
  const on = (el, type, fn) => { el.addEventListener(type, fn); offs.push(() => el.removeEventListener(type, fn)); };
  const els = [];

  const hold = (cls, label, key) => {
    const b = h('button', { class: `jr-btn ${cls}`, 'aria-label': key }, label);
    const set = (val) => (e) => {
      e.preventDefault();
      if (key === 'jump') { if (val) inp.jump = true; } else inp[key] = val;
      b.classList.toggle('on', !!val);
    };
    on(b, 'pointerdown', (e) => { b.setPointerCapture?.(e.pointerId); set(1)(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) on(b, ev, set(0));
    els.push(b);
  };
  if (!auto) {
    hold('left', '◀', 'left');
    hold('right', '▶', 'right');
  }
  hold('jump', '⤒', 'jump');
  wrap.append(...els);
  on(canvas, 'pointerdown', (e) => { e.preventDefault(); inp.jump = true; });

  // a keyboard, for grown-ups testing on a computer
  const keys = { ArrowLeft: 'left', ArrowRight: 'right' };
  const kd = (e) => {
    if (keys[e.key]) inp[keys[e.key]] = 1;
    if ((e.key === ' ' || e.key === 'ArrowUp') && !e.repeat) inp.jump = true;
  };
  const ku = (e) => { if (keys[e.key]) inp[keys[e.key]] = 0; };
  on(window, 'keydown', kd);
  on(window, 'keyup', ku);

  return { inp, destroy() { offs.forEach((f) => f()); els.forEach((b) => b.remove()); } };
}
