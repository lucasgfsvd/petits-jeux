// Draws the scenery: the backdrop (draw-sky.js), ground with its little
// decorations (draw-deco.js), platforms, springs, surprise boxes and the
// balloon arch at the end. Plain shapes, few calls: runs every frame on an
// iPad mini. view = { W, H, T, cam } (cam in tiles).
import { drawSky } from './draw-sky.js';
import { drawDeco } from './draw-deco.js';

const sx = (v, x) => (x - v.cam) * v.T;
const sy = (v, y) => v.H - y * v.T;

export function drawWorld(g, v, L, t) {
  const th = L.theme;
  drawSky(g, v, L, t);
  ground(g, v, L, t);
  for (const p of L.plats) plat(g, v, p, th);
  for (const s of L.springs) spring(g, v, s);
  for (const b of L.blocks) box(g, v, b, t);
  arch(g, v, L, t);
}

function ground(g, v, L, t) {
  const T = v.T;
  const x0 = Math.max(0, Math.floor(v.cam));
  const x1 = Math.min(L.ground.length - 1, Math.ceil(v.cam + v.W / T));
  let i = x0;
  while (i <= x1) {
    const top = L.ground[i];
    let j = i;
    while (j <= x1 && L.ground[j] === top) j += 1;
    if (top) {
      g.fillStyle = L.theme.dirt;
      g.fillRect(sx(v, i), sy(v, top), (j - i) * T + 0.5, top * T);
      g.fillStyle = L.theme.top;
      g.fillRect(sx(v, i), sy(v, top), (j - i) * T + 0.5, T * 0.28);
    }
    i = j;
  }
  for (let k = x0; k <= x1; k++) if (L.ground[k] && (k * 7919) % 5 === 1) drawDeco(g, L.theme.deco, sx(v, k + 0.5), sy(v, L.ground[k]), T, t);
}

function plat(g, v, p, th) {
  const T = v.T;
  g.fillStyle = th.plat;
  g.beginPath();
  g.roundRect(sx(v, p.x), sy(v, p.y), p.w * T, T * 0.42, T * 0.18);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(sx(v, p.x) + T * 0.15, sy(v, p.y) + 3, p.w * T - T * 0.3, T * 0.08);
}

function spring(g, v, s) {
  const T = v.T;
  const X = sx(v, s.x);
  const Y = sy(v, s.y);
  const hh = T * (s.squash > 0 ? 0.35 : 0.6);
  g.strokeStyle = '#78909c'; g.lineWidth = T * 0.08;
  g.beginPath(); g.moveTo(X + T * 0.3, Y);
  for (let i = 1; i <= 4; i++) g.lineTo(X + T * (i % 2 ? 0.7 : 0.3), Y - (hh * i) / 4);
  g.stroke();
  g.fillStyle = '#e53935';
  g.beginPath(); g.roundRect(X + T * 0.1, Y - hh - T * 0.16, T * 0.8, T * 0.2, T * 0.08); g.fill();
}

// A wooden crate; the ones hiding a surprise glow with a golden paw print.
function box(g, v, b, t) {
  const T = v.T;
  const X = sx(v, b.x);
  const Y = sy(v, b.y + b.h) - Math.sin((b.bump / 0.25) * Math.PI) * T * 0.25;
  g.fillStyle = b.item && !b.used ? '#e0943a' : '#a1887f';
  g.beginPath(); g.roundRect(X + 1, Y + 1, T - 2, T - 2, T * 0.14); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3;
  g.strokeRect(X + T * 0.14, Y + T * 0.14, T * 0.72, T * 0.72);
  if (!b.item || b.used) return;
  const s = 1 + Math.sin(t * 5) * 0.08;
  g.fillStyle = '#fff3b0';
  const cx = X + T / 2;
  const cy = Y + T * 0.58;
  g.beginPath(); g.ellipse(cx, cy, T * 0.16 * s, T * 0.13 * s, 0, 0, 7); g.fill();
  for (const [dx, dy] of [[-0.19, -0.17], [-0.07, -0.26], [0.07, -0.26], [0.19, -0.17]]) {
    g.beginPath(); g.arc(cx + dx * T * s, cy + dy * T * s, T * 0.06 * s, 0, 7); g.fill();
  }
}

// The finish: an arch of balloons.
function arch(g, v, L, t) {
  const T = v.T;
  const gx = L.goalX;
  const base = L.ground[Math.floor(gx)];
  if (sx(v, gx) < -4 * T || sx(v, gx) > v.W + 4 * T) return;
  const cols = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc'];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI - (i / 14) * Math.PI;
    const X = sx(v, gx + Math.cos(a) * 2);
    const Y = sy(v, base + Math.sin(a) * 4) + Math.sin(t * 3 + i) * 2;
    g.fillStyle = cols[i % cols.length];
    g.beginPath(); g.ellipse(X, Y, T * 0.36, T * 0.44, 0, 0, 7); g.fill();
  }
}
