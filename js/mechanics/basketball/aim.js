// Basketball aiming: how a finger gesture becomes a throw, and the dotted
// path shown while aiming (gold when the shot is going in).
// Both gestures throw UP: push the ball toward the hoop, or pull it back
// like a slingshot. The longer the gesture, the stronger the throw.
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('bb-aim', `
.bb-aim { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
.bb-aim i { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; background: #fff; opacity: .85;
  box-shadow: 0 0 0 3px rgba(0,0,0,.15); }
.bb-aim.good i { background: #ffd54f; box-shadow: 0 0 10px #ffb300; }
`);

export const G = 2.4; // gravity, in court heights per s²
const K = 6.5; // throw speed per court height of gesture, 1/s
const MAX = 0.38; // longest gesture that counts, in court heights

/** The launch velocity (court heights/s, y down) for a gesture of (dx, dy) px. */
export function launch(dx, dy, H) {
  let x = dx / H;
  let y = dy / H;
  if (y > 0) { x = -x; y = -y; } // pulled back: slingshot
  const len = Math.hypot(x, y);
  if (len < 0.04) return null; // too small: a tap
  const k = Math.min(len, MAX) / len;
  return { vx: x * k * K, vy: y * k * K };
}

/** The dotted path layer; show(points, good) draws it, hide() clears it. */
export function aimLayer(court, dots = 16) {
  const el = h('div', { class: 'bb-aim' }, ...Array.from({ length: dots }, () => h('i')));
  court.append(el);
  return {
    show(points, good) {
      el.classList.toggle('good', good);
      [...el.children].forEach((d, i) => {
        const p = points[i];
        d.style.display = p ? '' : 'none';
        if (p) { d.style.left = `${p.x}px`; d.style.top = `${p.y}px`; }
      });
    },
    hide() { el.classList.remove('good'); [...el.children].forEach((d) => { d.style.display = 'none'; }); },
  };
}

/**
 * Where a throw goes (no collisions), in px: n points every `step` seconds,
 * and whether it drops through a hoop's opening on the way down.
 */
export function preview(x0, y0, v, H, hoops, W, n = 16, step = 0.055) {
  const pts = [];
  let good = false;
  let px = x0;
  let py = y0;
  let apex = y0;
  for (let i = 1; i <= 40; i++) {
    const t = i * step;
    const x = x0 + v.vx * H * t;
    const y = y0 + (v.vy * t + 0.5 * G * t * t) * H;
    apex = Math.min(apex, y);
    if (i <= n) pts.push({ x, y });
    for (const hp of hoops) {
      const ry = hp.rimY * H;
      const half = rimHalf(hp) * W;
      // gold only when it comes down through the opening from clearly above the rim
      if (py < ry && y >= ry && Math.abs(x - hp.x * W) < half * 0.7 && apex < ry - 0.04 * H) good = true;
    }
    px = x;
    py = y;
    if (y > H) break;
  }
  return { pts, good, last: { x: px, y: py } };
}

/** Half the rim's opening, as a fraction of the court width (see court.js). */
export const rimHalf = (hoop) => hoop.w * 0.22;

/**
 * Aim help: if a throw is roughly right, bend it so it drops in. `win` is how
 * far off (fraction of the court width) still counts; `lift` (court heights)
 * is how much too weak a throw may be and still get a boost. Returns v as-is
 * when no hoop is close enough. Same input, same output, so the dots show it.
 */
export function assist(v, x0, y0, hoops, W, H, win, lift) {
  let best = null;
  for (const hp of hoops) {
    const ry = hp.rimY * H;
    let vy = v.vy;
    const need = Math.sqrt(2 * G * Math.max(0, (y0 - ry) / H + 0.08)); // clear the rim a bit
    if (-vy < need) {
      if (need + vy > Math.sqrt(2 * G * lift) || vy >= 0) continue; // far too weak
      vy = -need;
    }
    // when it comes back down through the rim's height (seconds)
    const a = 0.5 * G;
    const disc = vy * vy - 4 * a * ((y0 - ry) / H);
    if (disc < 0) continue;
    const t = (-vy + Math.sqrt(disc)) / (2 * a);
    const cross = x0 + v.vx * H * t;
    const off = Math.abs(cross - hp.x * W);
    if (off < win * W && (!best || off < best.off)) best = { off, v: { vx: (hp.x * W - x0) / (H * t), vy } };
  }
  return best ? best.v : v;
}
