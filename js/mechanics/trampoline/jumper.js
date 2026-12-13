// The bouncing fox of the trampoline game (the app's own fox, js/fox/art.js).
// It always bounces on the trampoline it stands on; jumpTo(t) sends it in an
// arc to another one (asked while in the air, the leap starts at the next
// landing), flip() turns a somersault. step(dt, at) moves it; at(t) → the
// mat's spot now (trampolines may sway). onLand(t) is called at each landing.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { foxArt } from '../../fox/art.js';

useStyle('trampoline-jumper', `
.tp-fox { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); pointer-events: none; z-index: 3; }
.tp-fox svg { width: 100%; height: 100%; display: block; transform-origin: 50% 60%; }
`);

const BOUNCE_S = 0.9; // one bounce in place
const LEAP_S = 0.8; // one leap to another trampoline

export function makeJumper(field, start, { size, onLand }) {
  const el = h('div', { class: 'tp-fox', style: { '--s': `${size}px` } });
  el.innerHTML = foxArt();
  const art = el.firstElementChild;
  field.append(el);

  const me = { el, on: start, x: 0, y: 0, size, next: null, leap: null, t: 0, spin: 0, spinning: 0 };

  me.jumpTo = (t) => {
    if (me.leap && me.leap.to === t) return;
    me.next = t === me.on && !me.leap ? null : t;
  };
  me.flip = () => { if (!me.spinning) me.spinning = 1; };
  me.busy = () => !!(me.leap || me.next);

  me.step = (dt, at) => {
    me.t += dt;
    if (me.spinning) {
      me.spin += dt * 720;
      if (me.spin >= 360) { me.spin = 0; me.spinning = 0; }
    }
    if (me.leap) {
      const L = me.leap;
      const k = Math.min(1, me.t / LEAP_S);
      const a = L.from;
      const b = at(L.to);
      const top = Math.min(a.y, b.y) - size * 1.6;
      // a parabola through a, the top, and b
      const u = 1 - k;
      me.x = a.x + (b.x - a.x) * k;
      me.y = u * u * a.y + 2 * u * k * top + k * k * b.y;
      if (k >= 1) {
        me.on = L.to;
        me.leap = null;
        me.t = 0;
        onLand(me.on);
      }
      return;
    }
    const p = at(me.on);
    const k = me.t / BOUNCE_S;
    if (k >= 1) {
      me.t = 0;
      onLand(me.on);
      if (me.next) {
        me.leap = { from: { x: p.x, y: p.y }, to: me.next };
        me.next = null;
        return;
      }
    }
    // in place: up and down, highest in the middle
    me.x = p.x;
    me.y = p.y - Math.sin(Math.PI * Math.min(1, k)) * size * 0.9;
  };

  me.draw = () => {
    // a short squash just after landing
    const near = !me.leap && (me.t < 0.08 || me.t > BOUNCE_S - 0.04);
    el.style.transform = `translate(${me.x - size / 2}px, ${me.y - size * 0.95}px)`;
    art.style.transform = `rotate(${me.spin}deg) scale(${near ? 1.12 : 1}, ${near ? 0.86 : 1})`;
  };

  return me;
}
