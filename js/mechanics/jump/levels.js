// Builds one level from short hand-made pieces (gap, surprise boxes, moving
// platform, lift, spring, friendly creature…) picked at random, so no two
// walks are the same. Units are tiles, y points up, y = 0 is the bottom.
// Options (per difficulty level): len, gap (widest hole), foes (max creatures).
import { shuffle } from '../../core/ui.js';

const WEIGHTS = { flat: 1, gap: 2, step: 1.2, boxes: 2.5, mover: 1.6, lift: 1.2, spring: 1.4, foe: 2, stairs: 1 };

export function buildLevel(theme, o, rnd = Math.random) {
  const cap = o.len + 40;
  const L = {
    theme, ground: new Uint8Array(cap), blocks: [], plats: [], springs: [], stars: [], foes: [], pops: [],
    items: shuffle([...theme.pool]), goalX: 0, len: 0, twinkles: [],
  };
  let h = 2;
  const fill = (a, b, v) => { for (let i = a; i < b; i++) L.ground[i] = v; };
  const star = (x, y) => L.stars.push({ x, y, got: false });
  const arc = (x0, w, y0, n) => {
    for (let i = 0; i < n; i++) star(x0 + ((i + 0.5) * w) / n, y0 + Math.sin((Math.PI * (i + 0.5)) / n) * 1.4);
  };
  const box = (x, y, gift) => L.blocks.push({ x, y, w: 1, h: 1, item: gift ? L.items[L.blocks.filter((b) => b.item).length % L.items.length] : null, used: false, bump: 0 });

  const PIECES = {
    flat(x) { fill(x, x + 5, h); arc(x, 5, h + 1.3, 3); return x + 5; },
    gap(x) {
      const g = 2 + Math.floor(rnd() * Math.max(1, o.gap - 1));
      fill(x, x + 2, h); fill(x + 2, x + 2 + g, 0); fill(x + 2 + g, x + 4 + g, h);
      arc(x + 1.5, g + 1, h + 1.8, 3);
      return x + 4 + g;
    },
    step(x) {
      const nh = h === 2 ? 3 : 2;
      fill(x, x + 2, h); fill(x + 2, x + 6, nh);
      h = nh; star(x + 3.5, h + 1.4); star(x + 4.5, h + 1.4);
      return x + 6;
    },
    boxes(x) {
      fill(x, x + 6, h);
      const n = rnd() < 0.5 ? 1 : 3;
      for (let i = 0; i < n; i++) box(x + 2 + i - (n > 1 ? 1 : 0), h + 3, n === 1 || i === 1);
      star(x + 2.5, h + 5); if (n > 1) { star(x + 1.5, h + 5); star(x + 3.5, h + 5); }
      return x + 6;
    },
    mover(x) {
      const g = 4 + Math.floor(rnd() * 2) + (o.gap > 2 ? 1 : 0);
      fill(x, x + 2, h); fill(x + 2, x + 2 + g, 0); fill(x + 2 + g, x + 4 + g, h);
      L.plats.push({ x: x + 2, y: h, w: 2, ax: x + 2, ay: h, axis: 'x', range: g - 2, speed: 0.8, phase: rnd() * 6, dx: 0, dy: 0 });
      arc(x + 2.5, g - 1, h + 1.6, 3);
      return x + 4 + g;
    },
    lift(x) {
      fill(x, x + 8, h);
      L.plats.push({ x: x + 1, y: h + 1, w: 2, ax: x + 1, ay: h + 1, axis: 'y', range: 3.4, speed: 0.9, phase: 0, dx: 0, dy: 0 });
      L.plats.push({ x: x + 4, y: h + 5, w: 3, ax: x + 4, ay: h + 5, axis: null });
      for (let i = 0; i < 3; i++) star(x + 4.5 + i, h + 6);
      return x + 8;
    },
    spring(x) {
      fill(x, x + 6, h);
      L.springs.push({ x: x + 2, y: h, squash: 0 });
      for (let i = 0; i < 4; i++) star(x + 2.5, h + 2.5 + i * 1.2);
      return x + 6;
    },
    foe(x) {
      if (L.foes.length >= o.foes) return PIECES.flat(x);
      fill(x, x + 9, h);
      L.foes.push({ x: x + 6, y: h, w: 0.9, h: 0.8, min: x + 1, max: x + 8, dir: -1, state: 'walk', vx: 0, vy: 0, t: 0 });
      arc(x + 1, 7, h + 2.2, 4);
      return x + 9;
    },
    stairs(x) {
      fill(x, x + 8, h);
      L.plats.push({ x: x + 1, y: h + 2, w: 2, ax: x + 1, ay: h + 2, axis: null });
      L.plats.push({ x: x + 4, y: h + 4, w: 3, ax: x + 4, ay: h + 4, axis: null });
      star(x + 2, h + 3); for (let i = 0; i < 3; i++) star(x + 4.5 + i, h + 5);
      return x + 8;
    },
  };

  const names = Object.keys(WEIGHTS);
  const pick = (prev, sinceBox) => {
    if (sinceBox >= 2) return 'boxes';
    const ok = names.filter((n) => n !== prev);
    let r = rnd() * ok.reduce((s, n) => s + WEIGHTS[n], 0);
    for (const n of ok) { r -= WEIGHTS[n]; if (r <= 0) return n; }
    return ok[0];
  };

  fill(0, 8, h);
  let x = 8;
  let prev = 'boxes';
  let sinceBox = 0;
  x = PIECES.boxes(x); // a surprise box early, so the first walk shows what they do
  while (x < o.len - 10) {
    prev = pick(prev, sinceBox);
    sinceBox = prev === 'boxes' ? 0 : sinceBox + 1;
    x = PIECES[prev](x);
  }
  if (h !== 2) { fill(x, x + 2, h); x += 2; h = 2; }
  fill(x, cap, 2);
  L.goalX = x + 5;
  L.len = L.goalX + 7;
  for (let i = 0; i < 40; i++) L.twinkles.push({ x: rnd(), y: rnd() * 0.5, r: 1 + rnd() * 2 });
  return L;
}
