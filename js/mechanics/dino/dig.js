// The sand that covers the dig site: a canvas the finger scratches away.
// cleared(el) says how much of an element's area is uncovered (0…1).
import { h } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const BRUSH = 36; // finger radius in CSS px

export function makeSand(site, { onScratch } = {}) {
  const canvas = h('canvas', { class: 'dino-sand', 'data-tap': '' });
  site.append(canvas);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const dpr = window.devicePixelRatio || 1;

  function paint() {
    const r = site.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const grad = g.createLinearGradient(0, 0, 0, r.height);
    grad.addColorStop(0, '#e6c78f');
    grad.addColorStop(1, '#c89f62');
    g.fillStyle = grad;
    g.fillRect(0, 0, r.width, r.height);
    for (let i = 0; i < 900; i++) { // grains
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,85,40' : '255,240,200'},${0.15 + Math.random() * 0.3})`;
      g.fillRect(Math.random() * r.width, Math.random() * r.height, 3, 3);
    }
    for (let i = 0; i < 14; i++) { // pebbles
      g.fillStyle = ['#a1887f', '#8d6e63', '#bcaaa4'][i % 3];
      g.beginPath();
      g.ellipse(Math.random() * r.width, Math.random() * r.height, 8 + Math.random() * 14, 6 + Math.random() * 9, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  paint();

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  function dig(a, b, width = BRUSH * 2) {
    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round';
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.globalCompositeOperation = 'source-over';
  }
  const pts = new Map();
  let lastSound = 0;
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    const p = at(e);
    pts.set(e.pointerId, p);
    dig(p, { x: p.x + 0.1, y: p.y });
  });
  canvas.addEventListener('pointermove', (e) => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    const p = at(e);
    dig(prev, p);
    pts.set(e.pointerId, p);
    if (Date.now() - lastSound > 180) { lastSound = Date.now(); sfx.tap(); }
    onScratch?.();
  });
  const up = (e) => { pts.delete(e.pointerId); onScratch?.(); };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  /** Fraction of el's box with no sand left on it. */
  function cleared(el) {
    const c = canvas.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = Math.max(0, (r.left - c.left) * dpr), y = Math.max(0, (r.top - c.top) * dpr);
    const w = Math.min(canvas.width - x, r.width * dpr), hh = Math.min(canvas.height - y, r.height * dpr);
    if (w <= 0 || hh <= 0) return 0;
    const data = g.getImageData(x, y, w, hh).data;
    let open = 0, n = 0;
    const step = Math.max(4, Math.round(6 * dpr));
    for (let yy = 0; yy < hh; yy += step) {
      for (let xx = 0; xx < w; xx += step) {
        n++;
        if (data[(Math.floor(yy) * Math.floor(w) + Math.floor(xx)) * 4 + 3] < 40) open++;
      }
    }
    return n ? open / n : 0;
  }

  /** Clear a little hole over el, so a bone peeks out as a clue. */
  function peek(el) {
    const c = canvas.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const p = { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
    dig(p, { x: p.x + 0.1, y: p.y }, 26);
  }

  return { canvas, cleared, peek, done: () => { canvas.style.transition = 'opacity .7s'; canvas.style.opacity = '0'; setTimeout(() => canvas.remove(), 750); } };
}
