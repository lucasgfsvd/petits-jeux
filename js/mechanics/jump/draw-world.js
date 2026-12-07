// Draws the scenery: sky, two parallax layers, ground, platforms, springs,
// surprise boxes and the balloon arch at the end. Plain shapes, few calls:
// runs every frame on an iPad mini. view = { W, H, T, cam } (cam in tiles).
const sx = (v, x) => (x - v.cam) * v.T;
const sy = (v, y) => v.H - y * v.T;
let skyCache = null;

export function drawWorld(g, v, L, t) {
  const th = L.theme;
  if (!skyCache || skyCache.H !== v.H || skyCache.th !== th) {
    const gr = g.createLinearGradient(0, 0, 0, v.H);
    gr.addColorStop(0, th.sky[0]);
    gr.addColorStop(1, th.sky[1]);
    skyCache = { H: v.H, th, gr };
  }
  g.fillStyle = skyCache.gr;
  g.fillRect(0, 0, v.W, v.H);
  if (th.dark) night(g, v, L, t);
  else { g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(v.W * 0.82, v.H * 0.14, v.T * 0.8, 0, 7); g.fill(); }
  layer(g, v, th, 0.2, th.far, 0.42, 7);
  layer(g, v, th, 0.5, th.near, 0.3, 4.5);
  ground(g, v, L);
  for (const p of L.plats) plat(g, v, p, th);
  for (const s of L.springs) spring(g, v, s);
  for (const b of L.blocks) box(g, v, b, t);
  arch(g, v, L, t);
}

function night(g, v, L, t) {
  g.fillStyle = '#fff8d6';
  for (const s of L.twinkles) {
    const a = 0.5 + 0.5 * Math.sin(t * 2 + s.x * 40);
    g.globalAlpha = a;
    g.fillRect(((s.x * v.W * 1.5 - v.cam * v.T * 0.05) % v.W + v.W) % v.W, s.y * v.H, s.r, s.r);
  }
  g.globalAlpha = 1;
  g.beginPath(); g.arc(v.W * 0.8, v.H * 0.15, v.T * 0.9, 0, 7); g.fill();
  g.fillStyle = th2(L); g.beginPath(); g.arc(v.W * 0.8 + v.T * 0.4, v.H * 0.15 - v.T * 0.2, v.T * 0.8, 0, 7); g.fill();
}
const th2 = (L) => L.theme.sky[0];

// Rolling hills (or sea, or castle towers at night) that slide slower than the ground.
function layer(g, v, th, speed, color, height, every) {
  const T = v.T;
  const off = v.cam * speed;
  g.fillStyle = color;
  if (th.id === 'beach' && speed < 0.3) { g.fillRect(0, v.H * 0.55, v.W, v.H); return; }
  g.beginPath();
  const first = Math.floor(off / every) - 1;
  for (let i = first; i < first + v.W / (every * T) + 3; i++) {
    const x = (i * every - off) * T;
    const hh = v.H * height * (0.75 + 0.25 * Math.sin(i * 1.7));
    if (th.id === 'night' && speed < 0.3) {
      g.rect(x, v.H - hh, T * 1.6, hh);
      g.rect(x + T * 1.8, v.H - hh * 0.7, T * 2.6, hh);
      g.moveTo(x - T * 0.2, v.H - hh); g.lineTo(x + T * 0.8, v.H - hh - T * 1.2); g.lineTo(x + T * 1.8, v.H - hh);
    } else if (th.id === 'snow' && speed < 0.3) {
      g.moveTo(x - every * T * 0.6, v.H); g.lineTo(x, v.H - hh * 1.2); g.lineTo(x + every * T * 0.6, v.H);
    } else g.ellipse(x, v.H, every * T * 0.75, hh, 0, Math.PI, 0);
  }
  g.fill();
}

function ground(g, v, L) {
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
  for (let k = x0; k <= x1; k++) if (L.ground[k] && (k * 7919) % 5 === 1) deco(g, v, L.theme.deco, k + 0.5, L.ground[k]);
}

function deco(g, v, kind, x, y) {
  const X = sx(v, x);
  const Y = sy(v, y);
  const T = v.T;
  if (kind === 'flower') {
    g.fillStyle = '#2e7d32'; g.fillRect(X - 2, Y - T * 0.45, 4, T * 0.45);
    g.fillStyle = '#ff80ab'; g.beginPath(); g.arc(X, Y - T * 0.5, T * 0.16, 0, 7); g.fill();
    g.fillStyle = '#ffeb3b'; g.beginPath(); g.arc(X, Y - T * 0.5, T * 0.07, 0, 7); g.fill();
  } else if (kind === 'shell') {
    g.fillStyle = '#ffab91'; g.beginPath(); g.arc(X, Y - 2, T * 0.18, Math.PI, 0); g.fill();
  } else if (kind === 'pine' || kind === 'tree') {
    g.fillStyle = '#795548'; g.fillRect(X - T * 0.08, Y - T * 0.5, T * 0.16, T * 0.5);
    g.fillStyle = kind === 'pine' ? '#2e7d5b' : '#66bb6a';
    g.beginPath();
    if (kind === 'pine') { g.moveTo(X - T * 0.45, Y - T * 0.4); g.lineTo(X, Y - T * 1.5); g.lineTo(X + T * 0.45, Y - T * 0.4); } else g.arc(X, Y - T * 0.9, T * 0.5, 0, 7);
    g.fill();
  } else if (kind === 'lantern') {
    g.fillStyle = '#3e2f4f'; g.fillRect(X - 2, Y - T * 1.1, 4, T * 1.1);
    g.fillStyle = '#ffe082'; g.beginPath(); g.arc(X, Y - T * 1.15, T * 0.17, 0, 7); g.fill();
  }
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
