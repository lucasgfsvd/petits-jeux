// How each brush paints a stroke: the plain brush, glitter (sparkly dots
// around the line) and neon (a glowing line with a white core). Any brush
// can use the rainbow ink. Glitter dots come from a seeded random, so a
// stroke looks the same each time the page is redrawn (undo, rotation).

/** Colour of segment i of stroke a (the rainbow ink shifts along the line). */
export const segColor = (a, i) => (a.color === 'rainbow' ? `hsl(${(a.hue + i * 6) % 360} 90% 55%)` : a.color);

function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const SPARKS = ['#ffffff', '#fff59d', '#ffd54f'];

function line(g, p, q, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(p.x, p.y);
  g.lineTo(q.x, q.y);
  g.stroke();
}

function dot(g, p, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(p.x, p.y, r, 0, Math.PI * 2);
  g.fill();
}

function glitter(g, a, i, p, q) {
  g.globalAlpha = 0.45;
  line(g, p, q, segColor(a, i), a.width * 0.7);
  g.globalAlpha = 1;
  const rand = rng(a.hue * 7919 + i * 104729);
  const n = 3 + Math.round(a.width / 5);
  for (let k = 0; k < n; k++) {
    const t = rand();
    const ang = rand() * Math.PI * 2;
    const dist = rand() * a.width * 0.75;
    const c = { x: p.x + (q.x - p.x) * t + Math.cos(ang) * dist, y: p.y + (q.y - p.y) * t + Math.sin(ang) * dist };
    const sparkle = rand() < 0.3;
    dot(g, c, 1 + rand() * Math.max(1.5, a.width / 9), sparkle ? SPARKS[k % 3] : segColor(a, i + k));
  }
}

function neon(g, a, i, p, q) {
  const c = segColor(a, i);
  g.shadowColor = c;
  g.shadowBlur = Math.max(8, a.width * 0.9);
  line(g, p, q, c, a.width * 0.8);
  g.shadowBlur = 0;
  line(g, p, q, 'rgba(255,255,255,.85)', Math.max(2, a.width * 0.28));
}

/** Draw stroke a from point index `from` on (1 = the whole stroke). */
export function drawStroke(g, a, from = 1) {
  g.save();
  g.globalCompositeOperation = a.erase ? 'destination-out' : 'source-over';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const pts = a.pts;
  const kind = a.erase ? 'plain' : a.brush || 'plain';
  if (pts.length === 1 && from <= 1) {
    const p = pts[0];
    if (kind === 'plain') dot(g, p, a.width / 2, segColor(a, 0));
    else (kind === 'glitter' ? glitter : neon)(g, a, 0, p, { x: p.x + 0.1, y: p.y });
  }
  for (let i = Math.max(1, from); i < pts.length; i++) {
    if (kind === 'glitter') glitter(g, a, i, pts[i - 1], pts[i]);
    else if (kind === 'neon') neon(g, a, i, pts[i - 1], pts[i]);
    else line(g, pts[i - 1], pts[i], segColor(a, i), a.width);
  }
  g.restore();
}

/** A small picture of a brush (for the brush drawer and the brush button). */
export function brushPreview(kind, color, w = 120, hgt = 56) {
  const c = document.createElement('canvas');
  const dpr = window.devicePixelRatio || 1;
  c.width = w * dpr;
  c.height = hgt * dpr;
  c.style.width = `${w}px`;
  c.style.height = `${hgt}px`;
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  const pts = [];
  for (let x = 14; x <= w - 14; x += 4) pts.push({ x, y: hgt / 2 + Math.sin((x / w) * Math.PI * 2) * hgt * 0.22 });
  drawStroke(g, { pts, width: Math.min(16, hgt / 3), color, hue: 200, brush: kind });
  return c;
}
