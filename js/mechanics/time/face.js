// A big clock face whose hands a finger can turn. Time is kept as minutes
// since midnight (0–1439), so the day goes round through morning and night.
// makeFace({ snap, hourOnly, onTurn(t, hourChanged), onRelease(t) })
//   snap: minute step for the minute hand (5, or 30 for the simple clock)
//   hourOnly: only the short hand can be dragged (the 3-year-old's clock)
import { h } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';

useStyle('time-face', `
.tf { position: relative; width: min(64vmin, 520px); aspect-ratio: 1; touch-action: none; }
.tf svg { width: 100%; height: 100%; display: block; overflow: visible; }
.tf .hand { transition: transform .12s ease-out; }
.tf.dragging .hand { transition: none; }
`);

const NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

/** Angle of a point around the centre, 0 = 12 o'clock, clockwise, in degrees. */
function angleOf(e, r) {
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
}

const wrap = (t) => ((t % 1440) + 1440) % 1440;

export function makeFace({ snap = 5, hourOnly = false, onTurn, onRelease } = {}) {
  const svg = svgEl('svg', { viewBox: '0 0 200 200' });
  svg.append(svgEl('circle', { cx: 100, cy: 100, r: 94, fill: '#fffde7', stroke: '#ff8f00', 'stroke-width': 8 }));
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const a = (i * 6 - 90) * Math.PI / 180;
    const r1 = big ? 78 : 83;
    svg.append(svgEl('line', {
      x1: 100 + Math.cos(a) * r1, y1: 100 + Math.sin(a) * r1, x2: 100 + Math.cos(a) * 88, y2: 100 + Math.sin(a) * 88,
      stroke: big ? '#5d4037' : '#bcaaa4', 'stroke-width': big ? 3 : 1.5,
    }));
  }
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 - 90) * Math.PI / 180;
    const t = svgEl('text', { x: 100 + Math.cos(a) * 64, y: 100 + Math.sin(a) * 64 + 7, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: '#3e2723' });
    t.textContent = n;
    svg.append(t);
  }
  // Each hand is a group rotated around the centre.
  const hand = (len, width, color) => {
    const g = svgEl('g', { class: 'hand' });
    g.style.transformOrigin = '100px 100px';
    g.append(svgEl('line', { x1: 100, y1: 112, x2: 100, y2: 100 - len, stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' }));
    g.append(svgEl('circle', { cx: 100, cy: 100 - len, r: width * 0.9, fill: color }));
    return g;
  };
  const minute = hand(76, 6, '#e53935');
  const hour = hand(48, 10, '#3e2723');
  svg.append(minute, hour, svgEl('circle', { cx: 100, cy: 100, r: 8, fill: '#3e2723' }));
  const el = h('div', { class: 'tf', 'data-tap': '' });
  el.append(svg);

  let t = 8 * 60;
  // Hands turn by the shortest way (cont never wraps), so passing 12 never spins them backwards.
  let cont = t;
  let shown = t;
  const draw = () => {
    cont += ((t - shown + 720 + 1440) % 1440) - 720;
    shown = t;
    minute.style.transform = `rotate(${cont * 6}deg)`;
    hour.style.transform = `rotate(${cont / 2}deg)`;
  };
  draw();

  // Move to the candidate time closest to the current one, so a hand going past
  // 12 carries on into the next (or previous) hour and through noon/midnight.
  const closest = (candidates) => candidates.reduce((best, c) => {
    const d = Math.abs(((c - t + 720 + 1440) % 1440) - 720);
    return d < best.d ? { c, d } : best;
  }, { c: t, d: Infinity }).c;

  function moveMinute(angle) {
    const m = (Math.round(angle / 6 / snap) * snap) % 60;
    const base = t - (t % 60);
    t = wrap(closest([base - 60 + m, base + m, base + 60 + m].map(wrap)));
  }
  function moveHour(angle) {
    const m = t % 60;
    const hh = Math.round((angle - m / 2) / 30 + 12) % 12;
    t = wrap(closest([hh * 60 + m, (hh + 12) * 60 + m]));
  }

  // Touch anywhere: near the edge moves the long (minute) hand, near the middle
  // the short (hour) hand, so overlapping hands are never a problem.
  let drag = null;
  const move = (e) => {
    const before = t;
    (drag.which === 'minute' ? moveMinute : moveHour)(angleOf(e, drag.rect));
    if (t === before) return;
    draw();
    const hr = Math.floor(t / 60);
    onTurn?.(t, hr !== drag.hour);
    drag.hour = hr;
  };
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    // The centre is measured once, so nothing moving on the page can shift the hands.
    const rect = el.getBoundingClientRect();
    const r = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2)) / (rect.width / 2);
    if (r > 1.05) return;
    drag = { which: hourOnly || r < 0.55 ? 'hour' : 'minute', id: e.pointerId, hour: Math.floor(t / 60), rect };
    el.classList.add('dragging');
    move(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.id) move(e);
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    el.classList.remove('dragging');
    onRelease?.(t);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  return {
    el,
    get: () => t,
    set(v) { t = wrap(v); draw(); },
  };
}
