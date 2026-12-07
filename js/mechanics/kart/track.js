// The kart track: a loop of road segments with curves, stars, puddles and
// turbo pads, drawn as a pseudo-3D road on one canvas (classic "road
// segments" projection: nearest segment at the bottom, the horizon at 40%).
export const SEG = 200; // segment length (world units)
export const ROAD = 2000; // road half-width (world units)
export const DRAW = 110; // segments drawn ahead
const CAM_H = 1000;
const DEPTH = 0.84;
export const PLAYER_Z = CAM_H * DEPTH; // the kart sits this far ahead of the camera

/** Build one lap: sections of straights and eased curves, with things on the road. */
export function buildTrack() {
  const segs = [];
  const add = (n, curve) => {
    for (let i = 0; i < n; i++) {
      const ease = curve ? Math.sin(Math.PI * (i / n)) : 0; // in, hold, out
      segs.push({ i: segs.length, curve: curve * ease, items: [] });
    }
  };
  [[40, 0], [50, 3], [25, 0], [55, -4], [30, 0], [45, 5], [30, 0], [50, -3], [30, 0], [45, 4], [30, 0]]
    .forEach(([n, c]) => add(n, c));
  const kinds = ['star', 'star', 'star', 'puddle', 'boost'];
  for (let i = 30; i < segs.length - 10; i += 9) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const off = [-0.55, 0, 0.55][Math.floor(Math.random() * 3)];
    segs[i].items.push({ kind, off, taken: false });
    if (kind === 'star' && Math.random() < 0.5) segs[i + 2].items.push({ kind: 'star', off, taken: false });
  }
  return { segs, length: segs.length * SEG };
}

const ITEM = { star: '⭐', puddle: '💧', boost: '⏩' };

function drawKart(g, x, y, size, kart) {
  const w = size;
  const hgt = size * 0.42;
  g.fillStyle = '#212121';
  [[-0.5, 0.2], [0.38, 0.2]].forEach(([dx]) => g.fillRect(x + dx * w, y - hgt * 0.55, w * 0.14, hgt * 0.6));
  g.fillStyle = kart.color;
  g.beginPath();
  g.roundRect(x - w * 0.4, y - hgt, w * 0.8, hgt * 0.8, hgt * 0.3);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.fillRect(x - w * 0.25, y - hgt * 0.62, w * 0.5, hgt * 0.14);
  g.font = `${Math.round(size * 0.55)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'bottom';
  g.fillText(kart.e, x, y - hgt * 0.75);
}

/**
 * Draw the road and everything on it.
 * st: { pos, x (player offset, road half-widths), karts: [{ z, x, e, color }], player: { e, color }, sky }
 */
export function render(g, w, h, track, st) {
  const N = track.segs.length;
  const H0 = h * 0.4;
  const RW = w * 0.225;
  // sky + hills
  const sky = g.createLinearGradient(0, 0, 0, H0);
  sky.addColorStop(0, '#4fc3f7');
  sky.addColorStop(1, '#e1f5fe');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, H0 + 2);
  g.font = `${Math.round(h * 0.12)}px "Apple Color Emoji", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'bottom';
  ['⛰️', '🌳', '⛰️', '🏰', '⛰️', '🌳'].forEach((e, i) => {
    const px = ((i * w) / 4 + st.sky * w * 0.5) % (w * 1.5);
    g.fillText(e, px < -w * 0.25 ? px + w * 1.5 : px - w * 0.25, H0 + 4);
  });
  g.font = `${Math.round(h * 0.08)}px "Apple Color Emoji", sans-serif`;
  g.fillText('☁️', (w * 0.2 + st.sky * w * 0.2) % w, h * 0.12);
  g.fillText('☁️', (w * 0.7 + st.sky * w * 0.2) % w, h * 0.2);

  const base = Math.floor(st.pos / SEG);
  const pct = (st.pos % SEG) / SEG;
  const camX = st.x * ROAD;
  let x = 0;
  let dx = -track.segs[base % N].curve * pct;
  let maxy = h;
  const proj = [];
  // Project a point z ahead of the camera, wx across: at the kart (z = PLAYER_Z)
  // the road's half-width is RW pixels and it touches the bottom edge.
  const P = (z, wx) => {
    const s = DEPTH / Math.max(z, 1);
    return { y: H0 + s * CAM_H * (h - H0), x: w / 2 + (s * (wx - camX) * RW * CAM_H) / ROAD, w: s * RW * CAM_H };
  };
  for (let n = 0; n < DRAW; n++) {
    const seg = track.segs[(base + n) % N];
    const z1 = n * SEG - pct * SEG + 1;
    const p1 = P(z1, x);
    const p2 = P(z1 + SEG, x + dx);
    x += dx;
    dx += seg.curve;
    proj[n] = { seg, p1 };
    if (z1 <= 1 || p2.y >= maxy) continue;
    const light = Math.floor(seg.i / 3) % 2 === 0;
    g.fillStyle = light ? '#8bc34a' : '#7cb342';
    g.fillRect(0, p2.y, w, p1.y - p2.y + 1);
    quad(g, p1, p2, 1.15, light ? '#f44336' : '#ffffff');
    quad(g, p1, p2, 1, light ? '#90a4ae' : '#8a9ca6');
    if (light) quad(g, p1, p2, 0.03, '#ffffff');
    if (seg.i < 3) quad(g, p1, p2, 1, seg.i % 2 ? '#212121' : '#fafafa'); // start line
    maxy = p2.y;
  }
  // far to near: things on the road, then the other karts
  for (let n = DRAW - 1; n > 0; n--) {
    const { seg, p1 } = proj[n];
    if (p1.y > h || p1.y < H0) continue;
    for (const it of seg.items) {
      if (it.taken) continue;
      const size = p1.w * (it.kind === 'puddle' ? 0.5 : 0.36);
      g.font = `${Math.round(size)}px "Apple Color Emoji", sans-serif`;
      g.fillText(ITEM[it.kind], p1.x + p1.w * it.off, p1.y);
    }
  }
  const sorted = [...st.karts].sort((a, b) => b.z - a.z);
  for (const k of sorted) {
    const ahead = (k.z - st.pos + track.length * 2) % track.length;
    const n = Math.floor(ahead / SEG);
    if (n <= 0 || n >= DRAW - 1 || !proj[n]) continue;
    const p = proj[n].p1;
    drawKart(g, p.x + p.w * k.x, p.y, p.w * 0.7, k);
  }
  drawKart(g, w / 2, h - 6, RW * 0.95, st.player);
}

function quad(g, p1, p2, f, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(p1.x - p1.w * f, p1.y);
  g.lineTo(p1.x + p1.w * f, p1.y);
  g.lineTo(p2.x + p2.w * f, p2.y);
  g.lineTo(p2.x - p2.w * f, p2.y);
  g.closePath();
  g.fill();
}
