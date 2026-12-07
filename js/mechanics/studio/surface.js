// The studio's drawing surface. Everything drawn is kept as a list of actions
// (strokes, shapes, stickers, clears) and replayed, so undo is cheap on an
// iPad mini and the picture stays sharp when the screen rotates. An action
// may carry onUndo() for things living outside the canvas, like the movable
// sticker elements of studio/stickers.js.
import { h } from '../../core/ui.js';

const PATHS = new Map();

/** A Path2D for a shape of js/data/basics.js (SVG in a 100×100 box). */
function shapePath(shape) {
  if (PATHS.has(shape.id)) return PATHS.get(shape.id);
  const s = shape.svg;
  const n = (re) => s.match(re).slice(1).map(Number);
  const p = new Path2D();
  if (s.startsWith('<circle')) {
    const [cx, cy, r] = n(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/);
    p.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (s.startsWith('<ellipse')) {
    const [cx, cy, rx, ry] = n(/cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/);
    p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  } else if (s.startsWith('<rect')) {
    const [x, y, w, hh] = n(/x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/);
    p.rect(x, y, w, hh);
  } else if (s.startsWith('<polygon')) {
    const pts = s.match(/points="([^"]+)"/)[1].trim().split(/\s+/).map((q) => q.split(',').map(Number));
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
  } else {
    p.addPath(new Path2D(s.match(/d="([^"]+)"/)[1]));
  }
  PATHS.set(shape.id, p);
  return p;
}

const segColor = (a, i) => (a.color === 'rainbow' ? `hsl(${(a.hue + i * 6) % 360} 90% 55%)` : a.color);

export function makeSurface() {
  const canvas = h('canvas', { 'data-tap': '' });
  const wrap = h('div', { class: 'studio-paper' }, canvas);
  const g = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const actions = [];

  function drawStroke(a, from = 1) {
    g.globalCompositeOperation = a.erase ? 'destination-out' : 'source-over';
    g.lineWidth = a.width;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const pts = a.pts;
    if (pts.length === 1) {
      g.fillStyle = segColor(a, 0);
      g.beginPath();
      g.arc(pts[0].x, pts[0].y, a.width / 2, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = Math.max(1, from); i < pts.length; i++) {
      g.strokeStyle = segColor(a, i);
      g.beginPath();
      g.moveTo(pts[i - 1].x, pts[i - 1].y);
      g.lineTo(pts[i].x, pts[i].y);
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }

  function draw(a) {
    if (a.type === 'stroke') drawStroke(a);
    else if (a.type === 'shape') {
      g.save();
      g.translate(a.x - a.size / 2, a.y - a.size / 2);
      g.scale(a.size / 100, a.size / 100);
      g.fillStyle = a.color === 'rainbow' ? `hsl(${a.hue} 90% 55%)` : a.color;
      g.fill(shapePath(a.shape));
      g.restore();
    } else if (a.type === 'sticker') {
      g.font = `${a.size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(a.e, a.x, a.y);
    }
  }

  function redraw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    let start = 0;
    actions.forEach((a, i) => { if (a.type === 'clear') start = i + 1; });
    actions.slice(start).forEach(draw);
  }

  function fit() {
    const r = wrap.getBoundingClientRect();
    const w = Math.round(r.width * dpr);
    const hh = Math.round(r.height * dpr);
    if (!w || !hh || (w === canvas.width && hh === canvas.height)) return;
    canvas.width = w;
    canvas.height = hh;
    redraw();
  }
  new ResizeObserver(fit).observe(wrap);

  return {
    wrap,
    canvas,
    fit,
    /** Pointer position in CSS pixels on the paper. */
    at(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    },
    /** Add an action and draw it. A stroke grows afterwards via extend(). */
    add(a) {
      actions.push(a);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (a.type === 'clear') redraw(); else draw(a);
      return a;
    },
    extend(a, p) {
      a.pts.push(p);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStroke(a, a.pts.length - 1);
    },
    undo() {
      if (!actions.length) return false;
      actions.pop().onUndo?.(); // e.g. a placed sticker element removes itself
      redraw();
      return true;
    },
    isEmpty: () => !actions.length || actions[actions.length - 1].type === 'clear',
  };
}
