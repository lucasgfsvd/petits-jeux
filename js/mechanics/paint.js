// Toy: finger painting. Colour dots say their name; 🗑️ clears the page.
import { h } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { useStyle } from '../core/style.js';
import { label } from '../core/i18n.js';
import { colors } from '../data/basics.js';
import { phrase } from '../data/phrases.js';

useStyle('paint', `
.paint-wrap { position: relative; flex: 1; align-self: stretch; background: #fff; border-radius: 28px; box-shadow: var(--shadow); overflow: hidden; }
.paint-wrap canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.paint-pal { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.paint-dot { width: 66px; height: 66px; border-radius: 50%; box-shadow: var(--shadow); }
.paint-dot.on { outline: 6px solid #3e2723; outline-offset: 3px; }
.paint-clear { font-size: 42px; width: 66px; height: 66px; border-radius: 50%; background: #fff; box-shadow: var(--shadow); }
`);

const INKS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown']
  .map((id) => colors.find((c) => c.id === id));

export function round(ctx) {
  const canvas = h('canvas', { 'data-tap': '' });
  const wrap = h('div', { class: 'paint-wrap' }, canvas);
  let ink = INKS[0];
  const dots = INKS.map((c) => {
    const d = h('button', { class: `paint-dot${c === ink ? ' on' : ''}`, style: { background: c.hex } });
    d.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      ink = c;
      dots.forEach((x) => x.classList.toggle('on', x === d));
      sfx.tap();
      ctx.say(label(c));
    });
    return d;
  });
  const g = canvas.getContext('2d');
  const clear = h('button', { class: 'paint-clear', 'aria-label': 'clear' }, '🗑️');
  clear.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.pop();
    g.clearRect(0, 0, canvas.width, canvas.height);
  });
  ctx.stage.append(wrap, h('div', { class: 'paint-pal' }, ...dots, clear));

  const dpr = window.devicePixelRatio || 1;
  function fit() {
    const r = wrap.getBoundingClientRect();
    const w = Math.round(r.width * dpr);
    const hgt = Math.round(r.height * dpr);
    if (!w || !hgt || (w === canvas.width && hgt === canvas.height)) return;
    const old = document.createElement('canvas');
    old.width = canvas.width;
    old.height = canvas.height;
    if (canvas.width) old.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = w;
    canvas.height = hgt;
    g.drawImage(old, 0, 0);
  }
  fit();
  new ResizeObserver(fit).observe(wrap);

  const pts = new Map();
  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr };
  };
  function line(a, b, color) {
    g.strokeStyle = color;
    g.lineWidth = 20 * dpr;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    const p = at(e);
    pts.set(e.pointerId, { p, color: ink.hex });
    line(p, { x: p.x + 0.1, y: p.y }, ink.hex);
  });
  canvas.addEventListener('pointermove', (e) => {
    const s = pts.get(e.pointerId);
    if (!s) return;
    const p = at(e);
    line(s.p, p, s.color);
    s.p = p;
  });
  const up = (e) => pts.delete(e.pointerId);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  ctx.ask(() => phrase('paint'));
  return new Promise(() => {});
}
